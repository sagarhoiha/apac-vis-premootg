---
name: auth-rbac-and-payment-gated-onboarding
description: Individual authentication, Supabase Auth JWT app_metadata + PostgreSQL RLS RBAC, mandatory member emails, 3-stage payment-gated university onboarding, Global + Per-Team Primary-Only overrides, and sandbox testing lockout.
---

# Skill 02 — Individual Auth, RBAC & Payment-Gated Onboarding (Supabase + PostgreSQL RLS)

## 1. Roles & Authorization Matrix
Store authoritative role claims in Supabase Auth `app_metadata` (editable only by server-side `SUPABASE_SERVICE_ROLE_KEY`, never modifiable by the client) AND mirror them in `public.profiles`:

| Role Claim | Portal Access | Capabilities |
|---|---|---|
| `master_admin` | Master Health Console + Admin Console | All Admin rights + live system health monitoring, Maintenance Mode, feature flags, backups, release telemetry, and managing Admin accounts |
| `admin` | Admin Console + all oversight views | Full Organising Committee control (universities, payments, scheduling, scoring, document suite, recusals, access policies, site header, assistants) |
| `admin_assistant` | Admin Console (permission-gated) | Granular access controlled by Primary Admin toggles (`registrations`, `scheduling`, `scoring`, `documents`, `caseAndSops`, `zoomRooms`, `recusals`, `siteSettings`) |
| `team_primary` | University Team Portal (own team only) | View schedule, Confirmation/Invoice/Receipt/Visa docs, **upload Payment Proof**, submit Certificate of Participation requests, download released certificates, Comms/Chat |
| `team_member` | University Team Portal (own team only) | View schedule, official docs, Team SOP, download own released Certificate of Participation, Comms/Chat. **Blocked until payment verified AND effective team access policy is `all_members`.** |
| `arbitrator` | Arbitrator Portal + Live Scoresheet | View assigned bench hearings, submit scoresheets, initiate recusals / reinstatements, respond to replacement invites, Arbitrator SOP, Comms/Chat |
| `zoom_manager` | Zoom Manager Portal | Manage Master Zoom Pool, per-hearing Zoom overrides, breakout rooms, live hearing statuses, Comms/Chat |

## 2. Mandatory University Registration & Multi-Stage Onboarding Flow
1. **Registration (`RegistrationPage.tsx`):**
   - Requires **2 to 20 team members**, and **every individual member MUST have a valid, unique email address** (validated client-side, server-side, and via PostgreSQL `UNIQUE` constraint on `(team_id, lower(email))`).
   - Registrant designates **one Primary Member** via radio selector (linked to the team's Authorised Primary Contact).
   - Submission inserts into `teams` with `status = 'Pending Review'`, `payment_status = 'Awaiting Invoice'`.
2. **Stage 1 — Pending Review:**
   - Neither Primary Contact nor individual members may activate credentials or enter the portal.
3. **Stage 2 — Approved - Awaiting Payment / Payment Proof Submitted:**
   - Admin clicks **Approve & Invoice**, generating Confirmation Letter & Official Invoice references and triggering a Resend email to the Primary Contact.
   - **Primary Contact** is now server-eligible to activate credentials and log in to view Confirmation Letter & Invoice and upload **Payment Proof** to the private Supabase Storage bucket `payment-proofs`.
   - **Individual non-primary team members remain strictly locked** at eligibility check, activation, login, and PostgreSQL RLS layers.
4. **Stage 3 — Officially Accepted (`Active` / `Confirmed` with verified payment):**
   - Admin reconciles the 3-tier registration fee (`>= HK$780` Paid in Full, `HK$720–779` Bank/PayPal Shortfall — Accredited, `< HK$720` Balance Outstanding — remains locked).
   - Once verified (`>= HK$720` or Fee Waiver), individual listed team members become eligible to activate their own email + password credentials via Supabase Auth, **subject live to the Team Access Policy**.

## 3. Global + Per-Team Access Policy (`All Accepted Members` vs `Primary Member Only`)
- **Global Default:** Stored in `platform_settings.global_team_member_access` (`'all_members' | 'primary_only'`).
- **Per-University Override:** Stored on each `teams` row as `member_access_override` (`'inherit' | 'all_members' | 'primary_only'`).
- **Effective Policy Resolution (Authoritative in PostgreSQL Helper Function & API):**
  ```sql
  create or replace function public.effective_team_access_policy(p_team_id uuid)
  returns text language sql stable security definer as $$
    select case
      when t.member_access_override in ('all_members', 'primary_only')
        then t.member_access_override
      else (select global_team_member_access from public.platform_settings limit 1)
    end
    from public.teams t
    where t.id = p_team_id;
  $$;
  ```
- Enforced live at **activation, every login/session check, AND inside PostgreSQL RLS**. Flipping a team (or the global setting) to `Primary Member Only` immediately blocks non-primary member access.

## 4. Security Hardening & Production Migration Rules
- **Never hardcode passwords or secrets** in source code. Keep `SUPABASE_SERVICE_ROLE_KEY`, `XAI_API_KEY`, and `RESEND_API_KEY` strictly in server-side environment variables on Render/Railway/Vercel.
- **Use Supabase Auth Sessions (`@supabase/supabase-js`)** with verified JWTs on the backend API (`supabaseAdmin.auth.getUser(token)`).
- **Sandbox Testing Mode Lockout:** Auto-populated testing credentials must exist **strictly on Staging/Preview/Local** (`VITE_ENABLE_TEST_MODE=true` only in Preview env) and be completely compiled out / disabled in Production (`NODE_ENV === 'production'`).
- **Rule 39 Confidentiality:** Teams and Arbitrators must NEVER have read access to preliminary rankings (`standings`) or other tribunals' raw scoresheets in PostgreSQL RLS or API routes.
