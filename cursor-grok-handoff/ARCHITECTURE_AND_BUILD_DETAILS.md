# Architecture & Migration Blueprint (Cursor + Grok Build)
## AIAC Asia Pacific Vis Pre-Moot 2027 Web Application

This document inventories the complete **Primary Build** included in this repository and maps every prototype module directly to its **production Non-Google Ecosystem (Supabase + Vercel + xAI Grok)** target.

---

## 1. Current Primary Build Stack & File Map

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS 4, Lucide Icons, Motion, SheetJS (`xlsx`)
- **Backend Prototype:** Express 4 (`server.ts`) + In-Memory Scrypt Auth Router (`server/authEngine.ts`)

### Key Codebase Files
| Directory / File | Responsibility |
|---|---|
| `server.ts` | Express server entry point (port 3000), mounts `/api/auth` and `/api/admin-assistant` |
| `server/authEngine.ts` | Prototype individual credential engine (salted `scrypt`, HMAC-SHA256 Bearer tokens, payment-gated team onboarding, `primary_only` enforcement, ephemeral Testing Mode) |
| `src/types.ts` | Canonical TypeScript domain types for all entities (Teams, Oralists with mandatory emails & primary flags, Arbitrators, Matchups, Recusals, Scoring Engine, Zoom Rooms, Case PDFs, Role SOPs, Admin Assistants, Access Settings, Zoom Managers, Certificate Requests, Auth Session) |
| `src/tournamentData.ts` | Realistic seed data (9 APAC universities with member emails, arbitrators with conflict disclosures, sample hearings, bulletins) |
| `src/App.tsx` | Top-level SPA shell, state management, portal auth gating (`PortalAuthGate`), recusal handlers, and certificate release handlers |
| `src/services/authClient.ts` | Client auth wrapper (memory-only Bearer token) |
| `src/services/documentGenerator.ts` | HTML-escaped 5-category Configurable Document Suite engine (`Letter`, `Invoice`, `Receipt`, `Visa Letter`, `Certificate of Participation`) |
| `src/services/platformConfig.ts` | Config loaders/savers + clean hearing pairing & hybrid Zoom room resolvers |
| `src/services/scoringConfig.ts` & `scoringAndScheduleEngine.ts` | Editable scoring criteria/weights/scale/bands + Rule 38 spread check |
| `src/services/spreadsheetService.ts` | Excel (`.xlsx`) & Google Sheets (`.csv`) bidirectional export/import |
| `src/services/chatService.ts` | Competition messaging & dispatch service |
| `src/components/Navbar.tsx`, `HomePage.tsx`, `RegistrationPage.tsx`, `PortalAuthGate.tsx`, `CaseBrief.tsx`, `Announcements.tsx`, `Matchups.tsx`, `JudgeScoringSheet.tsx`, `StandingsPage.tsx`, `SecureMessaging.tsx`, `DocumentModal.tsx` | Public pages, auth gateway, live scoring, Rule 39 standings, and messaging |
| `src/components/AdminPortal.tsx` & `src/components/admin/*` | 12-tab Admin Control Console + Pinnable/Resizable/Floating `AdminControlRail`, `AdminAccessAndCredentialsPanel`, `DocumentSuiteConfigurator`, `MasterOverridesRecusals`, `AdminScheduleManager`, `AdminScoringConfigurator`, `AdminCaseAndSopsManager`, `AdminSiteAndAssistantsManager`, `AdminAIAssistant` |
| `src/components/portals/*` | Focused front-line portals: `TeamPortal.tsx`, `ArbitratorPortal.tsx`, `ZoomManagerPortal.tsx` |

---

## 2. Prototype → Production Migration Map (Non-Google Ecosystem)

| Primary Build Prototype | Production Non-Google Replacement | Notes for Grok + Cursor |
|---|---|---|
| Browser `localStorage` (`apac_vis_*`) | **Supabase PostgreSQL** (`teams`, `oralists`, `arbitrators`, `matchups`, `scoresheets`, `recusal_requests`, `certificate_requests`, `zoom_rooms`, `zoom_managers`, `bulletins`, `platform_config`, `audit_logs`) | Create clean SQL migrations in `supabase/migrations/` and type-safe data repositories in `src/lib/db/` |
| In-memory `server/authEngine.ts` | **Supabase Auth** + `profiles` / `user_roles` tables + Backend Verification API | Preserve exact eligibility rules: Primary Contact unlocks at `Approved - Awaiting Payment`; Individual Team Members unlock ONLY after verified payment (`>= HK$720` / Waiver) AND effective policy `all_members` |
| Client-side file metadata | **Supabase Storage** (`case-materials`, `payment-proofs`, `certificates`) | Enforce Storage RLS so Payment Proofs are private to owning team + Admins, and Certificates are private to owning member + Primary Contact + Admins |
| Local `chatService.ts` | **Supabase Realtime** (`chat_channels` + `chat_messages` Postgres tables with Realtime enabled) | Role-scoped channels (Dispatch, Zoom Tech Desk, Arbitrator Bench, Private Team Inquiry, Admin Internal) |
| `@google/genai` in `server.ts` | **xAI Grok API** (`openai` SDK pointed at `https://api.x.ai/v1` with `XAI_API_KEY`) | Keep server-side only; retain the deterministic Vis Moot Handbook fallback engine if API times out |
| Manual doc preview only | **Resend** transactional email service | Dispatch Confirmation/Invoice, Payment Verification, Recusal Invites, and Certificate Releases |
| No Master Admin health dashboard | **Master Website Administrator Health Console** + **Sentry** + `/api/health` | Dedicated `master_admin` view showing DB/Auth/Storage/Realtime/Grok/Email heartbeats, Maintenance Mode toggle, Audit Logs, and 1-click backup export |
| Local Vite dev server | **Vercel (Frontend)** + **Render/Railway (Express API)** *(or Vercel API Routes)* | Separate `staging` and `production` environments; Testing Mode auto-fill strictly blocked in `production` |
