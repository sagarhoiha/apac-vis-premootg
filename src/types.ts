/**
 * Asia Pacific Vis Pre Moot - Data Types & Models
 * Official Willem C. Vis & AIAC APAC Vis Pre-Moot 2027 Alignment
 */

export type Role = 'admin' | 'arbitrator' | 'team' | 'zoom-manager';

export type TournamentPhase = 
  | 'Outreach'
  | 'Registration'
  | 'General Rounds (Online)'
  | 'Preparing Elimination'
  | 'Elimination Rounds (AIAC KL)'
  | 'Awards & Close-out';

export type WorkflowPhase =
  | 'Phase A: Outreach'
  | 'Phase B: Registration'
  | 'Phase C: General Rounds Set-Up'
  | 'Phase D: Online General Rounds'
  | 'Phase E: Elimination Prep (KL)'
  | 'Phase F: Elimination Rounds & Close-Out';

export type RoundName = 
  | 'Round 1'
  | 'Round 2'
  | 'Round 3'
  | 'Round 4'
  | 'Round of 32'
  | 'Round of 16'
  | 'Quarter-Final'
  | 'Semi-Final'
  | 'Grand Final';

export type ScoreBand =
  | 'Needs improvement (50-59)'
  | 'Good (60-74)'
  | 'Very good (75-90)'
  | 'Excellent (91-100)';

export type PaymentStatus = 
  | 'Awaiting Invoice'
  | 'Invoice Issued / Unpaid'
  | 'Payment Proof Submitted'
  | 'Paid in Full'                     // Tier 1: >= HK$780
  | 'Paid (Bank/PayPal Fee Shortfall)' // Tier 2: HK$720 - HK$779
  | 'Fee Shortfall (Bank/PayPal)'      // Compatible alias
  | 'Balance Outstanding'              // Tier 3: < HK$720 (Portal remains locked)
  | 'Fee Waiver / Supported';          // Rule 14 Inclusivity support

export type TeamRegistrationStatus = 
  | 'Pending Review' 
  | 'Approved - Awaiting Payment' 
  | 'Approved Awaiting Payment'
  | 'Payment Proof Submitted' 
  | 'Confirmed' 
  | 'Active' 
  | 'Waitlisted (R32)'
  | 'Eliminated' 
  | 'Winner';

export interface PaymentProof {
  transactionRef: string;
  paymentMethod: 'Bank Wire / Telegraphic Transfer' | 'Credit Card' | 'PayPal' | 'University Direct Transfer';
  amountHKD: number;
  paymentDate: string;
  payerName: string;
  receiptFileName?: string;
  notes?: string;
  submittedAt: string;
}

export interface Oralist {
  id: string;
  name: string; // Exact certificate spelling locked at Step C1 (Rule 28)
  email?: string;
  phone?: string;
  passportNumber?: string; // For Step C10 Malaysia Visa Letter
  assignedSide: 'Claimant' | 'Respondent' | 'Both' | 'Non-Arguing Member';
  isPrimaryMember?: boolean;
  roleTitle?: string;
  preferredSpeakerOrder?: 1 | 2;
  // Eligibility Guardrails (Rules 25 & 26)
  isLicensedLawyer?: boolean; // Must be false to argue (Rule 25)
  isBarStudentInLawOffice?: boolean; // Requires OC ruling by 19 Dec (Rule 25)
  isPastVisEliminationOralist?: boolean; // May join team but cannot argue (Rule 26)
  // Inclusivity (Rule 24)
  requiresSignLanguageInterpreter?: boolean;
  requiresBrailleOrReadAloud?: boolean;
  // Scoring
  hearingsArguedAsClaimant?: number;
  hearingsArguedAsRespondent?: number;
  arguedClaimantCount?: number;
  arguedRespondentCount?: number;
  individualScores?: number[]; // Each 50-100
  averageScore?: number;
}

export interface GeneratedDocument {
  id: string;
  type: 
    | 'Confirmation Letter' 
    | 'Official Invoice' 
    | 'Payment Receipt' 
    | 'Visa Support Letter' 
    | 'Certificate'
    | 'Arbitrator KL Attendance Letter'
    | 'Team Stage & Participation Certificate'
    | 'Confidential Team Score Report'
    | 'Certificate of Appreciation'
    | 'Individual Attendance Letter';
  docNumber: string;
  title: string;
  issuedDate: string;
  issuedBy: string;
  recipientName: string;
  recipientInstitution: string;
  contentData?: Record<string, any>;
}

export interface Team {
  id: string;
  teamCode: string; // e.g., "AP-101"
  institution: string; // e.g., "National University of Singapore"
  divisionTag?: 'Vis Vienna' | 'Vis East' | 'Standard';
  visDivisionTag?: 'Vis Vienna' | 'Vis East' | 'Standard';
  country: string;
  flagEmoji?: string;
  coachName: string;
  coachEmail?: string;
  registeringPersonRole?: 'Coach' | 'Student' | 'Other'; // Rule 11
  contactPersonName: string; // Rule 13 single point of contact
  contactPersonEmail: string;
  contactPersonPhone?: string;
  secondaryContactEmail?: string; // Rule 13
  institutionAuthorised?: boolean; // Rule 13
  privacyCap486Consent?: boolean; // Rules 7 & 8
  oralists: Oralist[];
  memberListLockedAtC1?: boolean; // Locked after 19 Dec (Step C1)
  status: TeamRegistrationStatus;
  paymentStatus?: PaymentStatus;
  amountReceivedHKD?: number; // Fee is HK$780 / US$100
  shortfallHKD?: number;
  balanceDueHKD?: number;
  needsMalaysiaVisaLetter?: boolean;
  // Qualification & Elimination (Phases D, E, F)
  qualifiedForRoundOf32?: boolean;
  confirmedAttendanceKL?: boolean;
  klAttendanceConfirmed?: 'Pending' | 'Confirmed In-Person' | 'Unable to Travel (Replaced by Waitlist)';
  klConfirmationDeadline?: string; // 1 week after D3 (Rule 26)
  hotelBookingSubmittedAtE2?: boolean;
  highestStageReached?: 'General Rounds' | 'Round of 32' | 'Round of 16' | 'Quarter-Finalist' | 'Semi-Finalist' | 'Finalist' | 'Winner';
  // Scoring Aggregates (Rule 38 & 39)
  matchesPlayed: number;
  arbitratorSheetsCount?: number;
  wins: number;
  losses: number;
  totalOralScore: number;
  averageOralScore: number;
  averageScorePerArbitrator: number; // Primary Ranking Metric (Rule 38)
  claimantMemorialScore?: number;
  respondentMemorialScore?: number;
  rank?: number;
  
  // Registration & Document Lifecycle
  registrationSubmittedAt?: string;
  approvedAt?: string;
  confirmationLetterNumber?: string;
  invoiceNumber?: string;
  invoiceIssuedAt?: string;
  paymentProof?: PaymentProof;
  paymentReceiptNumber?: string;
  paymentVerifiedAt?: string;
  generatedDocs?: GeneratedDocument[];

  // 2027 Official Team Registration Form Fields
  isAuthorizedToRegister?: boolean;
  streetAddress?: string;
  city?: string;
  legalSystem?: string;
  contactPersonPrefix?: string;
  contactPersonWhatsapp?: string;
  contactPersonProgramme?: string;
  contactPersonYearOfStudy?: string;
  additionalContact?: {
    prefix?: string;
    name?: string;
    whatsapp?: string;
    email?: string;
    programme?: string;
    yearOfStudy?: string;
  };
  declarationsAccepted?: {
    rules: boolean;
    participationPledge: boolean;
    nonRefundableFee: boolean;
    personalInfoAuthority: boolean;
  };
  // Individual Member Portal Access Override (inherits Global Policy by default)
  memberAccessOverride?: TeamAccessOverride;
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

export interface Arbitrator {
  id: string;
  name: string;
  title: string; // e.g., "Chartered Arbitrator (FCIArb)"
  institution: string; // e.g., "Example Arbitration / SIAC Panel"
  jurisdiction: string;
  email: string;
  experienceLevel: 'Distinguished Arbitrator' | 'Vis Moot Alumni' | 'Senior Partner' | 'Academic Fellow';
  conflictUniversities: string[]; // Team institutions this arbitrator cannot judge
  availability: RoundName[];
  assignedChambers?: string[];
  roundsJudgedCount: number;
  canSitInPersonKL?: boolean; // For elimination rounds in Kuala Lumpur (1-5 March)
  passportNumberForKL?: string;
  bio?: string;
  status?: 'Confirmed' | 'Pending Confirmation' | 'Standby';

  // 2027 Official Arbitrator Registration Form Fields
  prefix?: string;
  gender?: 'Male' | 'Female' | 'Prefer not to say' | string;
  nationality?: string;
  mobileNumber?: string;
  whatsappNumber?: string;
  profileUrl?: string;
  legalBackground?: 'Common Law' | 'Civil Law' | 'Both' | string;
  hasTeamAffiliation?: boolean;
  affiliatedTeamName?: string;
  hasCoachedPreviously?: boolean;
  coachedTeamYears?: string;
  hasArbitratedBefore?: boolean;
  arbitratedYears?: string;
  casesArbitrated?: string;
  casesAsCounsel?: string;
  casesAsTribunalSecretary?: string;
  certificationDate?: string;
  isPracticingLawyer?: boolean;
  qualificationYear?: string;
  primaryOccupation?: string;
  otherOccupation?: string;
  arbitrationQualifications?: string;
  generalAvailability?: Record<string, string[]>;
  eliminationAvailability?: Record<string, string[]>;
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

export interface StudentVolunteer {
  id: string;
  name: string;
  university: string;
  programme: string;
  yearOfStudy: string;
  email: string;
  phone: string;
  generalRoundDays: string[];
  assignedRoomId?: string;
  attendanceConfirmed: boolean;
  whatsappJoined: boolean;
  workedGeneralRounds?: boolean;
  workedEliminationRounds?: boolean;
}

export interface ArbitratorScoreSheet {
  id: string;
  matchupId: string;
  arbitratorId: string;
  submittedAt: string;
  // Appendix 1: Each oralist scored 50-100 across 4 criteria
  claimantOralist1: {
    oralistId: string;
    organisationAndPrep?: number;
    knowledgeOfFactsAndLaw?: number;
    presentation?: number;
    handlingQuestions?: number;
    totalScore: number; // 50 to 100
  };
  claimantOralist2: {
    oralistId: string;
    organisationAndPrep?: number;
    knowledgeOfFactsAndLaw?: number;
    presentation?: number;
    handlingQuestions?: number;
    totalScore: number; // 50 to 100
  };
  respondentOralist1: {
    oralistId: string;
    organisationAndPrep?: number;
    knowledgeOfFactsAndLaw?: number;
    presentation?: number;
    handlingQuestions?: number;
    totalScore: number; // 50 to 100
  };
  respondentOralist2: {
    oralistId: string;
    organisationAndPrep?: number;
    knowledgeOfFactsAndLaw?: number;
    presentation?: number;
    handlingQuestions?: number;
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
  round: RoundName;
  chamberName: string; // e.g., "Chamber 1 - Maxwell Suite A"
  scheduledTime: string; // e.g., "30 Jan 2027, 09:00 - 11:00 UTC+8"
  zoomAccountId?: string; // Zoom Account 1, 2, 3 (standby), 4 (standby)
  zoomAccountSlot?: 'Zoom Account 1 (Live)' | 'Zoom Account 2 (Live)' | 'Zoom Account 3 (Standby)' | 'Zoom Account 4 (Standby)' | 'In-Person AIAC KL';
  zoomBreakoutRoom: string; // Breakout Room 1-5
  virtualRoomUrl: string;
  zoomRoomId?: string;       // Reference to Master Zoom Room Pool
  zoomMeetingId?: string;    // Optional per-hearing override Meeting ID
  zoomPasscode?: string;     // Optional per-hearing override Passcode
  isPublished?: boolean;     // Published state (editable before & after publish)
  claimantTeamId: string;
  respondentTeamId: string;
  sideDeterminationMethod?: 'Scheduled (General)' | 'Swapped from General Round (Rule 45)' | 'Opposite Previous Elim Round (Rule 45)' | 'Drawn by Lot (Rule 45)';
  tribunal: {
    presidingArbitratorId: string;
    coArbitrator1Id: string;
    coArbitrator2Id?: string; // May run with 2 if no spare available
    spareArbitrator1Id?: string; // Scheduled 4-5 per room at C2
    spareArbitrator2Id?: string;
  };
  sessionManagerId?: string; // Zoom Manager assigned to room
  status: 'Scheduled' | 'Draft (C3 Conflict Check)' | 'Final (C8/C9)' | 'Briefing in Progress' | 'Live Hearing' | 'Deliberation' | 'Scores Submitted' | 'Disparity Flagged (>=15 pts)' | 'Verified';
  scoresSubmittedBy: string[]; // Arbitrator IDs who have submitted
  scoreSheets?: ArbitratorScoreSheet[];
  disparityFlagged?: boolean; // Rule 38: Gap of 15+ points between arbitrators
  disparityGap?: number;
  hasRule38Disparity?: boolean;
  disparityDetails?: string;
  advancingTeamId?: string;
  winnerTeamId?: string;
  margin?: number;
}

export interface OralistRubricCriteria {
  organisationAndPrep: number;     // 12.5 - 25 (Appendix 1)
  knowledgeFactsLaw: number;       // 12.5 - 25 (Appendix 1: strictly enforcing Rule 21 ban on invented facts)
  presentationPersuasion: number;  // 12.5 - 25 (Appendix 1: convincing & persuasive)
  handlingQuestions: number;       // 12.5 - 25 (Appendix 1: direct, precise answers)
}

export interface OralistScoreRecord {
  oralistId: string;
  oralistName: string;
  teamId: string;
  side: 'Claimant' | 'Respondent';
  speakerOrder: 1 | 2;
  criteria: OralistRubricCriteria;
  totalScore: number; // 50 - 100 scale (Appendix 1)
  strengthsNotes?: string;
  areasToImproveNotes?: string;
}

export interface TribunalScoresheet {
  id: string;
  matchupId: string;
  arbitratorId: string;
  arbitratorName: string;
  arbitratorRole: 'Presiding Arbitrator' | 'Co-Arbitrator';
  claimantOralist1: OralistScoreRecord;
  claimantOralist2: OralistScoreRecord;
  respondentOralist1: OralistScoreRecord;
  respondentOralist2: OralistScoreRecord;
  claimantTotalTeamScore: number; // Sum of 2 oralists (100 - 200)
  respondentTotalTeamScore: number; // Sum of 2 oralists (100 - 200)
  generalObservations?: string;
  inventedFactsPenalty?: boolean; // Rule 21 strictly bans invented facts
  spiritOfPreMootNomination?: string; // Rule 51
  knockoutAdvancingTeamId?: string; // For Elimination rounds
  digitalSignature?: string;
  submittedAt: string;
  verified: boolean;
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

export interface AnnouncementItem {
  id: string;
  title: string;
  category: 'Procedural Order' | 'Schedule & Rooms' | 'Scoring Update' | 'Important Notice';
  date: string;
  author: string;
  content: string;
  isPinned?: boolean;
}

export interface OfficialDocument {
  id: string;
  title: string;
  code: string;
  category: 'Moot Problem' | 'Procedural Orders' | 'Rules & Guidelines' | 'Arbitration Rules';
  version: string;
  publishDate: string;
  summary: string;
  pagesCount: number;
}

export interface ScoringSettings {
  minScoreAllowed: number; // 50
  maxScoreAllowed: number; // 100
  timeLimitPerOralistMinutes: number; // ~14
  rebuttalTimeMinutes: number; // Discretion of tribunal (up to 2)
  totalSideMinutes: number; // 30 (extendable up to 45 by tribunal)
  arbitratorSpreadAlertThreshold: number; // 15 points (Rule 38)
}

export type TribunalSeatPosition =
  | 'presidingArbitratorId'
  | 'coArbitrator1Id'
  | 'coArbitrator2Id'
  | 'spareArbitrator1Id';

export type RecusalWorkflowStatus =
  | 'Recusal Requested'              // Judge submitted recusal -> waiting for Admin approval
  | 'Recusal Declined by Admin'      // Admin rejected recusal -> Judge remains seated
  | 'Recused - Awaiting Replacement' // Admin accepted recusal -> needs a replacement judge invited
  | 'Replacement Invited'            // Admin invited a new Judge -> waiting for new Judge to accept/decline
  | 'Replacement Accepted'           // New Judge accepted -> seated & confirmed
  | 'Replacement Declined'           // New Judge declined -> returned to Admin to invite another Judge
  | 'Reinstatement Requested'        // Original Judge changed mind & wants to sit -> waiting for Admin decision
  | 'Reinstated'                     // Admin approved reinstatement -> Original Judge restored to seat
  | 'Reinstatement Declined';        // Admin declined reinstatement -> recusal/replacement stands

export interface RecusalWorkflowHistoryEntry {
  timestamp: string;
  actor: string;
  action: string;
  note?: string;
}

export interface RecusalWorkflowRequest {
  id: string;
  matchupId: string;
  seatPosition: TribunalSeatPosition;
  seatLabel: string;
  originalArbitratorId: string;
  originalArbitratorName: string;
  reason: string;
  status: RecusalWorkflowStatus;
  createdAt: string;
  updatedAt: string;
  invitedArbitratorId?: string;
  invitedArbitratorName?: string;
  replacementResponseNote?: string;
  reinstatementNote?: string;
  reinstatementRequestedAt?: string;
  previousStatusBeforeReinstatement?: RecusalWorkflowStatus;
  adminDecisionNote?: string;
  adminDecidedBy?: string;
  history: RecusalWorkflowHistoryEntry[];
}

export interface SiteHeaderConfig {
  competitionName: string;
  editionTag: string;
  tagline: string;
  logoUrl: string;
  topBannerText: string;
  feeDisplay: string;
  timezoneDisplay: string;
  contactEmail: string;
  websiteUrl: string;
}

export interface ZoomRoomPoolItem {
  id: string;
  name: string;
  joinUrl: string;
  meetingId: string;
  passcode: string;
  hostEmail?: string;
  breakoutRoomsCount: number;
  notes?: string;
}

export interface CasePdfSlot {
  slot: 'problem' | 'po1' | 'po2';
  label: string;
  fileName: string;
  fileDataUrl?: string;
  uploadedAt?: string;
  fileSizeLabel?: string;
  description: string;
}

export interface RoleSopSection {
  id: string;
  heading: string;
  body: string;
}

export interface RoleSopDocument {
  roleKey: 'team' | 'arbitrator' | 'admin';
  title: string;
  subtitle: string;
  updatedAt: string;
  sections: RoleSopSection[];
  pdfFileName?: string;
  pdfDataUrl?: string;
}

export interface ConfigurableScoringCriterion {
  id: string;
  key: string;
  label: string;
  guidance: string;
  maxPoints: number;
  weight: number; // multiplier weight (1.0 default)
}

export interface ConfigurableScoreBand {
  id: string;
  min: number;
  max: number;
  label: string;
  description: string;
}

export interface ConfigurableScoringEngine {
  minScore: number;
  maxScore: number;
  disparityThreshold: number;
  timeLimitPerOralistMinutes: number;
  rebuttalTimeMinutes: number;
  totalSideMinutes: number;
  criteria: ConfigurableScoringCriterion[];
  bands: ConfigurableScoreBand[];
}

export type AdminSeatId = 'primary' | 'assistant-1' | 'assistant-2';

export type AdminPermissionKey =
  | 'scheduling'
  | 'registrations'
  | 'scoring'
  | 'documents'
  | 'caseAndSops'
  | 'zoomRooms'
  | 'recusals'
  | 'siteSettings';

export interface AdminAssistantProfile {
  id: AdminSeatId;
  name: string;
  email: string;
  roleTitle: string;
  isPrimary?: boolean;
  permissions: Record<AdminPermissionKey, boolean>;
}

export type TeamMemberAccessPolicy = 'all_members' | 'primary_only';
export type TeamAccessOverride = 'inherit' | 'all_members' | 'primary_only';

export interface CompetitionAccessSettings {
  globalTeamMemberAccess: TeamMemberAccessPolicy;
  certificateRequestsManualOverride: boolean;
}

export interface ZoomManagerProfile {
  id: string;
  name: string;
  email: string;
  username: string;
  assignedRooms?: string;
  status: 'Active' | 'Inactive';
}

export type AccountRole =
  | 'admin'
  | 'admin_assistant'
  | 'team_primary'
  | 'team_member'
  | 'arbitrator'
  | 'zoom_manager';

export interface AuthSessionUser {
  id: string;
  email: string;
  username: string;
  displayName: string;
  role: AccountRole;
  portalRole: Role;
  adminSeatId?: AdminSeatId;
  linkedTeamId?: string;
  linkedTeamName?: string;
  linkedMemberId?: string;
  linkedArbitratorId?: string;
  isDemo?: boolean;
}

export interface CertificateRequestMemberItem {
  memberId: string;
  memberName: string;
  memberEmail: string;
  memberRole: string;
  stageLabel: string;
  releaseStatus: 'Pending' | 'Released';
  serialNumber?: string;
  releasedAt?: string;
  releasedBy?: string;
  htmlContent?: string;
}

export interface CertificateRequest {
  id: string;
  teamId: string;
  teamCode: string;
  universityName: string;
  country: string;
  requestedByName: string;
  requestedByEmail: string;
  requestedAt: string;
  status: 'Pending' | 'Partially Released' | 'Fully Released';
  items: CertificateRequestMemberItem[];
}



