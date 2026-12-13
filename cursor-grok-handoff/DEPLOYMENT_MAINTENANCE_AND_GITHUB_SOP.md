# Deployment, Maintenance & GitHub Operations SOP
## Master Website Administrator Playbook (Cursor IDE + Grok + GitHub + Vercel + Supabase)

This playbook shows you how to safely maintain your live website, test every improvement before real participants see it, monitor system health, and roll back instantly if anything goes wrong.

---

## 1. The 3-Branch GitHub Workflow (Safe & Beginner-Friendly)

Never push unverified edits directly to the live competition site. Use three clean branches:

```text
[Cursor IDE: feat/* or maint/* branch]
        │  1. Work with Grok, run local tests, push branch & open Pull Request
        ▼
[GitHub Actions CI + Vercel Automatic PR Preview URL]
        │  2. Automated TypeScript check, tests, build + temporary preview link
        ▼
[staging branch → Staging URL (connected to Supabase Staging DB)]
        │  3. Testers verify Admin, Team, Arbitrator, and Zoom Manager flows
        ▼
[main branch (Protected) → Live Production URL (Supabase Production DB)]
        │  4. Pre-deploy DB backup + deploy + /api/health verification
```

---

## 2. How to Run a Periodic Maintenance Upgrade with Cursor + Grok

Whenever you want to push improvements, bug fixes, or scheduled updates:

1. **Start Clean in Cursor IDE:**
   - Pull latest `main` and create a fresh branch (e.g., `maint/2027-02-ui-polish` or `feat/new-report`).
   - Tell Grok in Cursor: *"We are starting a scheduled maintenance update on branch `maint/...`. Let's review open items, run dependency security checks, implement the changes, and verify all tests pass."*
2. **Test on Your Vercel Preview Link:**
   - Push your branch and open a Pull Request into `staging` on GitHub.
   - Within ~60 seconds, **GitHub Actions** runs automated checks (`tsc --noEmit`, Vitest tests, Vite build) and **Vercel** comments on the PR with a private live **Preview URL**.
3. **Tester Sign-Off on `staging`:**
   - Merge into `staging`. Your testers test all roles on the Staging site (connected to your separate `apac-vis-staging` Supabase database so real competition data is never touched!).
4. **Controlled Production Push (`staging` → `main`):**
   - Pick a quiet window outside active hearing hours.
   - Open your **Master Website Administrator Console** → optionally enable the **Scheduled Maintenance Notice Banner** and click **Download Pre-Release Backup Snapshot**.
   - Merge `staging` → `main` on GitHub (and tag e.g. `v1.1.0`).
   - Vercel & your API host automatically deploy the new production build and GitHub Actions pings `/api/health` to confirm `200 OK`.
5. **1-Click Instant Rollback (If Anything Looks Off):**
   - **Frontend (Vercel):** Open Vercel Dashboard → Deployments → click the previous working deployment → **Instant Rollback** (takes ~5 seconds).
   - **Backend (Render/Railway):** Click **Redeploy Previous Revision**.
   - **Database (Supabase Pro):** Restore from automatic daily backup or Point-in-Time Recovery (PITR).

---

## 3. Master Website Administrator Maintenance Cadence

| Schedule | Plain-English Checklist |
|---|---|
| **Weekly Routine** | Open **Master Health Console** (check green heartbeats for API, Postgres, Auth, Storage, Realtime, Grok, Email); review **Sentry** for any new errors; ask Grok in Cursor to run `npm audit` on a `maint/*` branch and patch any flagged packages |
| **Before Registration Opens** | Confirm **Testing Mode** is permanently **OFF** in Production; verify Registration → Admin Approve → Invoice → Payment Proof → Member Activation end-to-end on Production with one test university, then delete the test record |
| **48 Hours Before Hearing Weekends** | Verify Supabase Pro plan active (no auto-pause), API server awake (no cold start), Zoom Master Room Pool links tested, Excel/CSV backup of Master Schedule exported, and Comms & Chat live across all roles |
| **After Each Competition Round** | Click **Export Full Competition Snapshot** in Master Admin Console; confirm all Rule 38 scoring disparity flags are resolved |
| **Post-Competition Close-Out** | Switch competition phase to `Awards & Close-out` to unlock Certificate of Participation requests; monitor batch/per-member certificate releases; export final competition archive for Organising Committee records |

---

## 4. Environment Secrets Checklist (Keep Strictly Out of Git)

| Secret Name | Where It Lives | Purpose |
|---|---|---|
| `VITE_SUPABASE_URL` | Vercel + Local `.env` | Public Supabase project URL (safe for browser) |
| `VITE_SUPABASE_ANON_KEY` | Vercel + Local `.env` | Public Supabase anon key (protected by Postgres RLS) |
| `SUPABASE_SERVICE_ROLE_KEY` | Backend Server ONLY (Render/Railway/Vercel Server) | Privileged server-side admin operations (NEVER `VITE_`!) |
| `XAI_API_KEY` | Backend Server ONLY | Authenticates server-side Grok AI Tournament Director route |
| `RESEND_API_KEY` | Backend Server ONLY | Sends transactional competition emails |
| `SENTRY_DSN` | Vercel + Backend Server | Error monitoring & Master Admin health telemetry |
| `APP_ENV` | `staging` or `production` | Hard-disables Testing Mode whenever `APP_ENV=production` |
