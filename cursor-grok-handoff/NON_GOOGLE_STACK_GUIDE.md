# Plain-English Guide to the Non-Google Ecosystem Stack
## Learning Map: Google Ecosystem vs. Non-Google Ecosystem (Cursor + Grok)

Since you are learning both ecosystems side by side, this guide translates every layer of the web application into plain English so you always understand **what each service does**, **why we chose it**, and **how it compares to the Google stack**.

---

## 1. Side-by-Side Ecosystem Comparison

| Layer (What It Does) | Google Ecosystem (Antigravity Build) | Non-Google Ecosystem (Cursor + Grok Build) | Plain-English Role |
|---|---|---|---|
| **AI Coding IDE + Model** | Antigravity IDE + Gemini | **Cursor IDE + Grok (xAI)** | Your coding workspace and AI engineering partner |
| **Frontend Website Hosting** | Firebase Hosting | **Vercel** | Serves your React website fast worldwide over HTTPS, creates free preview links for every test change, and gives 1-click rollback |
| **Database** | Cloud Firestore (NoSQL) | **Supabase PostgreSQL** (SQL) | Stores all teams, members, arbitrators, hearings, scoresheets, recusals, certificates, and audit logs reliably in structured tables |
| **User Logins & Passwords** | Firebase Authentication | **Supabase Auth** | Handles secure logins, password resets, email verification, and role permissions |
| **Real-Time Chat & Live Updates** | Firestore Realtime Listeners | **Supabase Realtime** | Pushes live Comms & Chat messages, live hearing status changes, and recusal alerts instantly without refreshing the page |
| **File & PDF Uploads** | Firebase Cloud Storage | **Supabase Storage** | Securely stores Moot Problem PDFs, PO1/PO2, Role SOPs, Payment Proof receipts, and Released Certificates |
| **Backend Server API** | Google Cloud Run | **Render** or **Railway** *(or Vercel Serverless Functions)* | Runs your private Node/Express API routes (`/api/*`), enforces complex rules, verifies payments, generates PDFs, and calls Grok safely |
| **In-App AI Assistant** | Gemini API (`@google/genai`) | **xAI Grok API** (`grok-3` / `grok-3-mini`) | Powers the Admin AI Tournament Director assistant on the server (API key stays private) |
| **Transactional Emails** | Firebase Trigger Email / Workspace | **Resend** | Sends official Confirmation Letters, Invoices, Payment Receipts, Recusal Invites, and Certificate Ready emails |
| **Monitoring & Error Alerts** | Google Cloud Monitoring & Logging | **Sentry** + **Better Stack / UptimeRobot** | Alerts you immediately if any page crashes or the server goes down, feeding into your Master Admin Health Console |
| **Code Versioning & Auto-Deploy** | GitHub + GitHub Actions | **GitHub + GitHub Actions** | Identical in both ecosystems! Tracks every change safely and auto-deploys Staging and Production |

---

## 2. Why This Specific Non-Google Stack Is Best for Learning & Production

1. **Minimal Moving Parts ("Two Main Dashboards"):**  
   Instead of juggling 8 separate cloud consoles, **90% of your app lives in just TWO super-clean dashboards**:
   - **Vercel** → Your live website, custom domain, Staging Preview URLs, and 1-click rollbacks.
   - **Supabase** → Your PostgreSQL database (with an Excel-like visual Table Editor!), user logins, real-time chat engine, and PDF/file storage all under one roof.
2. **Real PostgreSQL Relational Power (Great Skill to Learn):**  
   Because Supabase is real **PostgreSQL**, you can inspect teams, oralists, hearings, and scoresheets visually like spreadsheets, run SQL reports, enforce **Row-Level Security (RLS)** so teams can never see confidential Rule 39 standings, and take 1-click backups—with zero vendor lock-in.
3. **Zero-Friction GitHub + Cursor Workflow:**  
   Connect your GitHub repo to **Vercel** once. From that moment on, every time you and Grok push a branch from Cursor IDE, Vercel automatically gives you a private **Preview URL** to test before pushing anything live!
4. **Friendly Starter / Free Tiers for Testing:**  
   - **GitHub:** Free for private & public repos + generous GitHub Actions minutes.
   - **Vercel (Hobby / Pro):** Free for development & testing; Pro (~$20/mo) recommended when hosting a public commercial/institutional event.
   - **Supabase (Free / Pro):** Free tier covers full staging & tester runs; Pro (~$25/mo) recommended during the live competition month for daily automated backups, zero project pausing, and higher connection limits.
   - **Render / Railway (if running standalone Express API):** ~$5–$7/mo starter web service (no cold starts during live hearings).
   - **Resend (Email) & Sentry (Monitoring):** Generous free tiers easily covering testing and moot court traffic.
   - **xAI Grok API:** Pay-as-you-go (only pennies for Admin AI Assistant usage).

---

## 3. Recommended Order to Create Accounts (Step by Step)

You do **not** need to set up everything on Day 1. Follow this calm 5-step sequence with Grok guiding you:

1. **GitHub** (`github.com`) — Create a private repo (e.g., `apac-vis-premoot-non-google`) and push this unzipped bundle.
2. **Supabase** (`supabase.com`) — Create two projects: `apac-vis-staging` (for testers) and later `apac-vis-production` (for live event).
3. **Vercel** (`vercel.com`) — Sign in with GitHub and import your repository to get an instant live HTTPS URL.
4. **xAI Console** (`console.x.ai`) — Generate your `XAI_API_KEY` and store it ONLY in your backend environment secrets (never in code).
5. **Resend (`resend.com`) + Sentry (`sentry.io`)** — Connect once Staging is working, right before opening to real testers and production users.
