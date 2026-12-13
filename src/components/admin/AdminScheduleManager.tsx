import React, { useRef, useState } from 'react';
import {
  Team,
  Arbitrator,
  HearingMatchup,
  ZoomRoomPoolItem,
  RoundName,
} from '../../types';
import {
  exportTeamsWorkbook,
  exportArbitratorsWorkbook,
  exportScheduleWorkbook,
  exportBlankManualScheduleTemplate,
  parseScheduleFile,
  fetchAndParseGoogleSheetUrl,
  ParsedScheduleResult,
  SpreadsheetFormat,
} from '../../services/spreadsheetService';
import { resolveHearingZoomInfo } from '../../services/platformConfig';
import {
  Download,
  Upload,
  FileSpreadsheet,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  Calendar,
  MapPin,
  Sparkles,
  Link2,
  Eye,
  EyeOff,
  AlertTriangle,
  Video,
  CheckCircle2,
} from 'lucide-react';

interface AdminScheduleManagerProps {
  teams: Team[];
  arbitrators: Arbitrator[];
  matchups: HearingMatchup[];
  setMatchups: React.Dispatch<React.SetStateAction<HearingMatchup[]>>;
  zoomRooms: ZoomRoomPoolItem[];
  venues: string[];
  setVenues: React.Dispatch<React.SetStateAction<string[]>>;
  onAutoScheduleRound: (round: RoundName) => void;
  canEdit: boolean;
}

const ROUNDS: RoundName[] = [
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

const HEARING_STATUSES: HearingMatchup['status'][] = [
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

export const AdminScheduleManager: React.FC<AdminScheduleManagerProps> = ({
  teams,
  arbitrators,
  matchups,
  setMatchups,
  zoomRooms,
  venues,
  setVenues,
  onAutoScheduleRound,
  canEdit,
}) => {
  const [selectedRoundFilter, setSelectedRoundFilter] = useState<string>('All');
  const [autoRound, setAutoRound] = useState<RoundName>('Round 2');
  const [exportFormat, setExportFormat] = useState<SpreadsheetFormat>('xlsx');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<HearingMatchup | null>(null);

  // Venue editor state
  const [newVenueName, setNewVenueName] = useState('');
  const [showVenuePanel, setShowVenuePanel] = useState(false);

  // Spreadsheet / Google Sheets import state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [googleSheetUrl, setGoogleSheetUrl] = useState('');
  const [isImportingSheet, setIsImportingSheet] = useState(false);
  const [importPreview, setImportPreview] = useState<ParsedScheduleResult | null>(null);
  const [importMode, setImportMode] = useState<'replace' | 'append'>('replace');
  const [feedbackBanner, setFeedbackBanner] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const showBanner = (type: 'success' | 'error', message: string) => {
    setFeedbackBanner({ type, message });
    setTimeout(() => setFeedbackBanner(null), 6000);
  };

  const getTeamName = (id: string) =>
    teams.find((t) => t.id === id)?.institution || 'Unassigned University';
  const getArbName = (id?: string) =>
    id ? arbitrators.find((a) => a.id === id)?.name || 'Unassigned' : '—';

  const checkConflictWarning = (m: HearingMatchup): string | null => {
    const claimant = teams.find((t) => t.id === m.claimantTeamId);
    const respondent = teams.find((t) => t.id === m.respondentTeamId);
    if (!claimant || !respondent) return null;
    if (m.claimantTeamId === m.respondentTeamId) {
      return 'Claimant and Respondent cannot be the same university.';
    }
    const arbIds = [
      m.tribunal.presidingArbitratorId,
      m.tribunal.coArbitrator1Id,
      m.tribunal.coArbitrator2Id,
    ].filter(Boolean) as string[];

    for (const id of arbIds) {
      const arb = arbitrators.find((a) => a.id === id);
      if (!arb) continue;
      const conflicts = (arb.conflictUniversities || []).map((c) => c.toLowerCase());
      const hitsClaimant = conflicts.some(
        (c) =>
          claimant.institution.toLowerCase().includes(c) ||
          c.includes(claimant.institution.toLowerCase())
      );
      const hitsRespondent = conflicts.some(
        (c) =>
          respondent.institution.toLowerCase().includes(c) ||
          c.includes(respondent.institution.toLowerCase())
      );
      if (hitsClaimant || hitsRespondent) {
        return `Conflict Alert: ${arb.name} has a declared university affiliation with ${
          hitsClaimant ? claimant.institution : respondent.institution
        }.`;
      }
    }
    return null;
  };

  const handleAddManualHearing = () => {
    if (!canEdit) return;
    const defaultRoom = zoomRooms[0];
    const newHearing: HearingMatchup = {
      id: `match-manual-${Date.now()}`,
      round: selectedRoundFilter !== 'All' ? (selectedRoundFilter as RoundName) : 'Round 1',
      chamberName: venues[0] || 'Hearing Room 1',
      scheduledTime: '30 Jan 2027, 09:00 - 11:00 UTC+8',
      zoomRoomId: defaultRoom?.id,
      zoomAccountId: defaultRoom?.name || 'Zoom Room 1',
      zoomBreakoutRoom: 'Breakout Room 1',
      virtualRoomUrl: defaultRoom?.joinUrl || '',
      zoomMeetingId: defaultRoom?.meetingId || '',
      zoomPasscode: defaultRoom?.passcode || '',
      isPublished: false,
      claimantTeamId: teams[0]?.id || '',
      respondentTeamId: teams[1]?.id || teams[0]?.id || '',
      tribunal: {
        presidingArbitratorId: arbitrators[0]?.id || '',
        coArbitrator1Id: arbitrators[1]?.id || '',
        coArbitrator2Id: arbitrators[2]?.id || '',
      },
      status: 'Scheduled',
      scoresSubmittedBy: [],
    };
    setMatchups((prev) => [newHearing, ...prev]);
    setEditingId(newHearing.id);
    setEditDraft(newHearing);
    showBanner('success', 'New manual hearing created as Draft. Edit details and click Save.');
  };

  const startEditing = (m: HearingMatchup) => {
    if (!canEdit) return;
    setEditingId(m.id);
    setEditDraft(JSON.parse(JSON.stringify(m)));
  };

  const saveEditing = () => {
    if (!editDraft || !canEdit) return;
    setMatchups((prev) => prev.map((m) => (m.id === editDraft.id ? editDraft : m)));
    setEditingId(null);
    setEditDraft(null);
    showBanner('success', 'Hearing schedule updated immediately.');
  };

  const handleDeleteHearing = (id: string) => {
    if (!canEdit) return;
    setMatchups((prev) => prev.filter((m) => m.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setEditDraft(null);
    }
    showBanner('success', 'Hearing removed from schedule.');
  };

  const togglePublishHearing = (id: string) => {
    if (!canEdit) return;
    setMatchups((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isPublished: m.isPublished === false ? true : false } : m))
    );
  };

  const handlePublishAll = () => {
    if (!canEdit) return;
    setMatchups((prev) => prev.map((m) => ({ ...m, isPublished: true })));
    showBanner('success', 'All hearings are now published to Teams, Arbitrators, and Zoom Managers.');
  };

  const handleAddVenue = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newVenueName.trim();
    if (!cleaned || venues.includes(cleaned)) return;
    setVenues((prev) => [...prev, cleaned]);
    setNewVenueName('');
    showBanner('success', `Venue "${cleaned}" added.`);
  };

  const handleRemoveVenue = (name: string) => {
    if (!canEdit) return;
    setVenues((prev) => prev.filter((v) => v !== name));
  };

  const handleUploadSpreadsheet = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const result = await parseScheduleFile(file, teams, arbitrators, zoomRooms);
      setImportPreview(result);
    } catch (err) {
      showBanner(
        'error',
        err instanceof Error ? err.message : 'Unable to read spreadsheet file.'
      );
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleImportGoogleSheet = async () => {
    if (!googleSheetUrl.trim()) return;
    setIsImportingSheet(true);
    try {
      const result = await fetchAndParseGoogleSheetUrl(
        googleSheetUrl,
        teams,
        arbitrators,
        zoomRooms
      );
      setImportPreview(result);
    } catch (err) {
      showBanner(
        'error',
        err instanceof Error ? err.message : 'Could not fetch Google Sheet.'
      );
    } finally {
      setIsImportingSheet(false);
    }
  };

  const commitImportPreview = () => {
    if (!importPreview || !canEdit) return;
    if (importMode === 'replace') {
      setMatchups(importPreview.matchups);
      showBanner(
        'success',
        `Replaced schedule with ${importPreview.rowCount} hearings from spreadsheet.`
      );
    } else {
      setMatchups((prev) => [...prev, ...importPreview.matchups]);
      showBanner(
        'success',
        `Appended ${importPreview.rowCount} hearings to the live schedule.`
      );
    }
    setImportPreview(null);
    setGoogleSheetUrl('');
  };

  const filteredMatchups = matchups.filter((m) =>
    selectedRoundFilter === 'All' ? true : m.round === selectedRoundFilter
  );

  const publishedCount = matchups.filter((m) => m.isPublished !== false).length;
  const draftCount = matchups.length - publishedCount;

  return (
    <div className="space-y-6">
      {/* Feedback Banner */}
      {feedbackBanner && (
        <div
          className={`flex items-center justify-between px-4 py-3 border text-sm ${
            feedbackBanner.type === 'success'
              ? 'bg-neutral-50 border-neutral-900 text-neutral-900'
              : 'bg-white border-neutral-900 text-neutral-900'
          }`}
        >
          <div className="flex items-center gap-2 font-medium">
            {feedbackBanner.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 shrink-0" />
            )}
            <span>{feedbackBanner.message}</span>
          </div>
          <button
            onClick={() => setFeedbackBanner(null)}
            className="text-neutral-500 hover:text-neutral-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Section: Excel & Google Sheets Round-Trip Toolbar */}
      <div className="bg-white border border-neutral-200 p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-neutral-200 pb-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-neutral-500">
              Hybrid Scheduling & Spreadsheet Sync
            </p>
            <h3 className="text-xl font-serif font-semibold text-neutral-900 mt-1">
              Excel (.xlsx) &amp; Google Sheets Import / Export
            </h3>
            <p className="text-sm text-neutral-600 mt-1">
              Download registered universities, arbitrators, or proposed schedules in Excel or Google Sheets format, edit offline, and re-upload to publish or update live hearings.
            </p>
          </div>
          <div className="flex items-center border border-neutral-300 shrink-0 self-start">
            <button
              type="button"
              onClick={() => setExportFormat('xlsx')}
              className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider transition-colors ${
                exportFormat === 'xlsx'
                  ? 'bg-neutral-900 text-white'
                  : 'bg-white text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              Excel (.xlsx)
            </button>
            <button
              type="button"
              onClick={() => setExportFormat('csv')}
              className={`px-3 py-1.5 text-xs font-mono uppercase tracking-wider transition-colors border-l border-neutral-300 ${
                exportFormat === 'csv'
                  ? 'bg-neutral-900 text-white'
                  : 'bg-white text-neutral-700 hover:bg-neutral-100'
              }`}
            >
              Google Sheets (.csv)
            </button>
          </div>
        </div>

        {/* Download Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <button
            type="button"
            onClick={() => exportTeamsWorkbook(teams, exportFormat)}
            className="flex items-center justify-between px-4 py-3 border border-neutral-300 bg-white hover:border-neutral-900 hover:bg-neutral-50 transition-colors text-left"
          >
            <div>
              <p className="text-xs font-semibold text-neutral-900">Download Teams</p>
              <p className="text-[11px] text-neutral-500 font-mono mt-0.5">
                {teams.length} universities · .{exportFormat}
              </p>
            </div>
            <Download className="w-4 h-4 text-neutral-700 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => exportArbitratorsWorkbook(arbitrators, exportFormat)}
            className="flex items-center justify-between px-4 py-3 border border-neutral-300 bg-white hover:border-neutral-900 hover:bg-neutral-50 transition-colors text-left"
          >
            <div>
              <p className="text-xs font-semibold text-neutral-900">Download Arbitrators</p>
              <p className="text-[11px] text-neutral-500 font-mono mt-0.5">
                {arbitrators.length} panelists · .{exportFormat}
              </p>
            </div>
            <Download className="w-4 h-4 text-neutral-700 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() =>
              exportScheduleWorkbook(matchups, teams, arbitrators, zoomRooms, exportFormat)
            }
            className="flex items-center justify-between px-4 py-3 border border-neutral-300 bg-white hover:border-neutral-900 hover:bg-neutral-50 transition-colors text-left"
          >
            <div>
              <p className="text-xs font-semibold text-neutral-900">Download Schedule</p>
              <p className="text-[11px] text-neutral-500 font-mono mt-0.5">
                {matchups.length} hearings · .{exportFormat}
              </p>
            </div>
            <Download className="w-4 h-4 text-neutral-700 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() =>
              exportBlankManualScheduleTemplate(teams, arbitrators, zoomRooms, exportFormat)
            }
            className="flex items-center justify-between px-4 py-3 border border-neutral-300 bg-white hover:border-neutral-900 hover:bg-neutral-50 transition-colors text-left"
          >
            <div>
              <p className="text-xs font-semibold text-neutral-900">Blank Manual Template</p>
              <p className="text-[11px] text-neutral-500 font-mono mt-0.5">
                Bypass auto-scheduler · .{exportFormat}
              </p>
            </div>
            <FileSpreadsheet className="w-4 h-4 text-neutral-700 shrink-0" />
          </button>
        </div>

        {/* Upload / Google Sheet URL Row */}
        {canEdit && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-2 border-t border-neutral-100">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <input
                ref={fileInputRef}
                type="file"
                accept=".xlsx,.xls,.csv"
                onChange={handleUploadSpreadsheet}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-neutral-900 text-white text-xs font-medium uppercase tracking-wider hover:bg-neutral-800 transition-colors"
              >
                <Upload className="w-4 h-4" />
                Upload Edited / Manual Schedule (.xlsx or .csv)
              </button>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <div className="relative flex-1">
                <Link2 className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="url"
                  value={googleSheetUrl}
                  onChange={(e) => setGoogleSheetUrl(e.target.value)}
                  placeholder="Paste public Google Sheets URL to import schedule..."
                  className="w-full pl-9 pr-3 py-2.5 text-xs border border-neutral-300 bg-white text-neutral-900 focus:outline-none focus:border-neutral-900"
                />
              </div>
              <button
                type="button"
                disabled={isImportingSheet || !googleSheetUrl.trim()}
                onClick={handleImportGoogleSheet}
                className="px-4 py-2.5 border border-neutral-900 bg-white text-neutral-900 text-xs font-medium uppercase tracking-wider hover:bg-neutral-900 hover:text-white transition-colors disabled:opacity-40"
              >
                {isImportingSheet ? 'Importing...' : 'Sync Google Sheet'}
              </button>
            </div>
          </div>
        )}

        {/* Import Validation Preview */}
        {importPreview && (
          <div className="border border-neutral-900 bg-neutral-50 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-neutral-900">
                  Spreadsheet Ready: {importPreview.rowCount} hearings parsed
                </p>
                {importPreview.warnings.length > 0 && (
                  <p className="text-xs text-neutral-700 mt-0.5">
                    {importPreview.warnings.length} matching notice(s) detected — review below before applying.
                  </p>
                )}
              </div>
              <div className="flex items-center gap-3 text-xs">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    checked={importMode === 'replace'}
                    onChange={() => setImportMode('replace')}
                  />
                  Replace current schedule
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    checked={importMode === 'append'}
                    onChange={() => setImportMode('append')}
                  />
                  Append to current schedule
                </label>
              </div>
            </div>

            {importPreview.warnings.length > 0 && (
              <ul className="text-xs text-neutral-700 bg-white border border-neutral-200 p-3 space-y-1 max-h-32 overflow-y-auto font-mono">
                {importPreview.warnings.map((w, i) => (
                  <li key={i}>• {w}</li>
                ))}
              </ul>
            )}

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={commitImportPreview}
                className="px-4 py-2 bg-neutral-900 text-white text-xs font-medium uppercase tracking-wider hover:bg-neutral-800"
              >
                Apply {importPreview.rowCount} Hearings
              </button>
              <button
                type="button"
                onClick={() => setImportPreview(null)}
                className="px-4 py-2 border border-neutral-300 bg-white text-neutral-800 text-xs font-medium hover:bg-neutral-100"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Controls Bar: Auto-Propose, Manual Add, Editable Venues, Publish */}
      <div className="bg-white border border-neutral-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {canEdit && (
              <>
                <button
                  type="button"
                  onClick={handleAddManualHearing}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-neutral-900 text-white text-xs font-medium uppercase tracking-wider hover:bg-neutral-800"
                >
                  <Plus className="w-4 h-4" />
                  Add Manual Hearing
                </button>

                <div className="flex items-center border border-neutral-300">
                  <select
                    value={autoRound}
                    onChange={(e) => setAutoRound(e.target.value as RoundName)}
                    className="px-3 py-2 text-xs bg-white text-neutral-900 focus:outline-none"
                  >
                    {ROUNDS.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => {
                      onAutoScheduleRound(autoRound);
                      showBanner(
                        'success',
                        `Auto-proposed conflict-checked hearings for ${autoRound}. You may edit any row below or export to Excel.`
                      );
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 border-l border-neutral-300 bg-neutral-50 hover:bg-neutral-100 text-xs font-medium text-neutral-900"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    Auto-Propose Round
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShowVenuePanel((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-neutral-300 bg-white hover:border-neutral-900 text-xs font-medium text-neutral-900"
                >
                  <MapPin className="w-3.5 h-3.5" />
                  Edit Venues ({venues.length})
                </button>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-mono text-neutral-600">
              {publishedCount} Published · {draftCount} Draft
            </span>
            {canEdit && draftCount > 0 && (
              <button
                type="button"
                onClick={handlePublishAll}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-neutral-900 bg-white text-neutral-900 hover:bg-neutral-900 hover:text-white text-xs font-medium uppercase tracking-wider transition-colors"
              >
                <Eye className="w-3.5 h-3.5" />
                Publish All ({draftCount})
              </button>
            )}
          </div>
        </div>

        {/* Editable Venues Drawer */}
        {showVenuePanel && (
          <div className="border-t border-neutral-200 pt-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-neutral-900">
                Configurable Hearing Venues / Rooms
              </p>
              <form onSubmit={handleAddVenue} className="flex items-center gap-2">
                <input
                  type="text"
                  value={newVenueName}
                  onChange={(e) => setNewVenueName(e.target.value)}
                  placeholder="e.g., AIAC KL — Courtroom 4"
                  className="px-3 py-1.5 text-xs border border-neutral-300 bg-white text-neutral-900 focus:outline-none focus:border-neutral-900"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-neutral-900 text-white text-xs font-medium hover:bg-neutral-800"
                >
                  Add Venue
                </button>
              </form>
            </div>
            <div className="flex flex-wrap gap-2">
              {venues.map((venue) => (
                <span
                  key={venue}
                  className="inline-flex items-center gap-2 px-3 py-1 border border-neutral-300 bg-neutral-50 text-xs text-neutral-900"
                >
                  {venue}
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => handleRemoveVenue(venue)}
                      className="text-neutral-500 hover:text-neutral-900"
                      title="Remove venue"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Round Filter Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 border-t border-neutral-200 pt-4">
          {['All', ...ROUNDS].map((r) => {
            const count =
              r === 'All' ? matchups.length : matchups.filter((m) => m.round === r).length;
            if (r !== 'All' && count === 0) return null;
            const active = selectedRoundFilter === r;
            return (
              <button
                key={r}
                type="button"
                onClick={() => setSelectedRoundFilter(r)}
                className={`px-3 py-1.5 text-xs font-mono border transition-colors ${
                  active
                    ? 'bg-neutral-900 text-white border-neutral-900'
                    : 'bg-white text-neutral-700 border-neutral-300 hover:border-neutral-900'
                }`}
              >
                {r} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Hearings List (Editable Before & After Publishing) */}
      <div className="space-y-4">
        {filteredMatchups.length === 0 ? (
          <div className="bg-white border border-neutral-200 p-10 text-center">
            <p className="text-sm text-neutral-600">
              No hearings scheduled in this filter. Click &ldquo;Add Manual Hearing&rdquo;, &ldquo;Auto-Propose Round&rdquo;, or upload an Excel / Google Sheet above.
            </p>
          </div>
        ) : (
          filteredMatchups.map((m) => {
            const isEditing = editingId === m.id && editDraft;
            const conflictMsg = checkConflictWarning(isEditing ? editDraft : m);
            const zoomInfo = resolveHearingZoomInfo(m, zoomRooms);

            if (isEditing && editDraft) {
              return (
                <div
                  key={m.id}
                  className="bg-white border-2 border-neutral-900 p-5 space-y-4"
                >
                  <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                    <span className="text-xs font-mono uppercase tracking-wider font-semibold text-neutral-900">
                      Editing Hearing — Editable Before &amp; After Publish
                    </span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={saveEditing}
                        className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-neutral-900 text-white text-xs font-medium uppercase tracking-wider hover:bg-neutral-800"
                      >
                        <Check className="w-3.5 h-3.5" />
                        Save Changes
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          setEditDraft(null);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 border border-neutral-300 text-xs text-neutral-700 hover:bg-neutral-100"
                      >
                        <X className="w-3.5 h-3.5" />
                        Cancel
                      </button>
                    </div>
                  </div>

                  {conflictMsg && (
                    <div className="p-3 border border-neutral-900 bg-neutral-50 text-xs text-neutral-900 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{conflictMsg}</span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
                        Round
                      </label>
                      <select
                        value={editDraft.round}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, round: e.target.value as RoundName })
                        }
                        className="w-full px-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-900"
                      >
                        {ROUNDS.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
                        Date &amp; Time
                      </label>
                      <input
                        type="text"
                        value={editDraft.scheduledTime}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, scheduledTime: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-900"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
                        Venue / Room (Editable)
                      </label>
                      <input
                        type="text"
                        list={`venue-options-${m.id}`}
                        value={editDraft.chamberName}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, chamberName: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-900"
                      />
                      <datalist id={`venue-options-${m.id}`}>
                        {venues.map((v) => (
                          <option key={v} value={v} />
                        ))}
                      </datalist>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
                        Claimant (Left)
                      </label>
                      <select
                        value={editDraft.claimantTeamId}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, claimantTeamId: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-900"
                      >
                        {teams.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.institution}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
                        Respondent (Right)
                      </label>
                      <select
                        value={editDraft.respondentTeamId}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, respondentTeamId: e.target.value })
                        }
                        className="w-full px-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-900"
                      >
                        {teams.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.institution}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
                        Status
                      </label>
                      <select
                        value={editDraft.status}
                        onChange={(e) =>
                          setEditDraft({
                            ...editDraft,
                            status: e.target.value as HearingMatchup['status'],
                          })
                        }
                        className="w-full px-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-900"
                      >
                        {HEARING_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Arbitrators Row */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-neutral-100">
                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
                        Presiding Arbitrator
                      </label>
                      <select
                        value={editDraft.tribunal.presidingArbitratorId}
                        onChange={(e) =>
                          setEditDraft({
                            ...editDraft,
                            tribunal: {
                              ...editDraft.tribunal,
                              presidingArbitratorId: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-900"
                      >
                        <option value="">— Select Arbitrator —</option>
                        {arbitrators.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
                        Co-Arbitrator 1
                      </label>
                      <select
                        value={editDraft.tribunal.coArbitrator1Id}
                        onChange={(e) =>
                          setEditDraft({
                            ...editDraft,
                            tribunal: {
                              ...editDraft.tribunal,
                              coArbitrator1Id: e.target.value,
                            },
                          })
                        }
                        className="w-full px-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-900"
                      >
                        <option value="">— Select Arbitrator —</option>
                        {arbitrators.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
                        Co-Arbitrator 2 (Optional)
                      </label>
                      <select
                        value={editDraft.tribunal.coArbitrator2Id || ''}
                        onChange={(e) =>
                          setEditDraft({
                            ...editDraft,
                            tribunal: {
                              ...editDraft.tribunal,
                              coArbitrator2Id: e.target.value || undefined,
                            },
                          })
                        }
                        className="w-full px-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-900"
                      >
                        <option value="">— None / 2-Member Panel —</option>
                        {arbitrators.map((a) => (
                          <option key={a.id} value={a.id}>
                            {a.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Hybrid Zoom Assignment Row */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-3 border-t border-neutral-100">
                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
                        Master Zoom Room
                      </label>
                      <select
                        value={editDraft.zoomRoomId || ''}
                        onChange={(e) => {
                          const poolItem = zoomRooms.find((r) => r.id === e.target.value);
                          setEditDraft({
                            ...editDraft,
                            zoomRoomId: e.target.value,
                            zoomAccountId: poolItem?.name || editDraft.zoomAccountId,
                            virtualRoomUrl: poolItem?.joinUrl || editDraft.virtualRoomUrl,
                          });
                        }}
                        className="w-full px-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-900"
                      >
                        <option value="">— Select Pool Room —</option>
                        {zoomRooms.map((r) => (
                          <option key={r.id} value={r.id}>
                            {r.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
                        Direct Zoom URL Override
                      </label>
                      <input
                        type="url"
                        value={editDraft.virtualRoomUrl || ''}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, virtualRoomUrl: e.target.value })
                        }
                        placeholder="https://zoom.us/j/..."
                        className="w-full px-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-900"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
                        Passcode Override
                      </label>
                      <input
                        type="text"
                        value={editDraft.zoomPasscode || ''}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, zoomPasscode: e.target.value })
                        }
                        placeholder="Inherit from Zoom Room"
                        className="w-full px-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-900"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
                        Breakout Room
                      </label>
                      <input
                        type="text"
                        value={editDraft.zoomBreakoutRoom || ''}
                        onChange={(e) =>
                          setEditDraft({ ...editDraft, zoomBreakoutRoom: e.target.value })
                        }
                        placeholder="Breakout Room 1"
                        className="w-full px-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-900"
                      />
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div
                key={m.id}
                className="bg-white border border-neutral-200 hover:border-neutral-400 transition-colors p-5"
              >
                {/* Top Metadata Line */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="text-xs font-mono uppercase tracking-wider font-semibold text-neutral-900">
                      {m.round}
                    </span>
                    <span className="text-neutral-300">|</span>
                    <span className="inline-flex items-center gap-1.5 text-base font-semibold text-neutral-900">
                      <Calendar className="w-4 h-4 text-neutral-600" />
                      {m.scheduledTime}
                    </span>
                    <span className="text-neutral-300">|</span>
                    <span className="inline-flex items-center gap-1.5 text-sm text-neutral-800">
                      <MapPin className="w-3.5 h-3.5 text-neutral-500" />
                      {m.chamberName}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2 py-0.5 text-[11px] font-mono uppercase border ${
                        m.isPublished === false
                          ? 'border-neutral-400 text-neutral-600 bg-neutral-50'
                          : 'border-neutral-900 text-neutral-900 bg-white'
                      }`}
                    >
                      {m.isPublished === false ? 'Draft' : 'Published'}
                    </span>
                    <span className="px-2 py-0.5 text-[11px] font-mono border border-neutral-200 text-neutral-700">
                      {m.status}
                    </span>
                    {canEdit && (
                      <>
                        <button
                          type="button"
                          onClick={() => togglePublishHearing(m.id)}
                          className="p-1.5 border border-neutral-300 hover:border-neutral-900 text-neutral-700 hover:text-neutral-900"
                          title={m.isPublished === false ? 'Publish Hearing' : 'Revert to Draft'}
                        >
                          {m.isPublished === false ? (
                            <Eye className="w-3.5 h-3.5" />
                          ) : (
                            <EyeOff className="w-3.5 h-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => startEditing(m)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 border border-neutral-900 text-neutral-900 hover:bg-neutral-900 hover:text-white text-xs font-medium transition-colors"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteHearing(m.id)}
                          className="p-1.5 border border-neutral-300 hover:border-neutral-900 text-neutral-600 hover:text-neutral-900"
                          title="Delete Hearing"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {conflictMsg && (
                  <div className="mt-3 p-2.5 border border-neutral-900 bg-neutral-50 text-xs text-neutral-900 flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{conflictMsg}</span>
                  </div>
                )}

                {/* Pairing: Claimant Left vs Respondent Right (No Team Codes, No Country Codes) */}
                <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] items-center gap-4 py-4">
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">
                      Claimant
                    </p>
                    <p className="text-base font-serif font-semibold text-neutral-900 mt-0.5">
                      {getTeamName(m.claimantTeamId)}
                    </p>
                  </div>
                  <div className="text-xs font-mono uppercase tracking-widest text-neutral-400 px-2">
                    vs.
                  </div>
                  <div className="md:text-right">
                    <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">
                      Respondent
                    </p>
                    <p className="text-base font-serif font-semibold text-neutral-900 mt-0.5">
                      {getTeamName(m.respondentTeamId)}
                    </p>
                  </div>
                </div>

                {/* Footer: Arbitrators & Zoom Link */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-neutral-100 text-xs text-neutral-700">
                  <div>
                    <span className="font-mono uppercase tracking-wider text-neutral-500 mr-2">
                      Arbitrators:
                    </span>
                    <span className="font-medium text-neutral-900">
                      {getArbName(m.tribunal.presidingArbitratorId)} (Presiding)
                    </span>
                    <span className="mx-1.5 text-neutral-300">·</span>
                    <span>{getArbName(m.tribunal.coArbitrator1Id)}</span>
                    {m.tribunal.coArbitrator2Id && (
                      <>
                        <span className="mx-1.5 text-neutral-300">·</span>
                        <span>{getArbName(m.tribunal.coArbitrator2Id)}</span>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2 font-mono text-[11px] text-neutral-600">
                    <Video className="w-3.5 h-3.5 text-neutral-700" />
                    <span>{zoomInfo.roomName}</span>
                    {zoomInfo.breakoutRoom && (
                      <>
                        <span className="text-neutral-300">·</span>
                        <span>{zoomInfo.breakoutRoom}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
