---
name: configurable-document-suite-and-certificates
description: Standalone 5-category Configurable Document Suite Engine (Confirmation Letter, Official Invoice, Payment Receipt, Malaysia Visa Support Letter, and Post-Competition Certificates of Participation with Batch & Per-Member Release) backed by Supabase PostgreSQL & Storage.
---

# Skill 04 — Configurable Document Suite & Post-Competition Certificates Engine

A completely competition-neutral, reusable official document generation & release engine configured strictly for **AIAC APAC Vis Pre-Moot 2027** (zero references to any external competition).

## 1. Five Supported Document Categories
1. **`letter` — Confirmation Letter:** Official confirmation of registration, team code, institution, and competition dates.
2. **`invoice` — Official Invoice:** HK$780 registration fee breakdown, wire/payment instructions, bank details, and due date.
3. **`receipt` — Payment Receipt (3-Tier Fee Aware):** Automatically reflects `Paid in Full (>= HK$780)`, `Paid with Bank/PayPal Fee Shortfall (HK$720–779, Accredited)`, or `Partial Payment / Balance Outstanding (< HK$720)`.
4. **`visa` — Malaysia Visa Support Letter:** Addressed to the Malaysian Immigration Department / High Commission for AIAC Kuala Lumpur Elimination Rounds, listing accredited oralists, passport numbers, and coach details.
5. **`certificate` — Post-Competition Certificate of Participation:** Crisp monochrome double-border ceremonial certificate personalized per individual team member with exact verified name spelling, institution, country, role title (e.g., Claimant Counsel / Team Member), stage reached, unique serial number, live letterhead, and 3 official signatories.

## 2. Live Configurator Architecture (`documentGenerator.ts` & `DocumentSuiteConfigurator.tsx`)
- **Dual Layout Modes:**
  - `layout="split"` — Full-screen side-by-side editor + live preview inside Admin → Document Suite tab.
  - `layout="compact"` — Docked compact generator inside the pinnable `AdminControlRail`.
- **Global Shared Letterhead & 3 Signatories (`DocumentEngineConfig`):**
  - Editable organization title, subtitle, institutional partner line, office address, contact email/website, custom logo URL, and 3 independent signatory blocks (name, title, organization, optional signature text/image).
- **Safe Merge-Field Interpolation:**
  - Supports dynamic template placeholders (`{{memberName}}`, `{{institution}}`, `{{country}}`, `{{teamCode}}`, `{{memberRole}}`, `{{stageReached}}`, `{{eventDates}}`).
  - **Mandatory HTML Escaping (`escapeHtml`):** Every user-supplied or team-supplied variable is HTML-escaped BEFORE interpolation into HTML templates to prevent XSS injection inside preview modals and printed PDFs.

## 3. Post-Competition Certificate Request & Release Lifecycle
1. **Unlock Gating:**
   - Certificate requests automatically unlock in the Team Portal when `currentPhase === 'Awards & Close-out'`.
   - Admin can also toggle **`accessSettings.certificateRequestsManualOverride`** (in Admin → Access & Accounts) to open or test requests at any time.
2. **Team Request Submission (`TeamPortal.tsx`):**
   - Primary Contact (or authorized member) reviews every team member on their roster, verifies/edits exact certificate name spelling, role title, and email, and clicks **Submit Certificate of Participation Request**.
3. **Admin Document Suite Release Queue (`DocumentSuiteConfigurator.tsx`):**
   - Displays all pending, partially released, and fully released university certificate requests directly inside the **Certificate** tab of the Document Suite.
   - **Batch Team Release:** Generates & releases certificates for all remaining pending members of a university in one click using the live `DocumentEngineConfig`.
   - **Per-Member Release:** Allows Admin to inspect, customize, and release individual members one at a time.
4. **Member Self-Service Download (`TeamPortal.tsx`):**
   - Once released, each individual logged-in team member sees their own released Certificate of Participation (with serial number, release date, and Print / Save PDF action) directly inside their Team Portal.
   - The Primary Contact can view and download all released certificates for their delegation.

## 4. Production Implementation in Supabase (Cursor + Grok)
- Persist `DocumentEngineConfig` in PostgreSQL table `platform_settings` (`document_engine_config jsonb`).
- Persist requests and individual member items in `certificate_requests` and `certificate_items` (with unique serial index `certificate_serial UNIQUE`).
- Store rendered archival PDFs/HTML snapshots in a **private Supabase Storage bucket `certificates`** at path `{team_id}/{member_id}/{serial}.pdf`, issuing short-lived signed download URLs (`createSignedUrl(..., 300)`) from the server API ONLY to Admins, the team's Primary Contact, or the matching `member_id`.
- Send an automated **Resend** notification email to each member when their certificate is released.
