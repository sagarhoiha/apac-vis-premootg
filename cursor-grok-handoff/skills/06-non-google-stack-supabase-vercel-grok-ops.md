---
name: non-google-stack-supabase-vercel-grok-ops
description: Complete Non-Google Cloud Architecture & Operations blueprint — Supabase PostgreSQL + RLS + Auth + Realtime + Storage, Vercel Hosting & PR Previews, Render/Railway Express API, xAI Grok API, Resend Emails, Sentry + Uptime Monitoring, Master Website Administrator Health Console, and GitHub Actions CI/CD.
---

# Skill 06 — Non-Google Cloud Architecture, xAI Grok Integration & Master Website Administrator Ops

This skill gives **Cursor IDE + Grok** the exact production blueprint to deploy, secure, monitor, and continuously maintain the **AIAC APAC Vis Pre-Moot 2027** web application entirely on a modern, industry-standard **Non-Google Cloud Stack**.

---

## 1. Recommended Non-Google Production Stack

| Layer | Service | Why It Fits This App |
|---|---|---|
| **Frontend Hosting & CDN** | **Vercel** | Instant React/Vite deployments, automatic custom domain SSL, **automatic Preview URLs on every GitHub Pull Request** for testers, and 1-click rollbacks. |
| **Database, Auth, Realtime & Files** | **Supabase** | Open-source **PostgreSQL** with strict **Row Level Security (RLS)**, built-in **Auth** (email/password + invites + password reset), **Realtime** subscriptions for live Comms & Chat, and private **Storage** buckets for Payment Proofs & Certificates. |
| **Backend API Server** | **Render** or **Railway** (Node/Express `server.ts`) — or Vercel Serverless API Routes | Runs privileged operations (payment verification, team activation checks, atomic recusal transactions, PDF generation, and xAI Grok proxy) with secrets kept 100% server-side. |
| **AI Tournament Assistant** | **xAI Grok API** (`https://api.x.ai/v1`) | Replaces `@google/genai` inside `server/aiDirector.ts` using the standard OpenAI-compatible SDK (`baseURL: 'https://api.x.ai/v1'`, `apiKey: process.env.XAI_API_KEY`). |
| **Transactional Emails** | **Resend** | Sends Confirmation Letters, Invoices, Payment Receipts, Member Credential Activation Links, Recusal/Replacement Invitations, and Certificate Release notices reliably with custom sender domain (DKIM/SPF). |
| **Error & Uptime Monitoring** | **Sentry** + **Better Stack** (or UptimeRobot) | Captures frontend/backend exceptions with stack traces, tracks API latency, and sends instant email/WhatsApp/Slack alerts if `/api/health` fails. |
| **Source Control & CI/CD** | **GitHub** + **GitHub Actions** | Enforces TypeScript checks, linting, builds, and Supabase SQL migration verification on every PR before merging to `staging` or `main`. |

---

## 2. Core Supabase PostgreSQL Schema Blueprint

Create versioned SQL migrations in `supabase/migrations/` for these tables:

1. `platform_settings` (singleton row): `current_phase`, `global_team_member_access`, `certificate_requests_manual_override`, `maintenance_mode`, `maintenance_message`, `site_header_config (jsonb)`, `scoring_config (jsonb)`, `document_engine_config (jsonb)`, `updated_at`.
2. `profiles`: `id (uuid PK refs auth.users)`, `email`, `full_name`, `role` (`master_admin | admin | admin_assistant | team_primary | team_member | arbitrator | zoom_manager`), `team_id`, `member_id`, `arbitrator_id`, `assistant_permissions (jsonb)`, `is_active`, `created_at`.
3. `teams`: `id`, `team_code UNIQUE`, `institution`, `country`, `status`, `payment_status`, `amount_paid_hkd`, `payment_proof_path`, `member_access_override` (`inherit | all_members | primary_only`), `primary_contact_email`, `created_at`.
4. `team_members`: `id`, `team_id`, `full_name`, `email`, `role_title`, `is_primary`, `passport_number`, `user_id (nullable refs auth.users)`, `UNIQUE (team_id, lower(email))`.
5. `arbitrators`: `id`, `full_name`, `email`, `jurisdiction`, `firm_or_institution`, `conflict_universities (text[])`, `kl_in_person_available`, `user_id (nullable refs auth.users)`.
6. `zoom_rooms`: `id`, `name`, `host_email`, `join_url`, `meeting_id`, `passcode`, `capacity`, `status`.
7. `matchups`: `id`, `round_name`, `hearing_date`, `time_slot`, `claimant_team_id`, `respondent_team_id`, `presiding_arbitrator_id`, `co_arbitrator_1_id`, `co_arbitrator_2_id`, `spare_arbitrator_1_id`, `zoom_room_id`, `zoom_override_url`, `zoom_override_meeting_id`, `zoom_override_passcode`, `zoom_breakout_room`, `venue`, `is_published`, `hearing_status`.
8. `scoresheets`: `id`, `matchup_id`, `arbitrator_id`, `scores_payload (jsonb)`, `submitted_at` (**RLS: strictly own arbitrator write/read + Admin/Master Admin read; NEVER readable by Teams or other Arbitrators**).
9. `recusal_requests` & `recusal_audit_events`: 9 canonical statuses, `previous_status_before_reinstatement`, `original_arbitrator_id`, `invited_arbitrator_id`, immutable audit trail.
10. `certificate_requests` & `certificate_items`: team request status, per-member verified name/role/email, `certificate_serial UNIQUE`, `storage_path`, `released_at`, `released_by`.
11. `chat_channels` & `chat_messages`: channel type (`announcement | zoom_desk | arbitrator_support | team_inquiry | admin_ops`), optional `team_id`, pinned/resolved flags, Realtime enabled.
12. `system_audit_logs`: immutable log of admin/master-admin actions, payment verifications, access-policy flips, and release events.

---

## 3. Mandatory PostgreSQL Row Level Security (RLS) Rules
- Enable `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` on **every single table** in `public`.
- Helper functions (`SECURITY DEFINER`, `STABLE`):
  - `public.current_user_role()` — reads `auth.jwt() -> 'app_metadata' ->> 'role'`.
  - `public.is_admin()` — returns `true` for `master_admin` or `admin`.
  - `public.effective_team_access_policy(team_id)` — resolves per-team override vs global default.
- Key non-negotiable policies:
  - **Rule 39 Confidentiality:** `scoresheets` and any `standings` view are readable ONLY by `is_admin()` (and arbitrators may read only their own submitted scoresheets).
  - **Payment-Gated & Primary-Only Enforcement:** `team_members` with role `team_member` may only read team data if their team is `Active / Confirmed` (verified payment) AND `effective_team_access_policy(team_id) = 'all_members'`.
  - **Role-Scoped Chat:** Teams can read/write ONLY `announcement` (read-only), `zoom_desk`, and their own `team_inquiry` channel. They can NEVER query `arbitrator_support` or `admin_ops`.
  - **Private Storage Buckets (`payment-proofs`, `certificates`):** Bucket public access = `false`. Download strictly via server-generated signed URLs after role/ownership validation.

---

## 4. Migrating the AI Tournament Director to xAI Grok API
Replace `@google/genai` inside `server/aiDirector.ts` with the standard OpenAI-compatible SDK pointed at xAI:
```ts
import OpenAI from 'openai';

const xai = new OpenAI({
  apiKey: process.env.XAI_API_KEY,
  baseURL: 'https://api.x.ai/v1',
});

// Example server-side call (never expose XAI_API_KEY to browser)
const completion = await xai.chat.completions.create({
  model: process.env.XAI_MODEL || 'grok-3-mini',
  messages: [
    { role: 'system', content: systemInstruction },
    { role: 'user', content: prompt },
  ],
  temperature: 0.2,
});
```
- Protect `/api/ai/*` with server-side JWT authentication (Admin / Master Admin only) + rate limiting (`express-rate-limit`).
- Never send sensitive raw scoresheets or credentials in prompts unless explicitly requested by an authorized Admin.

---

## 5. Master Website Administrator Health & Monitoring Console
Build a dedicated **`System Health & Master Ops`** view strictly restricted to `role === 'master_admin'`:
1. **Live Telemetry & `/api/health` Endpoint:**
   - Checks Backend API status, Supabase PostgreSQL connection latency (`SELECT 1`), Supabase Auth & Storage reachability, xAI Grok API key configuration & quota health, and Resend email health.
   - Displays current Git commit SHA, app version, environment (`Production` vs `Staging`), and uptime.
2. **Operational Controls:**
   - **Maintenance Mode Toggle** (shows clean monochrome institutional maintenance notice to participants while keeping `master_admin` logged in).
   - **Global Team Access Policy** & **Certificate Request Override** quick status monitors.
   - **Staging Sandbox Lockout Indicator** (confirms Testing Mode is permanently OFF in Production).
3. **Observability & Audit Feed:**
   - Quick links to Sentry Error Dashboard, Vercel Deployment Logs, Render/Railway API Logs, Supabase Database Metrics, and Better Stack Uptime page.
   - Searchable `system_audit_logs` feed (logins, payment approvals, recusals, certificate releases, admin role changes).
4. **Backup & Recovery Checklist:**
   - Supabase daily automated PostgreSQL backups + Point-in-Time Recovery (PITR) verification + 1-click JSON/Excel tournament data export before every competition round.

---

## 6. Environment Variables Separation (`.env.example`)
**Client (`VITE_*` — safe for browser, configured in Vercel):**
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_API_BASE_URL`
- `VITE_SENTRY_DSN`
- `VITE_APP_ENV` (`development | staging | production`)

**Server (Strictly Private — configured in Render / Railway / Vercel Server Env ONLY):**
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `XAI_API_KEY`
- `XAI_MODEL` (e.g. `grok-3-mini` or `grok-3`)
- `RESEND_API_KEY`
- `EMAIL_FROM` (e.g. `secretariat@your-domain.org`)
- `SENTRY_DSN`
- `CORS_ALLOWED_ORIGINS`
- `NODE_ENV`

---

## 7. GitHub Actions CI/CD Quality Gate (`.github/workflows/ci.yml`)
Every Pull Request to `staging` or `main` must automatically pass:
1. `npm ci`
2. `npm run lint` (TypeScript strict check)
3. `npm run build` (Production Vite bundle verification)
4. Secret scan check (verifying no `SUPABASE_SERVICE_ROLE_KEY` or `XAI_API_KEY` leaked into `src/`)
5. Vercel automatically posts a live **Preview URL** on the PR so the website owner and testers can click and test before merging to production!
