import {
  SiteHeaderConfig,
  ZoomRoomPoolItem,
  CasePdfSlot,
  RoleSopDocument,
  AdminAssistantProfile,
  AdminPermissionKey,
  HearingMatchup,
  Team,
  CompetitionAccessSettings,
  ZoomManagerProfile,
  CertificateRequest,
} from '../types';

const STORAGE_KEYS = {
  SITE_HEADER: 'apac_vis_site_header_config_v1',
  ZOOM_POOL: 'apac_vis_zoom_room_pool_v1',
  CASE_PDFS: 'apac_vis_case_pdfs_v1',
  ROLE_SOPS: 'apac_vis_role_sops_v1',
  ADMIN_SEATS: 'apac_vis_admin_seats_v1',
  VENUES: 'apac_vis_configurable_venues_v1',
  ACCESS_SETTINGS: 'apac_vis_access_settings_v1',
  ZOOM_MANAGERS: 'apac_vis_zoom_managers_v1',
  CERT_REQUESTS: 'apac_vis_certificate_requests_v1',
};

export const DEFAULT_SITE_HEADER_CONFIG: SiteHeaderConfig = {
  competitionName: 'AIAC APAC Vis Pre-Moot',
  editionTag: '2027',
  tagline: 'Asian International Arbitration Centre • Asia Pacific Vis Pre-Moot',
  logoUrl: '/apac-vis-premoot-logo.svg',
  topBannerText:
    'Online General Rounds (30–31 Jan & 6–7 Feb 2027) · In-Person Elimination Rounds at AIAC Kuala Lumpur (1–5 March 2027)',
  feeDisplay: 'Fee: US$100 / HK$780',
  timezoneDisplay: 'GMT+8 (HKT / MYT)',
  contactEmail: 'secretariat@example.com',
  websiteUrl: 'www.apacvispremoot.com',
};

export const INITIAL_ZOOM_ROOM_POOL: ZoomRoomPoolItem[] = [
  {
    id: 'zoom-pool-1',
    name: 'Zoom Room 1 (Main Online Hearings)',
    joinUrl: 'https://zoom.us/j/55500002001',
    meetingId: '555 0000 2001',
    passcode: 'APVPM2027A',
    hostEmail: 'zoom1@apacvispremoot.com',
    breakoutRoomsCount: 5,
    notes: 'Primary online hearing account for Chambers 1–5.',
  },
  {
    id: 'zoom-pool-2',
    name: 'Zoom Room 2 (Parallel Online Hearings)',
    joinUrl: 'https://zoom.us/j/55500002002',
    meetingId: '555 0000 2002',
    passcode: 'APVPM2027B',
    hostEmail: 'zoom2@apacvispremoot.com',
    breakoutRoomsCount: 5,
    notes: 'Parallel online hearing account for Chambers 6–10.',
  },
  {
    id: 'zoom-pool-3',
    name: 'Zoom Room 3 (Standby / Overflow)',
    joinUrl: 'https://zoom.us/j/55500002003',
    meetingId: '555 0000 2003',
    passcode: 'APVPM2027C',
    hostEmail: 'zoom3@apacvispremoot.com',
    breakoutRoomsCount: 4,
    notes: 'Standby room if any hearing runs over schedule.',
  },
];

export const INITIAL_VENUES: string[] = [
  'Hearing Room 1',
  'Hearing Room 2',
  'Hearing Room 3',
  'Hearing Room 4',
  'AIAC Kuala Lumpur — Chamber A',
  'AIAC Kuala Lumpur — Chamber B',
  'AIAC Kuala Lumpur — Grand Auditorium',
];

export const INITIAL_CASE_PDF_SLOTS: CasePdfSlot[] = [
  {
    slot: 'problem',
    label: 'Moot Problem',
    fileName: '',
    description: 'Official Willem C. Vis International Commercial Arbitration Moot Problem (PDF).',
  },
  {
    slot: 'po1',
    label: 'Procedural Order No. 1 (PO1)',
    fileName: '',
    description: 'Procedural Order No. 1 issued for the current competition edition (PDF).',
  },
  {
    slot: 'po2',
    label: 'Procedural Order No. 2 (PO2)',
    fileName: '',
    description: 'Procedural Order No. 2 clarifications and procedural directives (PDF).',
  },
];

export const INITIAL_ROLE_SOPS: RoleSopDocument[] = [
  {
    roleKey: 'team',
    title: 'University Team Guide',
    subtitle: 'Hearing etiquette, Zoom check-in, speaking order, and competition rules for University Teams.',
    updatedAt: '2027-01-10',
    sections: [
      {
        id: 'team-sop-1',
        heading: '1. Online Hearing Check-In & Zoom Protocol',
        body: 'University Teams must join their assigned Zoom session at least 15 minutes prior to the scheduled hearing start time. Ensure cameras are enabled during oral submissions, microphones remain muted when not speaking, and display names indicate your university and counsel side.',
      },
      {
        id: 'team-sop-2',
        heading: '2. Oral Argument Structure & Time Discipline',
        body: 'Each side is allocated 30 minutes across two oralists (typically 14 minutes per speaker plus up to 2 minutes reserved for rebuttal or sur-rebuttal). Counsel should clearly announce their speaking order and rebuttal reservation before beginning.',
      },
      {
        id: 'team-sop-3',
        heading: '3. Responding to Arbitrators',
        body: 'Pause immediately when an Arbitrator asks a question. Answer directly and concisely before returning to your submission roadmap. Never invent facts outside the Moot Problem, PO1, and PO2.',
      },
    ],
  },
  {
    roleKey: 'arbitrator',
    title: 'Arbitrator Guide',
    subtitle: 'Tribunal conduct, scoring calibration, recusal workflow, and deliberation procedures.',
    updatedAt: '2027-01-10',
    sections: [
      {
        id: 'arb-sop-1',
        heading: '1. Conflict Disclosure & Recusal Workflow',
        body: 'Review your assigned hearings promptly. If you have an institutional affiliation or scheduling conflict, click Recuse on the hearing card to notify the Organising Committee. If your availability changes later, you may submit a Reinstatement request for Admin review.',
      },
      {
        id: 'arb-sop-2',
        heading: '2. Hearing Management & Questioning',
        body: 'The Presiding Arbitrator invites appearances, confirms speaking order and rebuttal reservations, and guides questioning so both sides receive balanced engagement across the 60-minute oral session.',
      },
      {
        id: 'arb-sop-3',
        heading: '3. Scoring & Constructive Feedback',
        body: 'Complete and submit your individual scoresheet before providing 10–15 minutes of constructive oral feedback to both University Teams. Do not disclose numeric scores during oral feedback.',
      },
    ],
  },
  {
    roleKey: 'admin',
    title: 'Admin Standard Operating Procedure (SOP)',
    subtitle: 'Internal Organising Committee protocols for scheduling, conflict checks, scoring verification, and Zoom operations.',
    updatedAt: '2027-01-10',
    sections: [
      {
        id: 'admin-sop-1',
        heading: '1. Conflict of Interest Verification',
        body: 'Ensure no Arbitrator is seated on a hearing involving a university with which they have a declared affiliation or prior coaching conflict.',
      },
      {
        id: 'admin-sop-2',
        heading: '2. Schedule Publishing & Spreadsheet Round-Trip',
        body: 'Schedules may be generated automatically, adjusted manually before or after publishing, or uploaded directly via Excel (.xlsx) or Google Sheets. Always verify Zoom Room assignments prior to hearing start.',
      },
      {
        id: 'admin-sop-3',
        heading: '3. Scoresheet Disparity Review',
        body: 'Monitor submitted scoresheets for panel disparities exceeding the configured threshold. Coordinate with the tribunal before marking hearings as Verified.',
      },
    ],
  },
];

export const ADMIN_PERMISSION_LABELS: Record<
  AdminPermissionKey,
  { label: string; description: string }
> = {
  scheduling: {
    label: 'Scheduling & Excel/Sheets Sync',
    description: 'Auto-schedule, edit venues/hearings, publish schedules, and import/export Excel or Google Sheets.',
  },
  registrations: {
    label: 'Registrations & Payments',
    description: 'Review university and arbitrator registrations, approve teams, and reconcile fees.',
  },
  scoring: {
    label: 'Scoring Engine & Standings',
    description: 'Configure scoring criteria, scale, score bands, disparity threshold, and verify scoresheets.',
  },
  documents: {
    label: 'Document Suite Engine',
    description: 'Configure letterhead, signatories, Confirmation Letters, Invoices, Receipts, and Visa Letters.',
  },
  caseAndSops: {
    label: 'Case PDFs & Role SOPs',
    description: 'Upload Moot Problem, PO1 & PO2 PDFs and edit/upload Team, Arbitrator, and Admin SOPs.',
  },
  zoomRooms: {
    label: 'Zoom Rooms & Session Links',
    description: 'Manage the Master Zoom Room Pool and per-hearing Zoom URL/passcode assignments.',
  },
  recusals: {
    label: 'Recusals & Master Overrides',
    description: 'Approve/decline arbitrator recusals, invite replacements, and process reinstatements.',
  },
  siteSettings: {
    label: 'Site Header & Branding',
    description: 'Edit website header title, logo, dates, fee notice, and global site details.',
  },
};

export const INITIAL_ADMIN_SEATS: AdminAssistantProfile[] = [
  {
    id: 'primary',
    name: 'Primary Administrator',
    email: 'admin@apacvispremoot.com',
    roleTitle: 'Organising Committee — Primary Admin',
    isPrimary: true,
    permissions: {
      scheduling: true,
      registrations: true,
      scoring: true,
      documents: true,
      caseAndSops: true,
      zoomRooms: true,
      recusals: true,
      siteSettings: true,
    },
  },
  {
    id: 'assistant-1',
    name: 'Admin Assistant 1',
    email: 'assistant1@apacvispremoot.com',
    roleTitle: 'Operations & Scheduling Assistant',
    isPrimary: false,
    permissions: {
      scheduling: true,
      registrations: true,
      scoring: false,
      documents: true,
      caseAndSops: false,
      zoomRooms: true,
      recusals: true,
      siteSettings: false,
    },
  },
  {
    id: 'assistant-2',
    name: 'Admin Assistant 2',
    email: 'assistant2@apacvispremoot.com',
    roleTitle: 'Registry & Communications Assistant',
    isPrimary: false,
    permissions: {
      scheduling: false,
      registrations: true,
      scoring: false,
      documents: true,
      caseAndSops: true,
      zoomRooms: true,
      recusals: false,
      siteSettings: false,
    },
  },
];

function safeLoad<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeSave<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota failures
  }
}

export const loadSiteHeaderConfig = (): SiteHeaderConfig => ({
  ...DEFAULT_SITE_HEADER_CONFIG,
  ...safeLoad<Partial<SiteHeaderConfig>>(STORAGE_KEYS.SITE_HEADER, {}),
});

export const saveSiteHeaderConfig = (cfg: SiteHeaderConfig) =>
  safeSave(STORAGE_KEYS.SITE_HEADER, cfg);

export const loadZoomRoomPool = (): ZoomRoomPoolItem[] =>
  safeLoad<ZoomRoomPoolItem[]>(STORAGE_KEYS.ZOOM_POOL, INITIAL_ZOOM_ROOM_POOL);

export const saveZoomRoomPool = (pool: ZoomRoomPoolItem[]) =>
  safeSave(STORAGE_KEYS.ZOOM_POOL, pool);

export const loadCasePdfSlots = (): CasePdfSlot[] =>
  safeLoad<CasePdfSlot[]>(STORAGE_KEYS.CASE_PDFS, INITIAL_CASE_PDF_SLOTS);

export const saveCasePdfSlots = (slots: CasePdfSlot[]) =>
  safeSave(STORAGE_KEYS.CASE_PDFS, slots);

export const loadRoleSops = (): RoleSopDocument[] =>
  safeLoad<RoleSopDocument[]>(STORAGE_KEYS.ROLE_SOPS, INITIAL_ROLE_SOPS);

export const saveRoleSops = (sops: RoleSopDocument[]) =>
  safeSave(STORAGE_KEYS.ROLE_SOPS, sops);

export const loadAdminSeats = (): AdminAssistantProfile[] =>
  safeLoad<AdminAssistantProfile[]>(STORAGE_KEYS.ADMIN_SEATS, INITIAL_ADMIN_SEATS);

export const saveAdminSeats = (seats: AdminAssistantProfile[]) =>
  safeSave(STORAGE_KEYS.ADMIN_SEATS, seats);

export const DEFAULT_ACCESS_SETTINGS: CompetitionAccessSettings = {
  globalTeamMemberAccess: 'all_members',
  certificateRequestsManualOverride: false,
};

export const INITIAL_ZOOM_MANAGERS: ZoomManagerProfile[] = [
  {
    id: 'zm-1',
    name: 'Zoom Example One',
    email: 'zoom.one@example.com',
    username: 'zoom.one',
    assignedRooms: 'Zoom Room 1 (Chambers 1–5)',
    status: 'Active',
  },
  {
    id: 'zm-2',
    name: 'Zoom Example Two',
    email: 'zoom.two@example.com',
    username: 'zoom.two',
    assignedRooms: 'Zoom Room 2 (Chambers 6–10)',
    status: 'Active',
  },
  {
    id: 'zm-3',
    name: 'Zoom Example Three',
    email: 'zoom.three@example.com',
    username: 'zoom.three',
    assignedRooms: 'Zoom Room 3 (Standby / Overflow)',
    status: 'Active',
  },
];

export const loadConfigurableVenues = (): string[] =>
  safeLoad<string[]>(STORAGE_KEYS.VENUES, INITIAL_VENUES);

export const saveConfigurableVenues = (venues: string[]) =>
  safeSave(STORAGE_KEYS.VENUES, venues);

export const loadAccessSettings = (): CompetitionAccessSettings => ({
  ...DEFAULT_ACCESS_SETTINGS,
  ...safeLoad<Partial<CompetitionAccessSettings>>(STORAGE_KEYS.ACCESS_SETTINGS, {}),
});

export const saveAccessSettings = (settings: CompetitionAccessSettings) =>
  safeSave(STORAGE_KEYS.ACCESS_SETTINGS, settings);

export const loadZoomManagers = (): ZoomManagerProfile[] =>
  safeLoad<ZoomManagerProfile[]>(STORAGE_KEYS.ZOOM_MANAGERS, INITIAL_ZOOM_MANAGERS);

export const saveZoomManagers = (managers: ZoomManagerProfile[]) =>
  safeSave(STORAGE_KEYS.ZOOM_MANAGERS, managers);

export const loadCertificateRequests = (): CertificateRequest[] =>
  safeLoad<CertificateRequest[]>(STORAGE_KEYS.CERT_REQUESTS, []);

export const saveCertificateRequests = (reqs: CertificateRequest[]) =>
  safeSave(STORAGE_KEYS.CERT_REQUESTS, reqs);

/**
 * Resolves the effective Zoom join details for a hearing using the Hybrid model:
 * Per-hearing direct URL/Passcode overrides the assigned Master Zoom Room Pool entry.
 */
export function resolveHearingZoomInfo(
  matchup: HearingMatchup,
  zoomRooms: ZoomRoomPoolItem[]
): {
  roomName: string;
  joinUrl: string;
  meetingId: string;
  passcode: string;
  breakoutRoom: string;
  isOverride: boolean;
} {
  const poolRoom =
    zoomRooms.find((r) => r.id === matchup.zoomRoomId) ||
    zoomRooms.find((r) => matchup.zoomAccountId && r.name.toLowerCase().includes(matchup.zoomAccountId.toLowerCase())) ||
    zoomRooms[0];

  const customUrl = matchup.virtualRoomUrl?.trim();
  const isCustomOverride = Boolean(
    customUrl &&
      poolRoom &&
      customUrl !== poolRoom.joinUrl &&
      !customUrl.includes('zoom.us/j/984')
  );

  return {
    roomName: poolRoom?.name || matchup.zoomAccountId || 'Zoom Session',
    joinUrl: customUrl || poolRoom?.joinUrl || '',
    meetingId: matchup.zoomMeetingId?.trim() || poolRoom?.meetingId || '',
    passcode: matchup.zoomPasscode?.trim() || poolRoom?.passcode || '',
    breakoutRoom: matchup.zoomBreakoutRoom || '',
    isOverride: isCustomOverride || Boolean(matchup.zoomPasscode || matchup.zoomMeetingId),
  };
}

/**
 * Formats a hearing pairing cleanly with Claimant ALWAYS on the left and Respondent ALWAYS on the right,
 * with NO team codes and NO country codes/flags.
 *
 * Examples for a team's own schedule:
 *  - Arguing as Claimant:   left = "Argue as Claimant",           right = "De La Salle University College of Law"
 *  - Arguing as Respondent: left = "University of Tokyo as Claimant", right = "Argue as Respondent"
 */
export function formatCleanHearingPairing(
  matchup: HearingMatchup,
  teams: Team[],
  viewerTeamId?: string
): {
  leftLabel: string;
  rightLabel: string;
  claimantName: string;
  respondentName: string;
  viewerSide?: 'Claimant' | 'Respondent';
} {
  const claimant = teams.find((t) => t.id === matchup.claimantTeamId);
  const respondent = teams.find((t) => t.id === matchup.respondentTeamId);
  const claimantName = claimant?.institution || 'Claimant University';
  const respondentName = respondent?.institution || 'Respondent University';

  if (viewerTeamId) {
    if (matchup.claimantTeamId === viewerTeamId) {
      return {
        leftLabel: 'Argue as Claimant',
        rightLabel: respondentName,
        claimantName,
        respondentName,
        viewerSide: 'Claimant',
      };
    }
    if (matchup.respondentTeamId === viewerTeamId) {
      return {
        leftLabel: `${claimantName} as Claimant`,
        rightLabel: 'Argue as Respondent',
        claimantName,
        respondentName,
        viewerSide: 'Respondent',
      };
    }
  }

  return {
    leftLabel: claimantName,
    rightLabel: respondentName,
    claimantName,
    respondentName,
  };
}
