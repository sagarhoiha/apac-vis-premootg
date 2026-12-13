# AIAC APAC Vis Pre-Moot 2027 — Cursor IDE + Grok Handoff Package (Non-Google Ecosystem)

Welcome! This package contains everything you need to rebuild, upgrade, host, and maintain the **AIAC Asia Pacific Vis Pre-Moot 2027** web application inside **Cursor IDE** using **Grok (xAI)** on a modern **Non-Google Cloud Stack** (**Vercel + Supabase + xAI Grok API + Resend + Sentry + GitHub**).

It is written specifically so that **even if you are learning the non-Google stack for the first time**, Grok + Cursor will guide you step by step in plain English while building production-grade software.

---

## What Is Included in This Package

1. **`MASTER_GROK_CURSOR_PROMPT.md`**  
   Your ready-to-paste Master Prompt for **Cursor IDE (with Grok selected as your AI model)** or **Grok web + Cursor**. It instructs Grok to act as both your **Senior Full-Stack Principal Engineer** and **Plain-English Stack Mentor**—auditing the codebase, explaining every non-Google stack decision simply, building production auth/database/chat/monitoring, and maintaining the site with you via GitHub.

2. **`NON_GOOGLE_STACK_GUIDE.md`**  
   A beginner-friendly, plain-English guide explaining every component of the recommended non-Google stack (**Vercel, Supabase PostgreSQL, Supabase Auth, Supabase Realtime, Supabase Storage, Render/Railway, xAI Grok API, Resend, Sentry, GitHub Actions**) with a clear side-by-side comparison to the Google Ecosystem so you can learn both confidently.

3. **`ARCHITECTURE_AND_BUILD_DETAILS.md`**  
   Complete file-by-file inventory of the Primary Build and an exact migration map showing how each prototype feature upgrades to Supabase, Vercel, and xAI Grok.

4. **`DEPLOYMENT_MAINTENANCE_AND_GITHUB_SOP.md`**  
   Your Master Website Administrator playbook for periodic upgrades via **Cursor + Grok + GitHub**, staging tester links via Vercel Preview URLs, automated database backups, health monitoring, and 1-click rollbacks.

5. **`cursor-rules/apac-vis-premoot.mdc`**  
   A drop-in **Cursor Project Rules** file. When placed at `.cursor/rules/apac-vis-premoot.mdc` (already pre-placed in the `.zip` archive!), Cursor automatically follows our monochrome legal design rules, security boundaries, and competition workflows on every prompt.

6. **`skills/` (6 Standalone Engineering Skill Blueprints)**  
   - `skills/01-monochrome-legal-ux-and-role-simplicity.md`
   - `skills/02-auth-rbac-and-payment-gated-onboarding.md`
   - `skills/03-arbitrator-recusal-and-reinstatement-engine.md`
   - `skills/04-configurable-document-suite-and-certificates.md`
   - `skills/05-scheduling-hybrid-zoom-scoring-and-comms.md`
   - `skills/06-non-google-stack-supabase-vercel-grok-ops.md`

---

## Quick Start in Cursor IDE + Grok

1. **Download & Unzip:** Extract `apac-vis-premoot-cursor-grok-bundle.zip` into a clean folder on your computer (e.g., `apac-vis-premoot-cursor`).
2. **Open in Cursor IDE:** Open that folder in **Cursor IDE** (`File → Open Folder`). Cursor will automatically detect `.cursor/rules/apac-vis-premoot.mdc`.
3. **Select Grok in Cursor:** Open Cursor's Agent / Composer chat panel (`Ctrl+L` or `Cmd+L`), choose **Grok** from the model selector (or paste into Grok directly while working alongside Cursor).
4. **Paste the Master Prompt:** Open `cursor-grok-handoff/MASTER_GROK_CURSOR_PROMPT.md`, copy everything below the horizontal line (`---`), paste it into the chat, and press Enter.
5. **Follow Step-by-Step:** Grok will first audit the codebase, explain the non-Google stack plan in plain English, and wait for your approval before installing packages or modifying files.
