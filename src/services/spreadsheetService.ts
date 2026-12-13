import * as XLSX from 'xlsx';
import { Team, Arbitrator, HearingMatchup, ZoomRoomPoolItem, RoundName } from '../types';

export type SpreadsheetFormat = 'xlsx' | 'csv';

function triggerBlobDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function downloadSheetData(
  rows: Record<string, string | number>[],
  sheetName: string,
  baseFilename: string,
  format: SpreadsheetFormat
) {
  const ws = XLSX.utils.json_to_sheet(rows);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName.slice(0, 31));

  if (format === 'csv') {
    const csv = XLSX.utils.sheet_to_csv(ws);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    triggerBlobDownload(blob, `${baseFilename}.csv`);
  } else {
    const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([out], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    triggerBlobDownload(blob, `${baseFilename}.xlsx`);
  }
}

/**
 * 1. Export ALL Registered University Teams with full 2027 Form & Member Details
 */
export function exportTeamsWorkbook(teams: Team[], format: SpreadsheetFormat = 'xlsx') {
  const rows = teams.map((t) => ({
    'University / Law School': t.institution,
    'Division Tag': t.divisionTag || t.visDivisionTag || 'Standard',
    'Street Address': t.streetAddress || '',
    City: t.city || '',
    Country: t.country || '',
    'Legal System': t.legalSystem || '',
    'Authorised Contact Prefix': t.contactPersonPrefix || '',
    'Authorised Contact Name': t.contactPersonName || '',
    'Authorised Contact WhatsApp': t.contactPersonWhatsapp || t.contactPersonPhone || '',
    'Authorised Contact Email': t.contactPersonEmail || '',
    'Authorised Programme': t.contactPersonProgramme || '',
    'Authorised Year': t.contactPersonYearOfStudy || '',
    'Additional Contact Name': t.additionalContact?.name || '',
    'Additional Contact Email': t.additionalContact?.email || t.secondaryContactEmail || '',
    'Additional Contact WhatsApp': t.additionalContact?.whatsapp || '',
    'Coach Name': t.coachName || '',
    'Team Members Count': t.oralists?.length || 0,
    'Team Members Roster': (t.oralists || [])
      .map((o) => `${o.name} (${o.assignedSide})`)
      .join('; '),
    'Registration Status': t.status,
    'Payment Status': t.paymentStatus || '',
  }));

  downloadSheetData(rows, 'Registered Teams', 'APVPM_2027_Registered_Teams', format);
}

/**
 * 2. Export ALL Arbitrators with Qualifications, Conflicts & Availability
 */
export function exportArbitratorsWorkbook(
  arbitrators: Arbitrator[],
  format: SpreadsheetFormat = 'xlsx'
) {
  const rows = arbitrators.map((a) => ({
    Prefix: a.prefix || '',
    'Full Name': a.name,
    Gender: a.gender || '',
    Email: a.email,
    'Mobile Number': a.mobileNumber || '',
    'WhatsApp Number': a.whatsappNumber || '',
    Country: a.jurisdiction || '',
    Nationality: a.nationality || '',
    'Primary Occupation': a.primaryOccupation || a.title || '',
    'Firm / Chambers / Institution': a.institution || '',
    'Legal Background': a.legalBackground || '',
    'Practicing Lawyer': a.isPracticingLawyer ? 'Yes' : 'No',
    'Cases Arbitrated': a.casesArbitrated || '',
    'Cases as Counsel': a.casesAsCounsel || '',
    'Conflicted Universities': (a.conflictUniversities || []).join('; '),
    'General Rounds Availability': a.generalAvailability
      ? Object.entries(a.generalAvailability)
          .map(([d, slots]) => `${d}: ${slots.join(', ')}`)
          .join(' | ')
      : (a.availability || []).join(', '),
    'Elimination In-Person KL': a.canSitInPersonKL ? 'Yes' : 'No',
    Status: a.status || 'Confirmed',
  }));

  downloadSheetData(rows, 'Arbitrators', 'APVPM_2027_Arbitrators', format);
}

/**
 * 3. Export Current / Proposed Schedule for editing in Microsoft Excel or Google Sheets
 */
export function exportScheduleWorkbook(
  matchups: HearingMatchup[],
  teams: Team[],
  arbitrators: Arbitrator[],
  zoomRooms: ZoomRoomPoolItem[],
  format: SpreadsheetFormat = 'xlsx'
) {
  const getTeamName = (id?: string) => teams.find((t) => t.id === id)?.institution || '';
  const getArbName = (id?: string) => arbitrators.find((a) => a.id === id)?.name || '';
  const getZoomName = (m: HearingMatchup) =>
    zoomRooms.find((r) => r.id === m.zoomRoomId)?.name || m.zoomAccountId || '';

  const rows = matchups.map((m) => ({
    'Hearing ID': m.id,
    Round: m.round,
    'Date & Time': m.scheduledTime,
    'Venue / Room': m.chamberName,
    'Claimant University': getTeamName(m.claimantTeamId),
    'Respondent University': getTeamName(m.respondentTeamId),
    'Presiding Arbitrator': getArbName(m.tribunal.presidingArbitratorId),
    'Co-Arbitrator 1': getArbName(m.tribunal.coArbitrator1Id),
    'Co-Arbitrator 2': getArbName(m.tribunal.coArbitrator2Id),
    'Zoom Room': getZoomName(m),
    'Direct Zoom URL': m.virtualRoomUrl || '',
    'Zoom Meeting ID': m.zoomMeetingId || '',
    'Zoom Passcode': m.zoomPasscode || '',
    'Breakout Room': m.zoomBreakoutRoom || '',
    Status: m.status,
    Published: m.isPublished === false ? 'Draft' : 'Published',
  }));

  downloadSheetData(rows, 'Hearing Schedule', 'APVPM_2027_Schedule', format);
}

/**
 * 4. Export Blank Manual Schedule Template (for Admins who bypass the auto-scheduler completely)
 */
export function exportBlankManualScheduleTemplate(
  teams: Team[],
  arbitrators: Arbitrator[],
  zoomRooms: ZoomRoomPoolItem[],
  format: SpreadsheetFormat = 'xlsx'
) {
  const sampleRow = {
    'Hearing ID': 'match-manual-1',
    Round: 'Round 1',
    'Date & Time': '30 Jan 2027, 09:00 - 11:00 UTC+8',
    'Venue / Room': 'Hearing Room 1',
    'Claimant University': teams[0]?.institution || 'University A',
    'Respondent University': teams[1]?.institution || 'University B',
    'Presiding Arbitrator': arbitrators[0]?.name || 'Arbitrator 1',
    'Co-Arbitrator 1': arbitrators[1]?.name || 'Arbitrator 2',
    'Co-Arbitrator 2': arbitrators[2]?.name || 'Arbitrator 3',
    'Zoom Room': zoomRooms[0]?.name || 'Zoom Room 1 (Main Online Hearings)',
    'Direct Zoom URL': zoomRooms[0]?.joinUrl || 'https://zoom.us/j/55500002001',
    'Zoom Meeting ID': zoomRooms[0]?.meetingId || '555 0000 2001',
    'Zoom Passcode': zoomRooms[0]?.passcode || 'APVPM2027A',
    'Breakout Room': 'Breakout Room 1',
    Status: 'Scheduled',
    Published: 'Published',
  };

  downloadSheetData(
    [sampleRow],
    'Manual Schedule Template',
    'APVPM_2027_Manual_Schedule_Template',
    format
  );
}

export interface ParsedScheduleResult {
  matchups: HearingMatchup[];
  warnings: string[];
  rowCount: number;
}

const VALID_ROUNDS: RoundName[] = [
  'Round 1',
  'Round 2',
  'Round 3',
  'Round 4',
  'Round of 32',
  'Round of 16',
  'Quarter-Final',
  'Semi-Final',
  'Grand Final',
];

function matchRowsToHearings(
  rawRows: Record<string, unknown>[],
  teams: Team[],
  arbitrators: Arbitrator[],
  zoomRooms: ZoomRoomPoolItem[]
): ParsedScheduleResult {
  const warnings: string[] = [];
  const matchups: HearingMatchup[] = [];

  const getCol = (row: Record<string, unknown>, candidates: string[]): string => {
    const keys = Object.keys(row);
    for (const c of candidates) {
      const found = keys.find((k) => k.trim().toLowerCase() === c.toLowerCase());
      if (found && row[found] !== undefined && row[found] !== null) {
        return String(row[found]).trim();
      }
    }
    return '';
  };

  const resolveTeamId = (nameOrCode: string, rowIdx: number, side: string): string => {
    if (!nameOrCode) {
      warnings.push(`Row ${rowIdx + 2}: Missing ${side} university.`);
      return teams[0]?.id || '';
    }
    const q = nameOrCode.toLowerCase();
    const match = teams.find(
      (t) =>
        t.institution.toLowerCase() === q ||
        t.teamCode.toLowerCase() === q ||
        t.id.toLowerCase() === q ||
        t.institution.toLowerCase().includes(q) ||
        q.includes(t.institution.toLowerCase())
    );
    if (!match) {
      warnings.push(`Row ${rowIdx + 2}: Could not match ${side} "${nameOrCode}" to a registered university.`);
      return teams[0]?.id || '';
    }
    return match.id;
  };

  const resolveArbId = (name: string): string => {
    if (!name) return '';
    const q = name.toLowerCase();
    const match = arbitrators.find(
      (a) =>
        a.name.toLowerCase() === q ||
        a.id.toLowerCase() === q ||
        a.name.toLowerCase().includes(q) ||
        q.includes(a.name.toLowerCase())
    );
    return match?.id || '';
  };

  rawRows.forEach((row, idx) => {
    const claimantRaw = getCol(row, ['Claimant University', 'Claimant', 'Claimant Team']);
    const respondentRaw = getCol(row, ['Respondent University', 'Respondent', 'Respondent Team']);
    const venueRaw = getCol(row, ['Venue / Room', 'Venue', 'Chamber', 'Room']);
    const timeRaw = getCol(row, ['Date & Time', 'Time', 'Scheduled Time', 'Schedule']);

    if (!claimantRaw && !respondentRaw && !venueRaw) return;

    const roundRaw = getCol(row, ['Round']) || 'Round 1';
    const round: RoundName =
      VALID_ROUNDS.find((r) => r.toLowerCase() === roundRaw.toLowerCase()) || 'Round 1';

    const hearingId = getCol(row, ['Hearing ID', 'Match ID', 'ID']) || `match-imp-${Date.now()}-${idx}`;
    const zoomRoomRaw = getCol(row, ['Zoom Room', 'Zoom Account']);
    const matchedZoomRoom = zoomRooms.find(
      (r) =>
        r.name.toLowerCase() === zoomRoomRaw.toLowerCase() ||
        r.id.toLowerCase() === zoomRoomRaw.toLowerCase() ||
        (zoomRoomRaw && r.name.toLowerCase().includes(zoomRoomRaw.toLowerCase()))
    );

    const directUrl = getCol(row, ['Direct Zoom URL', 'Zoom URL', 'Zoom Link']);
    const meetingId = getCol(row, ['Zoom Meeting ID', 'Meeting ID']);
    const passcode = getCol(row, ['Zoom Passcode', 'Passcode']);
    const breakout = getCol(row, ['Breakout Room', 'Breakout']) || 'Breakout Room 1';
    const statusRaw = getCol(row, ['Status']);
    const pubRaw = getCol(row, ['Published']).toLowerCase();

    const presidingId = resolveArbId(getCol(row, ['Presiding Arbitrator', 'Presiding Chair', 'Arbitrator 1']));
    const co1Id = resolveArbId(getCol(row, ['Co-Arbitrator 1', 'Arbitrator 2']));
    const co2Id = resolveArbId(getCol(row, ['Co-Arbitrator 2', 'Arbitrator 3']));

    const validStatuses: HearingMatchup['status'][] = [
      'Scheduled',
      'Draft (C3 Conflict Check)',
      'Final (C8/C9)',
      'Briefing in Progress',
      'Live Hearing',
      'Deliberation',
      'Scores Submitted',
      'Disparity Flagged (>=15 pts)',
      'Verified',
    ];
    const resolvedStatus =
      validStatuses.find((s) => s.toLowerCase() === statusRaw.toLowerCase()) || 'Scheduled';

    matchups.push({
      id: hearingId,
      round,
      chamberName: venueRaw || `Hearing Room ${idx + 1}`,
      scheduledTime: timeRaw || '30 Jan 2027, 09:00 - 11:00 UTC+8',
      zoomRoomId: matchedZoomRoom?.id || zoomRooms[0]?.id,
      zoomAccountId: matchedZoomRoom?.name || zoomRoomRaw || 'Zoom Room 1',
      zoomBreakoutRoom: breakout,
      virtualRoomUrl: directUrl || matchedZoomRoom?.joinUrl || '',
      zoomMeetingId: meetingId || undefined,
      zoomPasscode: passcode || undefined,
      isPublished: pubRaw === 'draft' || pubRaw === 'no' || pubRaw === 'false' ? false : true,
      claimantTeamId: resolveTeamId(claimantRaw, idx, 'Claimant'),
      respondentTeamId: resolveTeamId(respondentRaw, idx, 'Respondent'),
      tribunal: {
        presidingArbitratorId: presidingId || arbitrators[0]?.id || '',
        coArbitrator1Id: co1Id || arbitrators[1]?.id || '',
        coArbitrator2Id: co2Id || undefined,
      },
      status: resolvedStatus,
      scoresSubmittedBy: [],
    });
  });

  return {
    matchups,
    warnings,
    rowCount: matchups.length,
  };
}

/**
 * 5. Parse uploaded Excel (.xlsx / .xls) or CSV (.csv) schedule file
 */
export async function parseScheduleFile(
  file: File,
  teams: Team[],
  arbitrators: Arbitrator[],
  zoomRooms: ZoomRoomPoolItem[]
): Promise<ParsedScheduleResult> {
  const buffer = await file.arrayBuffer();
  const wb = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = wb.SheetNames[0];
  if (!firstSheetName) {
    return { matchups: [], warnings: ['Spreadsheet has no worksheets.'], rowCount: 0 };
  }
  const ws = wb.Sheets[firstSheetName];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' });
  return matchRowsToHearings(rawRows, teams, arbitrators, zoomRooms);
}

/**
 * 6. Direct Google Sheets Import: converts any Google Sheets link to its CSV export endpoint and parses it
 */
export async function fetchAndParseGoogleSheetUrl(
  sheetUrl: string,
  teams: Team[],
  arbitrators: Arbitrator[],
  zoomRooms: ZoomRoomPoolItem[]
): Promise<ParsedScheduleResult> {
  const trimmed = sheetUrl.trim();
  const idMatch = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (!idMatch) {
    throw new Error(
      'Please paste a valid Google Sheets URL (e.g., https://docs.google.com/spreadsheets/d/.../edit).'
    );
  }
  const sheetId = idMatch[1];
  const gidMatch = trimmed.match(/gid=([0-9]+)/);
  const gidParam = gidMatch ? `&gid=${gidMatch[1]}` : '';
  const exportUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv${gidParam}`;

  const res = await fetch(exportUrl);
  if (!res.ok) {
    throw new Error(
      'Unable to fetch Google Sheet. Ensure the sheet sharing setting is "Anyone with the link can view" (or download as .xlsx/.csv and upload directly).'
    );
  }
  const csvText = await res.text();
  const wb = XLSX.read(csvText, { type: 'string' });
  const firstSheetName = wb.SheetNames[0];
  const ws = wb.Sheets[firstSheetName];
  const rawRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(ws, { defval: '' });
  return matchRowsToHearings(rawRows, teams, arbitrators, zoomRooms);
}
