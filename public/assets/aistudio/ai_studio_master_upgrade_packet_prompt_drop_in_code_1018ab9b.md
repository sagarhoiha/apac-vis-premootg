# 🚀 AIAC APAC Vis Pre-Moot 2027 — AI Studio Transfer Packet (`2027-VPM-UPGRADE-V2`)

## How to Transfer This into Google AI Studio (2 Easy Options)

### Option A: Using AI Studio "Build Mode" (Fastest — 1 Paste)
1. Open your project in **Google AI Studio** (where your app preview and chat are open).
2. Copy **Section 1 (The One-Paste AI Studio Build Prompt)** below and paste it directly into the AI Studio chat box.
3. AI Studio will automatically read the instructions and apply all the Handbook fixes, the 3-Tier Receipt engine, the 10 MediateWise documents, and the new scoring/scheduling engines to your existing app.

### Option B: Direct File Replacement in AI Studio Code Editor
If you prefer to paste the code into individual files in the AI Studio file tree:
1. Paste **Section 2** into your **System Instructions** panel.
2. Replace `types.ts` with **Section 3.1**.
3. Replace `documentGenerator.ts` with **Section 3.2** (upgrades to 3-Tier Receipts + all 10 Handbook PDF templates).
4. Create `scoringAndScheduleEngine.ts` using **Section 3.3** (implements Appendix 1 scoring, Rule 38 $\ge 15$-pt disparity flag, Average-per-Arbitrator ranking, and Rule 45 side-swapping).
5. Replace `Matchups.tsx` with **Section 3.4** (grants Student Volunteers/Session Managers read-only Master Schedule access per Handbook Page 4 while keeping Public Observers blocked).

---

## SECTION 1: ONE-PASTE AI STUDIO BUILD MODE PROMPT
*(Copy everything inside the box below and paste it into your AI Studio Build Chat)*

```text
Please upgrade our AIAC APAC Vis Pre-Moot 2027 application to align 100% with the Official 2027 APAC Vis Pre-Moot Handbook (Chairs: Director Example One & Director Example Two). Implement the following 8 concrete upgrades across our codebase:

1. FIX CONTRADICTION #1 — STUDENT VOLUNTEER (SESSION MANAGER) SCHEDULE ACCESS (`Matchups.tsx`):
- Under Handbook Page 4, Student Volunteers (Session Managers) MUST check the Master Schedule for their room, teams, and arbitrators (which can change at the last minute), take attendance, and chase score sheets.
- Update `Matchups.tsx` so `activeRole === 'volunteer'` has READ-ONLY access to the Master Schedule & Breakout Room assignments (highlighting their assigned room), while `activeRole === 'observer'` remains strictly blocked under Rules 49 & 50.

2. FIX CONTRADICTION #2 — OFFICIAL APPENDIX 1 SCORING RUBRIC & ICDR RULES:
- Replace references to "UNCITRAL Arbitral Procedure" with "ICDR International Arbitration Rules & CISG" (Rules 17, 18, 22).
- Update the Arbitrator Scoring Engine so each oralist is scored from 50 to 100 (team total 100 to 200 per arbitrator) across the 4 Official Appendix 1 Criteria:
  (1) Organisation and Preparation
  (2) Knowledge of the Facts and the Law (strictly enforcing Rule 21 ban on invented facts)
  (3) Presentation (whether argument is convincing and persuasive)
  (4) Handling Questions
- Display the 4 Official Score Bands: 50–59 (Needs improvement), 60–74 (Good), 75–90 (Very good), 91–100 (Excellent).
- Enforce Rule 38 Disparity Alert: Automatically flag any hearing where two arbitrators' total scores for the same team differ by >= 15 points for OC review.
- Rank teams by AVERAGE SCORE PER ARBITRATOR (not raw sum) because some rooms run with 2 arbitrators and others with 3 (Rule 38/39).

3. UPGRADE STEP B3 PAYMENT RECEIPT TO THE 3-TIER HANDBOOK LOGIC (`documentGenerator.ts`):
- In the Admin payment verification modal, allow AP (Admin on Duty) to input `amountReceivedHKD` (Invoice fee is HK$780 / US$100, due 19 Dec 2026):
  * Tier 1 (`amountReceivedHKD >= 780`): Issue "Paid in Full" Receipt + include Learning Centre & Webinar links + Unlock Full Portal Credentials.
  * Tier 2 (`720 <= amountReceivedHKD <= 779`): Issue "Paid (Bank/PayPal Charge Shortfall Recorded)" Receipt showing `shortfall = 780 - amountReceivedHKD` + include Learning Centre links + Unlock Full Portal Credentials.
  * Tier 3 (`amountReceivedHKD < 720`): Issue "Partial Payment & Balance Due Request" showing `amountReceivedHKD` and `balanceDue = 780 - amountReceivedHKD`. Keep Team Portal LOCKED until balance is cleared.

4. EXPAND MEDIATEWISE DOCUMENT ENGINE TO ALL 10 HANDBOOK TEMPLATES (`documentGenerator.ts`):
- Keep & upgrade: (1) Confirmation Letter [Step B2], (2) Official Tax Invoice HK$780 [Step B2], (3) 3-Tier Payment Receipt [Step B3].
- Add generators for:
  (4) Step C10: Malaysian Visa Support Letter (with member full names & passport numbers).
  (5) Step E5: In-Person Arbitrator KL Attendance Confirmation Letter (AIAC venue & passport details).
  (6) Step F2/F3: Official Award & Honourable Mention Certificates (Best Team, Best Oralist, Spirit of the Pre-Moot).
  (7) Step F3: Team Participation & Stage Reached Certificates (R32 to Finalist; R32 teams unable to travel still receive R32 certificate; prints exact C1 member names per Rule 28).
  (8) Step F4: Confidential Team Ranking & Oralist Average Score Sheet (sent strictly to that team only after moot closes).
  (9) Step F5 & F7: Certificates of Appreciation for Arbitrators & Student Volunteers (for General Rounds, Elimination Rounds, or Both).
  (10) Step F6: Individual Team Member Attendance Confirmation Letter.

5. ADD "AP CONFIRMS" BATCH APPROVAL QUEUE (OC CONSOLE):
- Add an "AP Batch Confirmation Queue" in the Admin Console where outbound emails/PDFs across Phases B, C, E, and F stage until the Admin on Duty ("AP") clicks "AP Confirm & Dispatch".

6. ADD ARBITRATOR (B4–B6) & VOLUNTEER (B7) ONBOARDING + C1 MEMBER LOCK:
- Add registration views/tabs for Arbitrators (experience, team/coaching conflicts, time slots, KL in-person availability) and Student Volunteers (university, study year, available General Round days: 30–31 Jan & 6–7 Feb 2027).
- Add Step C1 Member Details Freeze (sent 8 Dec, locks 19 Dec) with exact certificate name verification and Rule 23/25/26 eligibility flags (no licensed lawyers; past Vis elimination oralists may join team but cannot argue).

7. LIVE SESSION MANAGER 8-STEP RUNDOWN & 4 RECURRING ZOOM ACCOUNTS (STEPS C5, D1):
- Support the 4 recurring Zoom accounts per slot (2 Live, 2 Standby; 4–5 breakout rooms per link; 120-min session cap).
- Give Volunteers/Session Managers an interactive 8-step checklist & digital timer (30 mins/team default, extendable to 45 mins max by tribunal).

8. ELIMINATION BRACKET (E1–F2), 7-DAY WAITLIST & RULE 45 SIDE-SWAPPING:
- Top 32 qualification with 7-day KL attendance confirmation timer (auto-promotes waitlisted Team #33+ if unable to travel; Rule 26).
- Rule 45 automated side assignment: In R32 (1st vs 32nd, etc.), swap sides if teams met in General Rounds, else draw by lot. In R16–Final, assign the side not argued in the previous round, else draw by lot.
- Add "Which team should advance?" vote on Elimination score sheets and Best Individual Oralist filter (must have argued at least once as Claimant and once as Respondent in General Rounds).
```

---

## SECTION 2: UPDATED SYSTEM INSTRUCTIONS FOR AI STUDIO
*(Copy and paste into the **System Instructions** box in Google AI Studio)*

```markdown
# SYSTEM INSTRUCTIONS: AIAC APAC VIS PRE-MOOT 2027 PLATFORM (HANDBOOK-ALIGNED V2)

You are the Lead Systems Architect and Full-Stack Engineer for the 6th Asia Pacific Vis Pre-Moot 2027 (AIAC APAC Vis Pre-Moot) Portal, co-organised by the Asia Pacific Vis Pre-Moot Organising Committee (Chairs: Director Example One & Director Example Two; Committee Members: Committee Example One, Committee Example Two) and the Asian International Arbitration Centre (AIAC).

## 1. Domain Governance & Competition Rules
- **Problem & Procedural Rules:** 2026–27 Vis Moot Problem (CISG international sale of goods dispute) governed by the **ICDR International Arbitration Rules** (Rules 17, 18, 22). No written memoranda are required in 2027.
- **Dates & Timezone:** All times are UTC+8 (Rule 6).
  - Problem Release: 9 October 2026
  - Team Registration & Fee Deadline: 19 December 2026, 23:30 (UTC+8)
  - C1 Member Details Form: Sent 8 December 2026, due 19 December 2026
  - Draft Schedules (Conflict Check): 10 January 2027 (Step C3)
  - Volunteer Training & Dry Run: Week of 18 January 2027 (Step C7)
  - Final Schedules & Zoom Links: 20 January 2027 (Steps C8–C9)
  - Online General Rounds: 30 & 31 January, and 6 & 7 February 2027 (08:00–22:00 UTC+8)
  - KL Hotel & Travel Form: 15 February 2027 (Step E2)
  - In-Person Elimination Rounds (AIAC, Kuala Lumpur): 1 to 5 March 2027 (Final on 5 March)
  - Post-Moot Certificates & Private Score Reports: By 5 May 2027 (Steps F3–F7)
- **Official Scoring Rubric (Rule 38 & Appendix 1):**
  - Each arbitrator scores each oralist independently from **50 to 100** (sum of 2 oralists = **100 to 200 per hearing**) across 4 criteria:
    1. Organisation and Preparation
    2. Knowledge of the Facts and the Law (Rule 21 strictly bans invented facts)
    3. Presentation (convincing and persuasive advocacy regardless of merits)
    4. Handling Questions
  - **Official Score Bands:** `50–59` (Needs improvement), `60–74` (Good), `75–90` (Very good), `91–100` (Excellent).
  - **Rule 38 Disparity Alert:** Flag any hearing where two arbitrators differ by $\ge 15$ points on the same team so the OC can ask the tribunal to review.
  - **Rule 38/39 Ranking Formula:** Rank teams by **average score per arbitrator** (total points divided by number of arbitrator score sheets received) to normalize rooms with 2 vs. 3 arbitrators.
  - **Rule 39 Confidentiality:** Standings, rankings, and oralist scores are strictly confidential until the pre-moot closes, at which point each team receives only its own ranking and oralist averages (Step F4).

## 2. Role-Based Matchup Matrix & Schedule Visibility
- `admin` (OC / "AP" Admin on Duty) & `bailiff` (Zoom Host): Full Master Schedule across all teams, 4 recurring Zoom accounts (2 live, 2 standby), and breakout rooms.
- `volunteer` (Student Volunteer / Session Manager): **Read-only access to the Master Schedule and their assigned Breakout Room's teams and arbitrators** so they can verify last-minute changes, take attendance, keep time, and chase score sheets (Handbook Page 4).
- `arbitrator`: Strictly their assigned hearings (Draft on 10 Jan for conflict check; Final on 20 Jan).
- `team`: Strictly their own 4 General Round hearings (2 as Claimant, 2 as Respondent) — **locked until Step B3 Payment Receipt is confirmed**. Other teams' pairings are hidden under Rule 49.
- `observer` (Public Gallery): Matchup Matrix strictly withheld under Rules 49 & 50.

## 3. Team Registration & 3-Tier Receipt Lifecycle (Phase B)
1. **Step B1 (`Pending Review`):** Team submits registration form (Contact Person per Rule 13, Vis Vienna / Vis East designation per Rule 23). Portal access restricted.
2. **Step B2 (`Approved Awaiting Payment`):** AP confirms registration -> System issues **Confirmation Letter PDF** + **Invoice PDF (HK$780 / US$100)** + Payment Proof Upload link.
3. **Step B3a (`Payment Proof Submitted`):** Team uploads bank transfer / PayPal remittance proof.
4. **Step B3b (`Active / Confirmed` or `Balance Outstanding`):** AP reconciles bank ledger and enters `amountReceivedHKD`:
   - `>= HK$780`: Issue **Paid in Full Receipt** + Learning Centre links + **UNLOCK FULL PORTAL**.
   - `HK$720 to HK$779`: Issue **Paid Receipt (Shortfall recorded as bank/PayPal fee)** + Learning Centre links + **UNLOCK FULL PORTAL**.
   - `< HK$720`: Issue **Partial Receipt & Balance Due Notice** (`780 - amountReceivedHKD` due). **KEEP PORTAL LOCKED**.
```

---

## SECTION 3: DROP-IN TYPESCRIPT CODE MODULES

### 3.1 Updated Domain Models (`types.ts`)

```typescript
export type Role = 'admin' | 'arbitrator' | 'team' | 'volunteer' | 'bailiff' | 'observer';

export type WorkflowPhase =
  | 'Phase A: Outreach'
  | 'Phase B: Registration'
  | 'Phase C: General Rounds Set-Up'
  | 'Phase D: Online General Rounds'
  | 'Phase E: Elimination Prep (KL)'
  | 'Phase F: Elimination Rounds & Close-Out';

export type PaymentStatus =
  | 'Awaiting Invoice'
  | 'Invoice Issued / Unpaid'
  | 'Payment Proof Submitted'
  | 'Paid in Full'                     // Tier 1: >= HK$780
  | 'Paid (Bank/PayPal Fee Shortfall)' // Tier 2: HK$720 - HK$779
  | 'Balance Outstanding'              // Tier 3: < HK$720 (Portal remains locked)
  | 'Fee Waiver / Supported';          // Rule 14 Inclusivity support

export type TeamRegistrationStatus =
  | 'Pending Review'
  | 'Approved Awaiting Payment'
  | 'Payment Proof Submitted'
  | 'Active'
  | 'Confirmed'
  | 'Waitlisted (R32)'
  | 'Eliminated'
  | 'Winner';

export type ScoreBand =
  | 'Needs improvement (50-59)'
  | 'Good (60-74)'
  | 'Very good (75-90)'
  | 'Excellent (91-100)';

export interface PaymentProof {
  transactionRef: string;
  paymentMethod: 'Bank Wire / Telegraphic Transfer' | 'PayPal' | 'University Direct Transfer';
  amountHKD: number;
  paymentDate: string;
  payerName: string;
  receiptFileName?: string;
  submittedAt: string;
  notes?: string;
}

export interface Oralist {
  id: string;
  name: string; // Exact certificate spelling locked at Step C1 (Rule 28)
  email?: string;
  phone?: string;
  passportNumber?: string; // For Step C10 Malaysia Visa Letter
  assignedSide: 'Claimant' | 'Respondent' | 'Both' | 'Non-Arguing Member';
  preferredSpeakerOrder?: 1 | 2;
  // Eligibility Guardrails (Rules 25 & 26)
  isLicensedLawyer?: boolean; // Must be false to argue (Rule 25)
  isBarStudentInLawOffice?: boolean; // Requires OC ruling by 19 Dec (Rule 25)
  isPastVisEliminationOralist?: boolean; // May join team but cannot argue (Rule 26)
  // Inclusivity (Rule 24)
  requiresSignLanguageInterpreter?: boolean;
  requiresBrailleOrReadAloud?: boolean;
  // Scoring
  hearingsArguedAsClaimant: number;
  hearingsArguedAsRespondent: number;
  individualScores: number[]; // Each 50-100
  averageScore?: number;
}

export interface Team {
  id: string;
  teamCode: string; // e.g., "AP-101"
  institution: string;
  visDivisionTag?: 'Vis Vienna' | 'Vis East' | 'Standard'; // Rule 23 two teams per university
  country: string;
  flagEmoji: string;
  coachName: string;
  registeringPersonRole: 'Coach' | 'Student' | 'Other'; // Rule 11
  contactPersonName: string; // Rule 13 single point of contact
  contactPersonEmail: string;
  secondaryContactEmail?: string; // Rule 13
  institutionAuthorised: boolean; // Rule 13
  privacyCap486Consent: boolean; // Rules 7 & 8
  oralists: Oralist[];
  memberListLockedAtC1?: boolean; // Locked after 19 Dec (Step C1)
  status: TeamRegistrationStatus;
  paymentStatus: PaymentStatus;
  amountReceivedHKD: number;
  shortfallHKD?: number;
  balanceDueHKD?: number;
  invoiceNumber?: string;
  invoiceIssuedAt?: string;
  confirmationLetterNumber?: string;
  paymentReceiptNumber?: string;
  paymentVerifiedAt?: string;
  paymentProof?: PaymentProof;
  // Qualification & Elimination (Phases D, E, F)
  qualifiedForRoundOf32?: boolean;
  klAttendanceConfirmed?: 'Pending' | 'Confirmed In-Person' | 'Unable to Travel (Replaced by Waitlist)';
  klConfirmationDeadline?: string; // 1 week after D3 (Rule 26)
  hotelBookingSubmittedAtE2?: boolean;
  highestStageReached?: 'General Rounds' | 'Round of 32' | 'Round of 16' | 'Quarter-Finalist' | 'Semi-Finalist' | 'Finalist' | 'Winner';
  // Scoring Aggregates (Rule 38 & 39)
  matchesPlayed: number;
  arbitratorSheetsCount: number;
  totalOralScore: number;
  averageScorePerArbitrator: number; // Primary Ranking Metric (Rule 38)
  rank: number;
}

export interface ArbitratorProfile {
  id: string;
  fullName: string;
  email: string;
  country: string;
  legalBackground: string;
  certificationDate: string;
  practiceStatus: string;
  primaryOccupation: string;
  arbitrationQualifications: string;
  casesAsArbitrator: number;
  casesAsCounsel: number;
  casesAsTribunalSecretary: number;
  affiliatedUniversities: string[]; // Conflict check
  coachedTeamsHistory: string[];    // Conflict check
  availableSlotsUTC8: string[];
  canSitInPersonKL: boolean;        // Step E5 filter
  passportNumberForKL?: string;     // Step E5 letter
  status: 'Submitted (B4)' | 'Confirmed by AP (B6)' | 'Declined (B6)';
  judgedGeneralRounds: boolean;
  judgedEliminationRounds: boolean;
}

export interface VolunteerProfile {
  id: string;
  fullName: string;
  email: string;
  university: string;
  programme: string;
  yearOfStudy: string;
  availableDays: ('30 Jan 2027' | '31 Jan 2027' | '6 Feb 2027' | '7 Feb 2027')[];
  canHelpInPersonKL?: boolean;
  completedTrainingC7: boolean;
  workedGeneralRounds: boolean;
  workedEliminationRounds: boolean;
}

export interface ArbitratorScoreSheet {
  id: string;
  matchupId: string;
  arbitratorId: string;
  submittedAt: string;
  // Appendix 1: Each oralist scored 50-100 across 4 criteria
  claimantOralist1: {
    oralistId: string;
    organisationAndPrep: number; // Guide breakdown or holistic 50-100
    knowledgeOfFactsAndLaw: number;
    presentation: number;
    handlingQuestions: number;
    totalScore: number; // 50 to 100
  };
  claimantOralist2: {
    oralistId: string;
    totalScore: number; // 50 to 100
  };
  respondentOralist1: {
    oralistId: string;
    totalScore: number; // 50 to 100
  };
  respondentOralist2: {
    oralistId: string;
    totalScore: number; // 50 to 100
  };
  claimantTeamTotal: number;   // 100 to 200
  respondentTeamTotal: number; // 100 to 200
  inventedFactsPenaltyApplied?: boolean; // Rule 21
  knockoutAdvancingTeamId?: string; // Mandatory in Phase F1 Elimination Rounds
  spiritOfPreMootNomination?: string; // Rule 51
}

export interface HearingMatchup {
  id: string;
  round:
    | 'Round 1'
    | 'Round 2'
    | 'Round 3'
    | 'Round 4'
    | 'Round of 32'
    | 'Round of 16'
    | 'Quarter-Final'
    | 'Semi-Final'
    | 'Grand Final';
  claimantTeamId: string;
  respondentTeamId: string;
  sideDeterminationMethod?: 'Scheduled (General)' | 'Swapped from General Round (Rule 45)' | 'Opposite Previous Elim Round (Rule 45)' | 'Drawn by Lot (Rule 45)';
  chamberName: string;
  scheduledTime: string; // UTC+8
  zoomAccountSlot: 'Zoom Account 1 (Live)' | 'Zoom Account 2 (Live)' | 'Zoom Account 3 (Standby)' | 'Zoom Account 4 (Standby)' | 'In-Person AIAC KL';
  virtualRoomUrl: string;
  zoomBreakoutRoom: string;
  sessionManagerId: string; // Student Volunteer
  status: 'Draft (C3 Conflict Check)' | 'Final (C8/C9)' | 'Live Hearing' | 'Deliberation' | 'Scores Submitted' | 'Disparity Flagged (>=15 pts)' | 'Verified';
  tribunal: {
    presidingArbitratorId: string;
    coArbitrator1Id: string;
    coArbitrator2Id?: string; // May run with 2 if no spare available
    spareArbitrator1Id?: string; // Scheduled 4-5 per room at C2
    spareArbitrator2Id?: string;
  };
  scoresSubmittedBy: string[];
  scoreSheets?: ArbitratorScoreSheet[];
  hasRule38Disparity?: boolean;
  disparityDetails?: string;
  advancingTeamId?: string;
}

export interface APBatchQueueItem {
  id: string;
  stepCode: 'B2' | 'B3' | 'B6' | 'C3' | 'C4' | 'C8' | 'C9' | 'C10' | 'E3' | 'E4' | 'E5' | 'F3' | 'F4' | 'F5' | 'F7';
  title: string;
  recipientName: string;
  recipientEmail: string;
  createdAt: string;
  status: 'Pending AP Confirmation' | 'Confirmed & Sent';
  documentPreviewHtml?: string;
}
```

---

### 3.2 Complete 10-Template Document & 3-Tier Receipt Engine (`documentGenerator.ts`)

```typescript
import { Team, ArbitratorProfile, VolunteerProfile, Oralist } from '../types';

export interface DocumentMeta {
  title: string;
  documentType:
    | 'Confirmation Letter'
    | 'Invoice'
    | 'Receipt (Paid in Full)'
    | 'Receipt (Bank/PayPal Fee Shortfall)'
    | 'Partial Receipt & Balance Due'
    | 'Visa Support Letter'
    | 'Arbitrator KL Attendance Letter'
    | 'Team Stage & Participation Certificate'
    | 'Confidential Team Score Report'
    | 'Certificate of Appreciation'
    | 'Individual Attendance Letter';
  serialNumber: string;
  date: string;
  recipientName: string;
  recipientInstitution: string;
  htmlContent: string;
}

const LETTERHEAD_HTML = `
<div style="border-bottom: 2px solid #b45309; padding-bottom: 16px; margin-bottom: 24px; display: flex; justify-content: space-between; align-items: center; font-family: 'Georgia', serif;">
  <div>
    <div style="font-size: 19px; font-weight: bold; color: #0f172a; letter-spacing: 0.5px;">AIAC — ASIA PACIFIC VIS PRE-MOOT 2027</div>
    <div style="font-size: 11px; color: #475569; text-transform: uppercase;">6th Edition • Co-Organised by APVPM & Asian International Arbitration Centre (AIAC)</div>
    <div style="font-size: 10px; color: #b45309; font-weight: 600; margin-top: 2px;">Co-Directors: Director Example One & Director Example Two • Online General Rounds & Kuala Lumpur Knockouts</div>
  </div>
  <div style="text-align: right; font-size: 10px; color: #475569; font-family: monospace;">
    <div>CONTACT: secretariat@example.com</div>
    <div>TIMEZONE: UTC+8 • RULES: CISG & ICDR</div>
  </div>
</div>`;

const SIGNATURE_FOOTER_HTML = `
<div style="margin-top: 32px; border-top: 1px solid #e2e8f0; padding-top: 16px; display: flex; justify-content: space-between; align-items: flex-end; font-family: 'Georgia', serif;">
  <div style="font-size: 11px; color: #1e293b;">
    <strong>Director Example One & Director Example Two</strong><br/>
    <span style="color: #64748b; font-size: 10px;">Co-Directors, Asia Pacific Vis Pre-Moot Organising Committee</span>
  </div>
  <div style="font-size: 10px; color: #64748b; text-align: right;">
    “Arbitration for All” — Diversity, Dignity, and Unity
  </div>
</div>`;

// 1. STEP B2: CONFIRMATION LETTER
export function generateConfirmationLetter(team: Team): DocumentMeta {
  const serial = team.confirmationLetterNumber || `APVPM-2027-CONF-${team.teamCode}`;
  const dateStr = team.invoiceIssuedAt || new Date().toLocaleDateString('en-GB');
  const displayInst = team.visDivisionTag && team.visDivisionTag !== 'Standard'
    ? `${team.institution} (${team.visDivisionTag})`
    : team.institution;

  const html = `
  <div style="font-family: 'Georgia', serif; color: #1e293b; line-height: 1.6; font-size: 13px; max-width: 800px; margin: auto; padding: 20px;">
    ${LETTERHEAD_HTML}
    <div style="display: flex; justify-content: space-between; margin-bottom: 20px; font-size: 11px;">
      <div>
        <strong>TO:</strong><br/>
        <strong>${displayInst}</strong><br/>
        Nominated Contact Person (Rule 13): ${team.contactPersonName} (${team.contactPersonEmail})<br/>
        Coach: ${team.coachName} | Country: ${team.country}
      </div>
      <div style="text-align: right;">
        <strong>Date:</strong> ${dateStr}<br/>
        <strong>Confirmation Ref:</strong> ${serial}<br/>
        <strong>Team Code:</strong> <span style="font-family: monospace; font-size: 14px; font-weight: bold; color: #b45309;">${team.teamCode}</span>
      </div>
    </div>
    <div style="font-size: 14px; font-weight: bold; text-decoration: underline; text-align: center; margin: 20px 0;">
      STEP B2 — REGISTRATION CONFIRMATION LETTER (2027 AIAC APAC VIS PRE-MOOT)
    </div>
    <p>Dear ${team.contactPersonName} and Delegation of <strong>${displayInst}</strong>,</p>
    <p>The Organising Committee has reviewed and confirmed your registration form (Rule 11). To finalise your entry before the deadline of <strong>Saturday, 19 December 2026 at 23:30 (UTC+8)</strong>, please remit the non-refundable registration fee of <strong>US$100 (invoiced at HK$780)</strong> and upload your proof of payment via the portal link.</p>
    <p>Please note that on <strong>8 December 2026 (Step C1)</strong>, you will receive the Team Member Details Form to confirm exact certificate spelling for all members (Rule 28).</p>
    ${SIGNATURE_FOOTER_HTML}
  </div>`;

  return {
    title: `Confirmation Letter - ${team.teamCode}`,
    documentType: 'Confirmation Letter',
    serialNumber: serial,
    date: dateStr,
    recipientName: team.contactPersonName,
    recipientInstitution: displayInst,
    htmlContent: html,
  };
}

// 2. STEP B2: OFFICIAL INVOICE (HK$780 / US$100)
export function generateOfficialInvoice(team: Team): DocumentMeta {
  const serial = team.invoiceNumber || `INV-2027-${team.teamCode}`;
  const dateStr = team.invoiceIssuedAt || new Date().toLocaleDateString('en-GB');

  const html = `
  <div style="font-family: 'Georgia', serif; color: #1e293b; line-height: 1.6; font-size: 13px; max-width: 800px; margin: auto; padding: 20px;">
    ${LETTERHEAD_HTML}
    <div style="display: flex; justify-content: space-between; margin-bottom: 20px;">
      <div>
        <span style="font-size: 20px; font-weight: bold; color: #0f172a;">OFFICIAL INVOICE (STEP B2)</span><br/>
        <strong>Invoice Ref:</strong> ${serial}<br/>
        <strong>Issue Date:</strong> ${dateStr}<br/>
        <strong style="color: #dc2626;">Payment Deadline: 19 December 2026, 23:30 (UTC+8)</strong>
      </div>
      <div style="text-align: right; font-size: 11px;">
        <strong>BILLED TO:</strong><br/>
        ${team.institution}<br/>
        Attn: ${team.contactPersonName}<br/>
        Team Code: <strong>${team.teamCode}</strong>
      </div>
    </div>
    <table style="width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 12px;">
      <thead>
        <tr style="background: #0f172a; color: white;">
          <th style="padding: 10px; text-align: left;">Description</th>
          <th style="padding: 10px; text-align: center;">Fee Equivalent</th>
          <th style="padding: 10px; text-align: right;">Amount Due (HKD)</th>
        </tr>
      </thead>
      <tbody>
        <tr style="border-bottom: 1px solid #e2e8f0;">
          <td style="padding: 12px;">
            <strong>2027 AIAC APAC Vis Pre-Moot Team Registration Fee (Rule 14)</strong><br/>
            <span style="font-size: 10px; color: #64748b;">Non-refundable entry fee; team bears any bank or PayPal transfer charges.</span>
          </td>
          <td style="padding: 12px; text-align: center;">US$100.00</td>
          <td style="padding: 12px; text-align: right; font-weight: bold;">HK$780.00</td>
        </tr>
      </tbody>
    </table>
    <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 12px; font-size: 11px;">
      <strong>PAYMENT INSTRUCTIONS (Rule 11 & 14):</strong><br/>
      • <strong>Bank Transfer:</strong> Must explicitly name <code>AIAC APAC Vis Pre-Moot</code> and Team <code>${team.teamCode}</code>.<br/>
      • <strong>PayPal:</strong> Teams wishing to pay via PayPal may request a PayPal payment link by emailing <code>secretariat@example.com</code>.
    </div>
    ${SIGNATURE_FOOTER_HTML}
  </div>`;

  return {
    title: `Official Invoice - ${team.teamCode}`,
    documentType: 'Invoice',
    serialNumber: serial,
    date: dateStr,
    recipientName: team.contactPersonName,
    recipientInstitution: team.institution,
    htmlContent: html,
  };
}

// 3. STEP B3: HANDBOOK 3-TIER PAYMENT RECEIPT GENERATOR
export function generatePaymentReceipt(team: Team, amountReceivedHKD: number = team.amountReceivedHKD || 780): DocumentMeta {
  const serial = team.paymentReceiptNumber || `REC-2027-${team.teamCode}`;
  const dateStr = team.paymentVerifiedAt || new Date().toLocaleDateString('en-GB');

  const isTier1Full = amountReceivedHKD >= 780;
  const isTier2BankShortfall = amountReceivedHKD >= 720 && amountReceivedHKD <= 779;
  const shortfall = Math.max(0, 780 - amountReceivedHKD);

  let badgeColor = '#047857';
  let bgColor = '#ecfdf5';
  let statusHeading = 'PAID IN FULL (HK$780.00)';
  let bodyMessage = `
    <p>The Organising Committee confirms receipt of your registration fee in full (<strong>HK$${amountReceivedHKD.toFixed(2)}</strong>). Your team registration is now final.</p>
    <div style="background: #f0fdf4; border-left: 4px solid #16a34a; padding: 12px; margin: 14px 0; font-size: 12px;">
      <strong>🔓 Full Portal & Learning Centre Unlocked:</strong><br/>
      • <strong>APAC Learning Centre & Pre-Moot Webinars:</strong> Enabled in your Team Portal.<br/>
      • <strong>Hearing Schedule & Zoom Chamber Links:</strong> Will unlock automatically upon C3/C8 publication.
    </div>`;
  let docType: DocumentMeta['documentType'] = 'Receipt (Paid in Full)';

  if (isTier2BankShortfall) {
    badgeColor = '#0369a1';
    bgColor = '#f0f9ff';
    statusHeading = `PAID — BANK / PAYPAL CHARGE RECORDED (Received: HK$${amountReceivedHKD})`;
    bodyMessage = `
      <p>The Organising Committee confirms receipt of <strong>HK$${amountReceivedHKD.toFixed(2)}</strong> against Invoice <code>INV-2027-${team.teamCode}</code> (HK$780.00). In accordance with Step B3 of the Handbook, the shortfall of <strong>HK$${shortfall.toFixed(2)}</strong> has been recorded as an international bank/PayPal transfer charge and your registration is marked as <strong>PAID</strong>.</p>
      <div style="background: #f0f9ff; border-left: 4px solid #0284c7; padding: 12px; margin: 14px 0; font-size: 12px;">
        <strong>🔓 Full Portal & Learning Centre Unlocked:</strong><br/>
        • You now have full access to the <strong>APAC Learning Centre</strong>, training webinars, and schedule portal.
      </div>`;
    docType = 'Receipt (Bank/PayPal Fee Shortfall)';
  } else if (!isTier1Full && !isTier2BankShortfall) {
    badgeColor = '#b91c1c';
    bgColor = '#fef2f2';
    statusHeading = `PARTIAL PAYMENT RECEIVED — BALANCE STILL TO PAY: HK$${shortfall.toFixed(2)}`;
    bodyMessage = `
      <p>We acknowledge receipt of a partial payment of <strong>HK$${amountReceivedHKD.toFixed(2)}</strong> against the HK$780.00 registration fee. As the amount received is under HK$720.00 (Step B3 threshold), a balance of <strong>HK$${shortfall.toFixed(2)}</strong> remains payable.</p>
      <div style="background: #fef2f2; border-left: 4px solid #dc2626; padding: 12px; margin: 14px 0; font-size: 12px;">
        <strong>🔒 Action Required to Unlock Portal:</strong><br/>
        Please remit the outstanding balance of <strong>HK$${shortfall.toFixed(2)}</strong> and upload the supplementary remittance slip so that your Learning Centre links and hearing credentials can be released.
      </div>`;
    docType = 'Partial Receipt & Balance Due';
  }

  const html = `
  <div style="font-family: 'Georgia', serif; color: #1e293b; line-height: 1.6; font-size: 13px; max-width: 800px; margin: auto; padding: 20px;">
    ${LETTERHEAD_HTML}
    <div style="display: flex; justify-content: space-between; margin-bottom: 16px;">
      <div>
        <span style="font-size: 18px; font-weight: bold; color: ${badgeColor};">STEP B3 — OFFICIAL PAYMENT RECEIPT</span><br/>
        <strong>Receipt Ref:</strong> ${serial} | <strong>Date:</strong> ${dateStr}
      </div>
      <div style="text-align: right; font-size: 11px;">
        <strong>Team:</strong> ${team.institution} (${team.teamCode})<br/>
        <strong>Tx Ref:</strong> ${team.paymentProof?.transactionRef || 'BANK-LEDGER'}
      </div>
    </div>
    <div style="background: ${bgColor}; border: 1px solid ${badgeColor}; border-radius: 8px; padding: 14px; text-align: center; margin: 16px 0;">
      <div style="font-size: 12px; font-weight: bold; color: ${badgeColor};">${statusHeading}</div>
      <div style="font-size: 24px; font-weight: bold; font-family: monospace; color: ${badgeColor}; margin-top: 4px;">
        Received: HK$${amountReceivedHKD.toFixed(2)} / Invoiced: HK$780.00
      </div>
    </div>
    ${bodyMessage}
    ${SIGNATURE_FOOTER_HTML}
  </div>`;

  return {
    title: `${docType} - ${team.teamCode}`,
    documentType: docType,
    serialNumber: serial,
    date: dateStr,
    recipientName: team.contactPersonName,
    recipientInstitution: team.institution,
    htmlContent: html,
  };
}

// 4. STEP C10: MALAYSIAN VISA SUPPORT LETTER (WITH NAMES & PASSPORT NUMBERS)
export function generateMalaysiaVisaLetter(team: Team): DocumentMeta {
  const serial = `VISA-KL-2027-${team.teamCode}`;
  const dateStr = new Date().toLocaleDateString('en-GB');
  const html = `
  <div style="font-family: 'Georgia', serif; color: #1e293b; line-height: 1.6; font-size: 13px; max-width: 800px; margin: auto; padding: 20px;">
    ${LETTERHEAD_HTML}
    <p><strong>Date:</strong> ${dateStr} | <strong>Ref:</strong> ${serial}</p>
    <p><strong>TO WHOM IT MAY CONCERN / HIGH COMMISSION OF MALAYSIA</strong></p>
    <div style="font-weight: bold; text-decoration: underline; margin: 14px 0;">
      VISA PURPOSE CONFIRMATION LETTER — IN-PERSON ELIMINATION ROUNDS IN KUALA LUMPUR (1–5 MARCH 2027)
    </div>
    <p>This letter confirms that the delegation from <strong>${team.institution}</strong> (${team.country}, Team Code: <strong>${team.teamCode}</strong>) is officially registered for the <strong>2027 AIAC APAC Vis Pre-Moot</strong>, co-organised with the Asian International Arbitration Centre (AIAC) at Bangunan Sulaiman, Jalan Sultan Hishamuddin, 50000 Kuala Lumpur, Malaysia from <strong>1 to 5 March 2027</strong>.</p>
    <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 12px;">
      <thead>
        <tr style="background: #0f172a; color: white;">
          <th style="padding: 8px; text-align: left;">Full Name (As on Passport)</th>
          <th style="padding: 8px; text-align: left;">Role</th>
          <th style="padding: 8px; text-align: left;">Passport Number</th>
        </tr>
      </thead>
      <tbody>
        ${team.oralists.map(o => `
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 8px; font-weight: bold;">${o.name}</td>
            <td style="padding: 8px;">${o.assignedSide}Delegate</td>
            <td style="padding: 8px; font-family: monospace;">${o.passportNumber || 'PASSPORT-ON-FILE'}</td>
          </tr>`).join('')}
      </tbody>
    </table>
    ${SIGNATURE_FOOTER_HTML}
  </div>`;
  return {
    title: `Malaysia Visa Confirmation Letter - ${team.teamCode}`,
    documentType: 'Visa Support Letter',
    serialNumber: serial,
    date: dateStr,
    recipientName: team.contactPersonName,
    recipientInstitution: team.institution,
    htmlContent: html,
  };
}

// 5. STEP E5: IN-PERSON ARBITRATOR KL ATTENDANCE CONFIRMATION LETTER
export function generateArbitratorKLLetter(arb: ArbitratorProfile): DocumentMeta {
  const serial = `ARB-KL-2027-${arb.id}`;
  const dateStr = new Date().toLocaleDateString('en-GB');
  const html = `
  <div style="font-family: 'Georgia', serif; color: #1e293b; line-height: 1.6; font-size: 13px; max-width: 800px; margin: auto; padding: 20px;">
    ${LETTERHEAD_HTML}
    <p><strong>Date:</strong> ${dateStr} | <strong>Ref:</strong> ${serial}</p>
    <p><strong>Arbitrator:</strong> ${arb.fullName} | <strong>Passport No:</strong> ${arb.passportNumberForKL || 'ON-FILE'}</p>
    <div style="font-weight: bold; text-decoration: underline; margin: 14px 0;">
      STEP E5 — CONFIRMATION OF IN-PERSON ARBITRATOR APPOINTMENT (KUALA LUMPUR, 1–5 MARCH 2027)
    </div>
    <p>We are honoured to confirm your appointment to sit in person on three-member arbitral tribunals during the Elimination Rounds of the 2027 AIAC APAC Vis Pre-Moot, held from <strong>1 to 5 March 2027</strong> at the <strong>Asian International Arbitration Centre (AIAC), Bangunan Sulaiman, Kuala Lumpur, Malaysia</strong>.</p>
    ${SIGNATURE_FOOTER_HTML}
  </div>`;
  return {
    title: `Arbitrator KL Attendance Letter - ${arb.fullName}`,
    documentType: 'Arbitrator KL Attendance Letter',
    serialNumber: serial,
    date: dateStr,
    recipientName: arb.fullName,
    recipientInstitution: arb.primaryOccupation,
    htmlContent: html,
  };
}

// 6 & 7. STEP F3: TEAM CERTIFICATES (PARTICIPATION, STAGE REACHED R32–FINALIST, OR AWARD)
export function generateTeamMemberCertificate(
  team: Team,
  member: Oralist,
  certificateCategory: 'Participation' | 'Stage Reached' | 'Award / Honourable Mention',
  awardTitle?: string
): DocumentMeta {
  const serial = `CERT-2027-${team.teamCode}-${member.id}`;
  const dateStr = '5 May 2027';
  const stageLabel = awardTitle || team.highestStageReached || 'General Rounds Participant';
  const html = `
  <div style="font-family: 'Georgia', serif; border: 6px double #b45309; padding: 32px; text-align: center; max-width: 800px; margin: auto; background: #fffdf9;">
    ${LETTERHEAD_HTML}
    <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 2px; color: #b45309; font-weight: bold;">Official Certificate of ${certificateCategory} (Rules 28 & 52)</div>
    <div style="font-size: 26px; font-weight: bold; color: #0f172a; margin: 18px 0;">${member.name}</div>
    <div style="font-size: 14px; color: #334155;">Representing <strong>${team.institution}</strong></div>
    <div style="font-size: 16px; font-weight: bold; color: #b45309; margin: 16px 0;">${stageLabel}</div>
    <p style="font-size: 12px; color: #475569; max-width: 600px; margin: 12px auto;">
      Issued in recognition of advocacy in the 6th AIAC APAC Vis Pre-Moot 2027 (Online General Rounds: 30–31 Jan & 6–7 Feb 2027; Elimination Rounds at AIAC Kuala Lumpur: 1–5 Mar 2027).
    </p>
    ${SIGNATURE_FOOTER_HTML}
  </div>`;
  return {
    title: `Certificate (${certificateCategory}) - ${member.name}`,
    documentType: 'Team Stage & Participation Certificate',
    serialNumber: serial,
    date: dateStr,
    recipientName: member.name,
    recipientInstitution: team.institution,
    htmlContent: html,
  };
}

// 8. STEP F4: CONFIDENTIAL TEAM RANKING & INDIVIDUAL ORALIST AVERAGES (SENT TO THAT TEAM ONLY)
export function generateConfidentialTeamScoreReport(team: Team, totalTeams: number): DocumentMeta {
  const serial = `SCORE-F4-2027-${team.teamCode}`;
  const dateStr = '5 May 2027';
  const html = `
  <div style="font-family: 'Georgia', serif; color: #1e293b; line-height: 1.6; font-size: 13px; max-width: 800px; margin: auto; padding: 20px;">
    ${LETTERHEAD_HTML}
    <div style="background: #fef3c7; border: 1px solid #f59e0b; padding: 10px; font-size: 11px; font-weight: bold; color: #92400e; text-align: center;">
      STEP F4 — STRICTLY CONFIDENTIAL TO ${team.institution.toUpperCase()} ONLY (RULE 39)
    </div>
    <h3 style="margin-top: 16px;">Post-Moot Performance Summary — Team ${team.teamCode}</h3>
    <p>In accordance with Rule 39, teams are ranked by their <strong>average score per arbitrator</strong> across the four General Round hearings:</p>
    <ul>
      <li><strong>General Round Rank:</strong> #${team.rank} of ${totalTeams} Teams</li>
      <li><strong>Average Score Per Arbitrator:</strong> ${team.averageScorePerArbitrator.toFixed(2)} / 200.00</li>
      <li><strong>Highest Stage Reached:</strong> ${team.highestStageReached || 'General Rounds'}</li>
    </ul>
    <h4>Individual Oralist Average Scores (Scale: 50 to 100 per Appendix 1):</h4>
    <table style="width: 100%; border-collapse: collapse; font-size: 12px;">
      <thead>
        <tr style="background: #0f172a; color: white;">
          <th style="padding: 8px; text-align: left;">Oralist Name</th>
          <th style="padding: 8px; text-align: center;">Hearings (C / R)</th>
          <th style="padding: 8px; text-align: right;">Average Score</th>
        </tr>
      </thead>
      <tbody>
        ${team.oralists.map(o => `
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 8px;">${o.name}</td>
            <td style="padding: 8px; text-align: center;">${o.hearingsArguedAsClaimant || 0}C / ${o.hearingsArguedAsRespondent || 0}R</td>
            <td style="padding: 8px; text-align: right; font-weight: bold;">${(o.averageScore || 0).toFixed(2)} / 100</td>
          </tr>`).join('')}
      </tbody>
    </table>
    ${SIGNATURE_FOOTER_HTML}
  </div>`;
  return {
    title: `Confidential Score Sheet (Step F4) - ${team.teamCode}`,
    documentType: 'Confidential Team Score Report',
    serialNumber: serial,
    date: dateStr,
    recipientName: team.contactPersonName,
    recipientInstitution: team.institution,
    htmlContent: html,
  };
}

// 9. STEPS F5 & F7: CERTIFICATES OF APPRECIATION (ARBITRATORS & STUDENT VOLUNTEERS)
export function generateAppreciationCertificate(
  recipientName: string,
  roleLabel: 'Arbitrator' | 'Student Volunteer (Session Manager)',
  stageWorked: 'General Rounds (Online)' | 'Elimination Rounds (AIAC Kuala Lumpur)'
): DocumentMeta {
  const serial = `APPREC-2027-${roleLabel.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`;
  const html = `
  <div style="font-family: 'Georgia', serif; border: 5px solid #0f172a; padding: 32px; text-align: center; max-width: 800px; margin: auto;">
    ${LETTERHEAD_HTML}
    <div style="font-size: 12px; color: #b45309; font-weight: bold; text-transform: uppercase;">Certificate of Appreciation (${roleLabel === 'Arbitrator' ? 'Step F5' : 'Step F7'})</div>
    <div style="font-size: 24px; font-weight: bold; margin: 16px 0;">${recipientName}</div>
    <p style="font-size: 13px; color: #334155;">
      In grateful recognition of your service as an <strong>${roleLabel}</strong> during the <strong>${stageWorked}</strong> of the 2027 AIAC APAC Vis Pre-Moot.
    </p>
    ${SIGNATURE_FOOTER_HTML}
  </div>`;
  return {
    title: `Certificate of Appreciation (${stageWorked}) - ${recipientName}`,
    documentType: 'Certificate of Appreciation',
    serialNumber: serial,
    date: '5 May 2027',
    recipientName,
    recipientInstitution: stageWorked,
    htmlContent: html,
  };
}

// 10. STEP F6: INDIVIDUAL TEAM MEMBER ATTENDANCE CONFIRMATION LETTER
export function generateIndividualAttendanceLetter(team: Team, member: Oralist): DocumentMeta {
  const serial = `ATTEND-F6-2027-${team.teamCode}-${member.id}`;
  const dateStr = new Date().toLocaleDateString('en-GB');
  const html = `
  <div style="font-family: 'Georgia', serif; color: #1e293b; line-height: 1.6; font-size: 13px; max-width: 800px; margin: auto; padding: 20px;">
    ${LETTERHEAD_HTML}
    <p><strong>Date:</strong> ${dateStr} | <strong>Ref:</strong> ${serial}</p>
    <div style="font-weight: bold; text-decoration: underline; margin: 16px 0;">
      STEP F6 — OFFICIAL CONFIRMATION OF ATTENDANCE FOR INDIVIDUAL TEAM MEMBER
    </div>
    <p>This is to certify that <strong>${member.name}</strong> participated as an accredited member of the delegation representing <strong>${team.institution}</strong> (Team Code: <code>${team.teamCode}</code>) in the 2027 AIAC APAC Vis Pre-Moot.</p>
    ${SIGNATURE_FOOTER_HTML}
  </div>`;
  return {
    title: `Individual Attendance Letter - ${member.name}`,
    documentType: 'Individual Attendance Letter',
    serialNumber: serial,
    date: dateStr,
    recipientName: member.name,
    recipientInstitution: team.institution,
    htmlContent: html,
  };
}
```

---

### 3.3 Official Scoring, Rule 38 Disparity & Rule 45 Side-Swap Engine (`scoringAndScheduleEngine.ts`)

```typescript
import { ArbitratorScoreSheet, HearingMatchup, ScoreBand, Team, Oralist } from '../types';

// 1. Appendix 1 Official Score Band Classifier (50 to 100)
export function getAppendix1ScoreBand(score: number): ScoreBand {
  if (score >= 91) return 'Excellent (91-100)';
  if (score >= 75) return 'Very good (75-90)';
  if (score >= 60) return 'Good (60-74)';
  return 'Needs improvement (50-59)';
}

// 2. Rule 38 Disparity Detector (Flags gaps of >= 15 points between arbitrators in same room)
export function evaluateHearingDisparity(sheets: ArbitratorScoreSheet[]): {
  hasDisparity: boolean;
  maxClaimantGap: number;
  maxRespondentGap: number;
  message: string;
} {
  if (!sheets || sheets.length < 2) {
    return { hasDisparity: false, maxClaimantGap: 0, maxRespondentGap: 0, message: 'Awaiting multiple arbitrator sheets.' };
  }
  const cScores = sheets.map(s => s.claimantTeamTotal);
  const rScores = sheets.map(s => s.respondentTeamTotal);

  const maxClaimantGap = Math.max(...cScores) - Math.min(...cScores);
  const maxRespondentGap = Math.max(...rScores) - Math.min(...rScores);
  const hasDisparity = maxClaimantGap >= 15 || maxRespondentGap >= 15;

  return {
    hasDisparity,
    maxClaimantGap,
    maxRespondentGap,
    message: hasDisparity
      ? `Rule 38 Alert: Score gap of >=15 pts detected (Claimant gap: ${maxClaimantGap} pts, Respondent gap: ${maxRespondentGap} pts). OC should ask tribunal to review.`
      : 'Scores within Rule 38 consistency threshold (<15 pts gap).',
  };
}

// 3. Rule 38/39 Composite Ranking by AVERAGE SCORE PER ARBITRATOR
export function rankTeamsByAveragePerArbitrator(teams: Team[], allMatchups: HearingMatchup[]): Team[] {
  const updated = teams.map(team => {
    let totalPoints = 0;
    let arbSheetCount = 0;

    allMatchups.forEach(m => {
      if (!m.scoreSheets || m.round.startsWith('Round of') || m.round.includes('Final')) return;
      if (m.claimantTeamId === team.id) {
        m.scoreSheets.forEach(s => {
          totalPoints += s.claimantTeamTotal;
          arbSheetCount += 1;
        });
      } else if (m.respondentTeamId === team.id) {
        m.scoreSheets.forEach(s => {
          totalPoints += s.respondentTeamTotal;
          arbSheetCount += 1;
        });
      }
    });

    const avgPerArb = arbSheetCount > 0 ? totalPoints / arbSheetCount : team.averageScorePerArbitrator || 0;
    return {
      ...team,
      totalOralScore: totalPoints || team.totalOralScore,
      arbitratorSheetsCount: arbSheetCount,
      averageScorePerArbitrator: Number(avgPerArb.toFixed(2)),
    };
  });

  return updated
    .sort((a, b) => b.averageScorePerArbitrator - a.averageScorePerArbitrator)
    .map((t, idx) => ({
      ...t,
      rank: idx + 1,
      qualifiedForRoundOf32: idx < 32,
    }));
}

// 4. Rule 29 & 51 Best Individual Oralist Calculator (Must argue >=1 Claimant AND >=1 Respondent)
export function rankEligibleBestOralists(teams: Team[]): (Oralist & { institution: string; teamCode: string })[] {
  const eligible: (Oralist & { institution: string; teamCode: string })[] = [];

  teams.forEach(team => {
    team.oralists.forEach(o => {
      const arguedBothSides = (o.hearingsArguedAsClaimant || 0) >= 1 && (o.hearingsArguedAsRespondent || 0) >= 1;
      if (arguedBothSides && !o.isLicensedLawyer && !o.isPastVisEliminationOralist) {
        const avg =
          o.individualScores && o.individualScores.length > 0
            ? o.individualScores.reduce((sum, v) => sum + v, 0) / o.individualScores.length
            : o.averageScore || 0;
        eligible.push({
          ...o,
          averageScore: Number(avg.toFixed(2)),
          institution: team.institution,
          teamCode: team.teamCode,
        });
      }
    });
  });

  return eligible.sort((a, b) => (b.averageScore || 0) - (a.averageScore || 0));
}

// 5. Rule 45 Automated Elimination Side-Swapping Engine
export function determineEliminationSidesRule45(
  teamAId: string,
  teamBId: string,
  roundName: 'Round of 32' | 'Round of 16' | 'Quarter-Final' | 'Semi-Final' | 'Grand Final',
  previousMatchups: HearingMatchup[]
): {
  claimantTeamId: string;
  respondentTeamId: string;
  method: HearingMatchup['sideDeterminationMethod'];
} {
  if (roundName === 'Round of 32') {
    // Check if they met in General Rounds
    const priorMeeting = previousMatchups.find(
      m =>
        (m.claimantTeamId === teamAId && m.respondentTeamId === teamBId) ||
        (m.claimantTeamId === teamBId && m.respondentTeamId === teamAId)
    );
    if (priorMeeting) {
      // Swap sides from General Rounds
      return {
        claimantTeamId: priorMeeting.respondentTeamId,
        respondentTeamId: priorMeeting.claimantTeamId,
        method: 'Swapped from General Round (Rule 45)',
      };
    }
    // Otherwise drawn by lot
    const coin = Math.random() >= 0.5;
    return {
      claimantTeamId: coin ? teamAId : teamBId,
      respondentTeamId: coin ? teamBId : teamAId,
      method: 'Drawn by Lot (Rule 45)',
    };
  }

  // Later elimination rounds: each team takes the side it did not argue last time
  const lastMatchA = [...previousMatchups]
    .reverse()
    .find(m => m.claimantTeamId === teamAId || m.respondentTeamId === teamAId);
  const lastMatchB = [...previousMatchups]
    .reverse()
    .find(m => m.claimantTeamId === teamBId || m.respondentTeamId === teamBId);

  const lastSideA = lastMatchA?.claimantTeamId === teamAId ? 'Claimant' : 'Respondent';
  const lastSideB = lastMatchB?.claimantTeamId === teamBId ? 'Claimant' : 'Respondent';

  if (lastSideA !== lastSideB) {
    return {
      claimantTeamId: lastSideA === 'Respondent' ? teamAId : teamBId,
      respondentTeamId: lastSideA === 'Claimant' ? teamAId : teamBId,
      method: 'Opposite Previous Elim Round (Rule 45)',
    };
  }

  // If both argued the same side in the previous round, draw by lot
  const lot = Math.random() >= 0.5;
  return {
    claimantTeamId: lot ? teamAId : teamBId,
    respondentTeamId: lot ? teamBId : teamAId,
    method: 'Drawn by Lot (Rule 45)',
  };
}
```

---

### 3.4 Corrected Role-Based Schedule Security Guardrail (`Matchups.tsx` Snippet)

```tsx
// HANDBOOK PAGE 4 ALIGNED:
// Student Volunteers (Session Managers) MUST check the Master Schedule for their room, teams, and arbitrators.
// Only Public Observers ('observer') are completely blocked from viewing the schedule under Rules 49 & 50.

const isMasterViewer = activeRole === 'admin' || activeRole === 'bailiff';
const isVolunteerSessionManager = activeRole === 'volunteer'; // Read-only Master & Room Schedule access + 8-step timer
const isTeam = activeRole === 'team';
const isArbitrator = activeRole === 'arbitrator';
const isObserverBlocked = activeRole === 'observer';

if (isObserverBlocked) {
  return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <h2 className="text-2xl font-bold font-serif">
        Matchup Matrix Withheld for Public Gallery (Rules 49 & 50)
      </h2>
      <p className="text-xs text-slate-500 mt-2">
        Under Rules 49 & 50 of the AIAC APAC Vis Pre-Moot Handbook, the hearing schedule and Zoom breakout links
        are restricted to accredited participants to prevent unauthorized scouting and recording.
      </p>
    </div>
  );
}

// Gate Team Access until Step B3 Payment Receipt is issued (Tier 1 >=780 or Tier 2 720-779)
if (
  isTeam &&
  activeTeam &&
  activeTeam.paymentStatus !== 'Paid in Full' &&
  activeTeam.paymentStatus !== 'Paid (Bank/PayPal Fee Shortfall)' &&
  activeTeam.paymentStatus !== 'Fee Waiver / Supported'
) {
  return (
    <div className="max-w-2xl mx-auto px-6 py-16 text-center bg-amber-50 border border-amber-200 rounded-2xl">
      <h2 className="text-xl font-bold text-amber-950">
        🔒 Hearing Schedule & Zoom Keys Locked (Pending Step B3 Payment Receipt)
      </h2>
      <p className="text-xs text-amber-800 mt-2">
        Your team schedule and Learning Centre links will unlock automatically once the Organising Committee (AP)
        verifies your HK$780 registration fee and dispatches your official Step B3 Payment Receipt.
      </p>
    </div>
  );
}

const roleScopedMatchups = matchups.filter((m) => {
  // Admin, Zoom Bailiff, and Student Volunteer (Session Manager) can view the Master Schedule
  // (Volunteers use this to check last-minute room/team/arbitrator swaps per Handbook Page 4)
  if (isMasterViewer || isVolunteerSessionManager) return true;

  // University Team: Strictly their own 4 preliminary hearings (Rule 49 anti-scouting)
  if (isTeam) {
    return m.claimantTeamId === activeTeam?.id || m.respondentTeamId === activeTeam?.id;
  }

  // Arbitrator: Strictly hearings where seated on tribunal or assigned as spare
  if (isArbitrator) {
    return (
      m.tribunal.presidingArbitratorId === activeArb?.id ||
      m.tribunal.coArbitrator1Id === activeArb?.id ||
      m.tribunal.coArbitrator2Id === activeArb?.id ||
      m.tribunal.spareArbitrator1Id === activeArb?.id ||
      m.tribunal.spareArbitrator2Id === activeArb?.id
    );
  }

  return false;
});
```