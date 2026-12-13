import React, { useState } from 'react';
import {
  HearingMatchup,
  Team,
  Arbitrator,
  Role,
  RecusalWorkflowRequest,
  TribunalSeatPosition,
  ZoomRoomPoolItem,
} from '../types';
import {
  formatCleanHearingPairing,
  resolveHearingZoomInfo,
} from '../services/platformConfig';
import {
  Calendar,
  Clock,
  MapPin,
  Video,
  Gavel,
  Copy,
  Check,
  Search,
  AlertTriangle,
  RotateCcw,
  ExternalLink,
} from 'lucide-react';

interface MatchupsProps {
  matchups: HearingMatchup[];
  teams: Team[];
  arbitrators: Arbitrator[];
  zoomRooms: ZoomRoomPoolItem[];
  onOpenScoresheet: (matchupId: string) => void;
  activeRole: Role;
  selectedTeamId?: string;
  selectedArbitratorId?: string;
  onSelectArbitrator?: (arbId: string) => void;
  recusalRequests?: RecusalWorkflowRequest[];
  onSubmitRecusalRequest?: (
    matchupId: string,
    seatPosition: TribunalSeatPosition,
    arbitratorId: string,
    reason: string
  ) => void;
  onRequestReinstatement?: (requestId: string, arbitratorId: string, note: string) => void;
  onReplacementRespond?: (requestId: string, accept: boolean, note?: string) => void;
  onNavigate?: (tab: string) => void;
}

export const Matchups: React.FC<MatchupsProps> = ({
  matchups,
  teams,
  arbitrators,
  zoomRooms,
  onOpenScoresheet,
  activeRole,
  selectedTeamId,
  selectedArbitratorId,
  onSelectArbitrator,
  recusalRequests = [],
  onSubmitRecusalRequest,
  onRequestReinstatement,
  onReplacementRespond,
}) => {
  const [selectedRound, setSelectedRound] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Team/Arbitrator selector for previewing personal schedule
  const [localTeamId, setLocalTeamId] = useState<string>(
    selectedTeamId || teams[0]?.id || ''
  );
  const effectiveTeamId = selectedTeamId || localTeamId || teams[0]?.id || '';
  const effectiveArbId = selectedArbitratorId || arbitrators[0]?.id || '';

  // Inline recusal / reinstatement form state
  const [recusalTarget, setRecusalTarget] = useState<{
    matchupId: string;
    seatPosition: TribunalSeatPosition;
  } | null>(null);
  const [recusalReason, setRecusalReason] = useState('');
  const [reinstateTargetId, setReinstateTargetId] = useState<string | null>(null);
  const [reinstateNote, setReinstateNote] = useState('');

  const rounds = ['All', ...Array.from(new Set(matchups.map((m) => m.round)))];

  // Filter hearings by role
  const roleScopedMatchups = matchups.filter((m) => {
    // Draft schedules hidden from teams & arbitrators until published
    if (
      (activeRole === 'team' || activeRole === 'arbitrator') &&
      m.isPublished === false
    ) {
      return false;
    }
    if (activeRole === 'team') {
      return m.claimantTeamId === effectiveTeamId || m.respondentTeamId === effectiveTeamId;
    }
    if (activeRole === 'arbitrator') {
      const seated =
        m.tribunal.presidingArbitratorId === effectiveArbId ||
        m.tribunal.coArbitrator1Id === effectiveArbId ||
        m.tribunal.coArbitrator2Id === effectiveArbId ||
        m.tribunal.spareArbitrator1Id === effectiveArbId;
      const inWorkflow = recusalRequests.some(
        (r) =>
          r.matchupId === m.id &&
          (r.originalArbitratorId === effectiveArbId ||
            r.invitedArbitratorId === effectiveArbId)
      );
      return seated || inWorkflow;
    }
    return true;
  });

  const filtered = roleScopedMatchups.filter((m) => {
    if (selectedRound !== 'All' && m.round !== selectedRound) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const pairing = formatCleanHearingPairing(m, teams);
    return (
      pairing.claimantName.toLowerCase().includes(q) ||
      pairing.respondentName.toLowerCase().includes(q) ||
      m.chamberName.toLowerCase().includes(q) ||
      m.scheduledTime.toLowerCase().includes(q)
    );
  });

  const copyText = (key: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const getArbSeat = (m: HearingMatchup, arbId: string): TribunalSeatPosition | null => {
    if (m.tribunal.presidingArbitratorId === arbId) return 'presidingArbitratorId';
    if (m.tribunal.coArbitrator1Id === arbId) return 'coArbitrator1Id';
    if (m.tribunal.coArbitrator2Id === arbId) return 'coArbitrator2Id';
    if (m.tribunal.spareArbitrator1Id === arbId) return 'spareArbitrator1Id';
    return null;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 bg-white text-neutral-950">
      {/* Header */}
      <div className="border-b border-neutral-200 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <div className="text-xs font-mono uppercase tracking-wider text-neutral-500">
            Hearing Schedule
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-neutral-950 mt-1">
            {activeRole === 'team'
              ? 'University Team Hearing Schedule'
              : activeRole === 'arbitrator'
              ? 'Arbitrator Hearing Schedule'
              : 'Master Hearing Schedule'}
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Claimant is listed on the left and Respondent on the right. All times are shown in local competition time.
          </p>
        </div>

        {/* Role Perspective Selector when viewing as Team or Arbitrator */}
        {activeRole === 'team' && (
          <div className="min-w-[260px]">
            <label className="block text-[11px] font-mono uppercase text-neutral-500 mb-1">
              University Team
            </label>
            <select
              value={effectiveTeamId}
              onChange={(e) => setLocalTeamId(e.target.value)}
              className="w-full px-3 py-2 text-xs font-medium border border-neutral-300 rounded-md bg-white text-neutral-950 focus:outline-none focus:border-neutral-950"
            >
              {teams.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.institution}
                </option>
              ))}
            </select>
          </div>
        )}

        {activeRole === 'arbitrator' && (
          <div className="min-w-[260px]">
            <label className="block text-[11px] font-mono uppercase text-neutral-500 mb-1">
              Arbitrator
            </label>
            <select
              value={effectiveArbId}
              onChange={(e) => onSelectArbitrator?.(e.target.value)}
              className="w-full px-3 py-2 text-xs font-medium border border-neutral-300 rounded-md bg-white text-neutral-950 focus:outline-none focus:border-neutral-950"
            >
              {arbitrators.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Filters & Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 rounded-md bg-neutral-100 border border-neutral-200 overflow-x-auto">
          {rounds.map((r) => (
            <button
              key={r}
              onClick={() => setSelectedRound(r)}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap transition-colors ${
                selectedRound === r
                  ? 'bg-neutral-950 text-white font-semibold'
                  : 'text-neutral-700 hover:text-neutral-950'
              }`}
            >
              {r}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-2.5 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search university, venue, or date..."
            className="pl-9 pr-3 py-2 text-xs border border-neutral-300 rounded-md bg-white text-neutral-950 w-full sm:w-72 focus:outline-none focus:border-neutral-950"
          />
        </div>
      </div>

      {/* Schedule Cards */}
      <div className="space-y-5">
        {filtered.map((m) => {
          const pairing = formatCleanHearingPairing(
            m,
            teams,
            activeRole === 'team' ? effectiveTeamId : undefined
          );
          const zoomInfo = resolveHearingZoomInfo(m, zoomRooms);
          const presiding = arbitrators.find((a) => a.id === m.tribunal.presidingArbitratorId);
          const co1 = arbitrators.find((a) => a.id === m.tribunal.coArbitrator1Id);
          const co2 = arbitrators.find((a) => a.id === m.tribunal.coArbitrator2Id);

          const mySeat = activeRole === 'arbitrator' ? getArbSeat(m, effectiveArbId) : null;
          const myRecusal =
            activeRole === 'arbitrator'
              ? recusalRequests.find(
                  (r) => r.matchupId === m.id && r.originalArbitratorId === effectiveArbId
                )
              : undefined;
          const myInvitation =
            activeRole === 'arbitrator'
              ? recusalRequests.find(
                  (r) =>
                    r.matchupId === m.id &&
                    r.invitedArbitratorId === effectiveArbId &&
                    r.status === 'Replacement Invited'
                )
              : undefined;

          const canRequestReinstatement =
            myRecusal &&
            [
              'Recusal Requested',
              'Recused - Awaiting Replacement',
              'Replacement Invited',
              'Replacement Accepted',
              'Replacement Declined',
            ].includes(myRecusal.status);

          return (
            <article
              key={m.id}
              className="p-6 rounded-lg border border-neutral-200 bg-white space-y-5"
            >
              {/* Top Row: Round + Venue on left, BIG prominent Date & Time on right */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="px-2.5 py-1 rounded bg-neutral-950 text-white text-xs font-mono font-semibold uppercase tracking-wide">
                    {m.round}
                  </span>
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-900">
                    <MapPin className="w-4 h-4 text-neutral-500" />
                    <span>{m.chamberName}</span>
                  </span>
                  {m.isPublished === false && (
                    <span className="text-xs font-mono text-amber-800">· Draft</span>
                  )}
                </div>

                {/* Enlarged Date & Time per Page 1 */}
                <div className="inline-flex items-center gap-2 text-base sm:text-lg font-bold font-mono text-neutral-950 tabular-nums">
                  <Clock className="w-4 h-4 text-neutral-700 shrink-0" />
                  <span>{m.scheduledTime}</span>
                </div>
              </div>

              {/* Main Row: Claimant (Left) vs Respondent (Right) + Arbitrators */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                {/* Pairing Block (No "Bench Designation", No Team Codes, No Country Codes) */}
                <div className="lg:col-span-7 p-4 rounded-md bg-neutral-50 border border-neutral-200 flex items-center">
                  <div className="w-full grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-3">
                    <div className="space-y-0.5">
                      <div className="text-[11px] font-mono uppercase text-neutral-500">
                        Claimant
                      </div>
                      <div
                        className={`text-sm sm:text-base font-serif ${
                          pairing.viewerSide === 'Claimant'
                            ? 'font-bold text-neutral-950 underline underline-offset-4'
                            : 'font-semibold text-neutral-900'
                        }`}
                      >
                        {pairing.leftLabel}
                      </div>
                    </div>

                    <div className="text-xs font-mono uppercase text-neutral-500 px-2 text-center">
                      vs
                    </div>

                    <div className="space-y-0.5 sm:text-right">
                      <div className="text-[11px] font-mono uppercase text-neutral-500">
                        Respondent
                      </div>
                      <div
                        className={`text-sm sm:text-base font-serif ${
                          pairing.viewerSide === 'Respondent'
                            ? 'font-bold text-neutral-950 underline underline-offset-4'
                            : 'font-semibold text-neutral-900'
                        }`}
                      >
                        {pairing.rightLabel}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Arbitrators Block (Simplified label "Arbitrators" per Page 1) */}
                <div className="lg:col-span-5 p-4 rounded-md bg-neutral-50 border border-neutral-200 space-y-1.5">
                  <div className="text-[11px] font-mono uppercase text-neutral-500">
                    Arbitrators
                  </div>
                  <ul className="space-y-1 text-sm text-neutral-900">
                    {presiding && (
                      <li>
                        <span className="font-semibold">{presiding.name}</span>{' '}
                        <span className="text-xs text-neutral-500">(Presiding)</span>
                      </li>
                    )}
                    {co1 && <li>{co1.name}</li>}
                    {co2 && <li>{co2.name}</li>}
                    {!presiding && !co1 && !co2 && (
                      <li className="text-neutral-500 italic">Arbitrators pending assignment</li>
                    )}
                  </ul>
                </div>
              </div>

              {/* Bottom Row: Hybrid Zoom Link + Role Actions */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-neutral-100">
                <div className="flex flex-wrap items-center gap-3 text-xs text-neutral-600 font-mono">
                  <span>{zoomInfo.roomName}</span>
                  {zoomInfo.breakoutRoom && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span>{zoomInfo.breakoutRoom}</span>
                    </>
                  )}
                  {zoomInfo.meetingId && (
                    <>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => copyText(`${m.id}-id`, zoomInfo.meetingId)}
                        className="inline-flex items-center gap-1 hover:text-neutral-950"
                        title="Copy Meeting ID"
                      >
                        <span>ID: {zoomInfo.meetingId}</span>
                        {copiedKey === `${m.id}-id` ? (
                          <Check className="w-3 h-3 text-emerald-700" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </>
                  )}
                  {zoomInfo.passcode && (
                    <>
                      <span aria-hidden="true">·</span>
                      <button
                        type="button"
                        onClick={() => copyText(`${m.id}-pw`, zoomInfo.passcode)}
                        className="inline-flex items-center gap-1 hover:text-neutral-950"
                        title="Copy Passcode"
                      >
                        <span>Passcode: {zoomInfo.passcode}</span>
                        {copiedKey === `${m.id}-pw` ? (
                          <Check className="w-3 h-3 text-emerald-700" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>
                    </>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {zoomInfo.joinUrl && (
                    <a
                      href={zoomInfo.joinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-2 rounded-md bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Video className="w-3.5 h-3.5" />
                      <span>Join Zoom Session</span>
                      <ExternalLink className="w-3 h-3 opacity-75" />
                    </a>
                  )}

                  {(activeRole === 'admin' || activeRole === 'arbitrator') && (
                    <button
                      type="button"
                      onClick={() => onOpenScoresheet(m.id)}
                      className="px-3.5 py-2 rounded-md border border-neutral-900 bg-white hover:bg-neutral-50 text-neutral-950 text-xs font-semibold inline-flex items-center gap-1.5 transition-colors"
                    >
                      <Gavel className="w-3.5 h-3.5" />
                      <span>Scoresheet</span>
                    </button>
                  )}

                  {/* Arbitrator Recusal & Reinstatement Controls */}
                  {activeRole === 'arbitrator' && mySeat && !myRecusal && onSubmitRecusalRequest && (
                    <button
                      type="button"
                      onClick={() => {
                        setRecusalTarget({ matchupId: m.id, seatPosition: mySeat });
                        setRecusalReason('');
                      }}
                      className="px-3 py-2 rounded-md border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-800 text-xs font-medium inline-flex items-center gap-1.5"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Recuse</span>
                    </button>
                  )}

                  {activeRole === 'arbitrator' &&
                    canRequestReinstatement &&
                    myRecusal &&
                    onRequestReinstatement && (
                      <button
                        type="button"
                        onClick={() => {
                          setReinstateTargetId(myRecusal.id);
                          setReinstateNote('');
                        }}
                        className="px-3 py-2 rounded-md border border-neutral-900 bg-white hover:bg-neutral-50 text-neutral-950 text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Change Mind / Request Reinstatement</span>
                      </button>
                    )}
                </div>
              </div>

              {/* Arbitrator Recusal Status / Inline Request Forms */}
              {activeRole === 'arbitrator' && myRecusal && (
                <div className="p-3 rounded-md border border-neutral-200 bg-neutral-50 text-xs text-neutral-700 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <strong className="text-neutral-950">Recusal Workflow Status:</strong>{' '}
                    {myRecusal.status}
                    {myRecusal.adminDecisionNote ? ` — ${myRecusal.adminDecisionNote}` : ''}
                  </span>
                </div>
              )}

              {activeRole === 'arbitrator' && myInvitation && onReplacementRespond && (
                <div className="p-4 rounded-md border border-neutral-900 bg-neutral-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="text-xs text-neutral-800">
                    <strong className="text-neutral-950">Replacement Bench Invitation:</strong> You have been invited by the Organising Committee to fill {myInvitation.seatLabel}.
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onReplacementRespond(myInvitation.id, true)}
                      className="px-3 py-1.5 rounded bg-neutral-950 text-white text-xs font-semibold"
                    >
                      Accept Assignment
                    </button>
                    <button
                      type="button"
                      onClick={() => onReplacementRespond(myInvitation.id, false)}
                      className="px-3 py-1.5 rounded border border-neutral-300 bg-white text-neutral-800 text-xs font-medium"
                    >
                      Decline
                    </button>
                  </div>
                </div>
              )}

              {recusalTarget?.matchupId === m.id && onSubmitRecusalRequest && (
                <div className="p-4 rounded-md border border-neutral-300 bg-neutral-50 space-y-2.5">
                  <div className="text-xs font-semibold text-neutral-950">
                    Submit Recusal Request to Organising Committee
                  </div>
                  <input
                    type="text"
                    value={recusalReason}
                    onChange={(e) => setRecusalReason(e.target.value)}
                    placeholder="Reason for recusal (e.g., institutional conflict or schedule unavailable)..."
                    className="w-full px-3 py-2 text-xs border border-neutral-300 rounded bg-white text-neutral-950"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onSubmitRecusalRequest(
                          m.id,
                          recusalTarget.seatPosition,
                          effectiveArbId,
                          recusalReason
                        );
                        setRecusalTarget(null);
                      }}
                      className="px-3.5 py-1.5 rounded bg-neutral-950 text-white text-xs font-semibold"
                    >
                      Send Recusal Request
                    </button>
                    <button
                      type="button"
                      onClick={() => setRecusalTarget(null)}
                      className="px-3 py-1.5 rounded border border-neutral-300 bg-white text-xs text-neutral-700"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {reinstateTargetId && myRecusal?.id === reinstateTargetId && onRequestReinstatement && (
                <div className="p-4 rounded-md border border-neutral-900 bg-neutral-50 space-y-2.5">
                  <div className="text-xs font-semibold text-neutral-950">
                    Request Reinstatement to This Hearing
                  </div>
                  <input
                    type="text"
                    value={reinstateNote}
                    onChange={(e) => setReinstateNote(e.target.value)}
                    placeholder="Optional note explaining updated availability..."
                    className="w-full px-3 py-2 text-xs border border-neutral-300 rounded bg-white text-neutral-950"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onRequestReinstatement(reinstateTargetId, effectiveArbId, reinstateNote);
                        setReinstateTargetId(null);
                      }}
                      className="px-3.5 py-1.5 rounded bg-neutral-950 text-white text-xs font-semibold"
                    >
                      Send Reinstatement Request
                    </button>
                    <button
                      type="button"
                      onClick={() => setReinstateTargetId(null)}
                      className="px-3 py-1.5 rounded border border-neutral-300 bg-white text-xs text-neutral-700"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </article>
          );
        })}

        {filtered.length === 0 && (
          <div className="p-12 rounded-lg border border-neutral-200 text-center space-y-2 text-neutral-600">
            <Calendar className="w-6 h-6 mx-auto text-neutral-400" />
            <p className="text-sm font-medium text-neutral-800">No hearings match your selection.</p>
          </div>
        )}
      </div>
    </div>
  );
};
