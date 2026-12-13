import React, { useState } from 'react';
import {
  Arbitrator,
  HearingMatchup,
  Team,
  RecusalWorkflowRequest,
  TribunalSeatPosition,
  ZoomRoomPoolItem,
  RoleSopDocument,
} from '../../types';
import {
  formatCleanHearingPairing,
  resolveHearingZoomInfo,
} from '../../services/platformConfig';
import { generateArbitratorKLLetter, DocumentMeta } from '../../services/documentGenerator';
import { DocumentModal } from '../DocumentModal';
import {
  Gavel,
  Calendar,
  Clock,
  MapPin,
  Video,
  ExternalLink,
  AlertTriangle,
  RotateCcw,
  CheckCircle2,
  XCircle,
  BookOpen,
  Download,
  FileText,
  Copy,
  Check,
} from 'lucide-react';

interface ArbitratorPortalProps {
  arbitrators: Arbitrator[];
  matchups: HearingMatchup[];
  teams: Team[];
  zoomRooms: ZoomRoomPoolItem[];
  arbitratorSop?: RoleSopDocument;
  onOpenScoresheet: (matchupId: string) => void;
  selectedArbitratorId?: string;
  onSelectArbitrator?: (arbId: string) => void;
  recusalRequests: RecusalWorkflowRequest[];
  onSubmitRecusalRequest: (
    matchupId: string,
    seatPosition: TribunalSeatPosition,
    arbitratorId: string,
    reason: string
  ) => void;
  onRequestReinstatement: (requestId: string, arbitratorId: string, note: string) => void;
  onReplacementRespond: (requestId: string, accept: boolean, responseNote?: string) => void;
  onNavigate?: (tab: string) => void;
}

export const ArbitratorPortal: React.FC<ArbitratorPortalProps> = ({
  arbitrators,
  matchups,
  teams,
  zoomRooms,
  arbitratorSop,
  onOpenScoresheet,
  selectedArbitratorId,
  onSelectArbitrator,
  recusalRequests,
  onSubmitRecusalRequest,
  onRequestReinstatement,
  onReplacementRespond,
}) => {
  const [localArbId, setLocalArbId] = useState<string>(
    selectedArbitratorId || arbitrators[0]?.id || ''
  );
  const currentArbId = selectedArbitratorId || localArbId || arbitrators[0]?.id || '';
  const currentArb = arbitrators.find((a) => a.id === currentArbId) || arbitrators[0];

  const [activeTab, setActiveTab] = useState<'schedule' | 'recusals' | 'guide'>('schedule');
  const [viewingDoc, setViewingDoc] = useState<DocumentMeta | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Recusal / Reinstatement forms
  const [recusalTarget, setRecusalTarget] = useState<{
    matchupId: string;
    seatPosition: TribunalSeatPosition;
  } | null>(null);
  const [recusalReason, setRecusalReason] = useState('');
  const [reinstateReqId, setReinstateReqId] = useState<string | null>(null);
  const [reinstateNote, setReinstateNote] = useState('');
  const [invitationNotes, setInvitationNotes] = useState<Record<string, string>>({});

  const setArb = (id: string) => {
    setLocalArbId(id);
    onSelectArbitrator?.(id);
  };

  if (!currentArb) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-center text-sm text-neutral-600">
        No Arbitrators registered.
      </div>
    );
  }

  const getSeatPosition = (m: HearingMatchup): TribunalSeatPosition | null => {
    if (m.tribunal.presidingArbitratorId === currentArb.id) return 'presidingArbitratorId';
    if (m.tribunal.coArbitrator1Id === currentArb.id) return 'coArbitrator1Id';
    if (m.tribunal.coArbitrator2Id === currentArb.id) return 'coArbitrator2Id';
    if (m.tribunal.spareArbitrator1Id === currentArb.id) return 'spareArbitrator1Id';
    return null;
  };

  const myMatchups = matchups.filter(
    (m) => m.isPublished !== false && getSeatPosition(m) !== null
  );

  const incomingInvitations = recusalRequests.filter(
    (r) => r.invitedArbitratorId === currentArb.id && r.status === 'Replacement Invited'
  );

  const myRecusalHistory = recusalRequests.filter(
    (r) => r.originalArbitratorId === currentArb.id || r.invitedArbitratorId === currentArb.id
  );

  const copyVal = (key: string, val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 bg-white text-neutral-950">
      {/* Monochrome Legal Header */}
      <div className="border-b border-neutral-200 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs font-mono uppercase tracking-wider text-neutral-500">
            Arbitrator Portal
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-neutral-950">
            {currentArb.name}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-600">
            <span>{currentArb.primaryOccupation || currentArb.title}</span>
            <span aria-hidden="true">·</span>
            <span>{currentArb.jurisdiction}</span>
            <span aria-hidden="true">·</span>
            <span>{currentArb.email}</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-[240px]">
            <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">
              Select Arbitrator
            </label>
            <select
              value={currentArb.id}
              onChange={(e) => setArb(e.target.value)}
              className="w-full px-3 py-2 text-xs font-medium border border-neutral-300 rounded-md bg-white text-neutral-950 focus:outline-none focus:border-neutral-950"
            >
              {arbitrators.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name}
                </option>
              ))}
            </select>
          </div>

          {currentArb.canSitInPersonKL && (
            <button
              type="button"
              onClick={() => setViewingDoc(generateArbitratorKLLetter(currentArb))}
              className="mt-4 px-3.5 py-2 rounded-md border border-neutral-900 bg-white hover:bg-neutral-50 text-neutral-950 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5" />
              <span>KL Attendance Letter</span>
            </button>
          )}
        </div>
      </div>

      {/* Incoming Replacement Invitations Banner */}
      {incomingInvitations.length > 0 && (
        <div className="p-5 rounded-lg border-2 border-neutral-950 bg-neutral-50 space-y-4">
          <div className="text-sm font-bold font-serif text-neutral-950">
            Pending Replacement Hearing Invitations ({incomingInvitations.length})
          </div>
          {incomingInvitations.map((inv) => {
            const match = matchups.find((m) => m.id === inv.matchupId);
            const pairing = match ? formatCleanHearingPairing(match, teams) : null;
            return (
              <div
                key={inv.id}
                className="p-4 rounded-md bg-white border border-neutral-200 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="text-sm font-semibold text-neutral-950">
                    {match?.round} · {match?.chamberName} ·{' '}
                    <span className="font-mono">{match?.scheduledTime}</span>
                  </div>
                  <span className="text-xs font-mono text-neutral-600">{inv.seatLabel}</span>
                </div>
                {pairing && (
                  <div className="text-xs text-neutral-700">
                    <strong>{pairing.claimantName}</strong> vs <strong>{pairing.respondentName}</strong>
                  </div>
                )}
                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="Optional response note..."
                    value={invitationNotes[inv.id] || ''}
                    onChange={(e) =>
                      setInvitationNotes((prev) => ({ ...prev, [inv.id]: e.target.value }))
                    }
                    className="flex-1 px-3 py-1.5 text-xs border border-neutral-300 rounded bg-white"
                  />
                  <button
                    type="button"
                    onClick={() => onReplacementRespond(inv.id, true, invitationNotes[inv.id])}
                    className="px-3.5 py-1.5 rounded bg-neutral-950 text-white text-xs font-semibold inline-flex items-center gap-1"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Accept Hearing</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onReplacementRespond(inv.id, false, invitationNotes[inv.id])}
                    className="px-3.5 py-1.5 rounded border border-neutral-300 bg-white text-neutral-800 text-xs font-medium inline-flex items-center gap-1"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Decline</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tabs (Strictly Arbitrator-Scoped: Schedule, Recusal Workflow, Arbitrator Guide — NO Admin SOP) */}
      <div className="flex items-center gap-2 border-b border-neutral-200">
        {[
          { id: 'schedule' as const, label: `My Hearings (${myMatchups.length})`, icon: Calendar },
          {
            id: 'recusals' as const,
            label: `Recusal & Reinstatement Log (${myRecusalHistory.length})`,
            icon: RotateCcw,
          },
          { id: 'guide' as const, label: 'Arbitrator Guide', icon: BookOpen },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-3 text-xs sm:text-sm font-semibold border-b-2 transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
                active
                  ? 'border-neutral-950 text-neutral-950'
                  : 'border-transparent text-neutral-500 hover:text-neutral-900'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: ASSIGNED HEARINGS */}
      {activeTab === 'schedule' && (
        <div className="space-y-5">
          {myMatchups.length === 0 ? (
            <div className="p-10 rounded-lg border border-neutral-200 text-center text-sm text-neutral-600">
              No active hearings are currently assigned to {currentArb.name}.
            </div>
          ) : (
            myMatchups.map((m) => {
              const seat = getSeatPosition(m)!;
              const pairing = formatCleanHearingPairing(m, teams);
              const zoomInfo = resolveHearingZoomInfo(m, zoomRooms);
              const presiding = arbitrators.find((a) => a.id === m.tribunal.presidingArbitratorId);
              const co1 = arbitrators.find((a) => a.id === m.tribunal.coArbitrator1Id);
              const co2 = arbitrators.find((a) => a.id === m.tribunal.coArbitrator2Id);
              const activeRecusal = recusalRequests.find(
                (r) =>
                  r.matchupId === m.id &&
                  r.originalArbitratorId === currentArb.id &&
                  r.status !== 'Reinstated' &&
                  r.status !== 'Recusal Declined by Admin'
              );

              return (
                <article
                  key={m.id}
                  className="p-6 rounded-lg border border-neutral-200 bg-white space-y-5"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="px-2.5 py-1 rounded bg-neutral-950 text-white text-xs font-mono font-semibold uppercase">
                        {m.round}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-neutral-900">
                        <MapPin className="w-4 h-4 text-neutral-500" />
                        <span>{m.chamberName}</span>
                      </span>
                    </div>

                    <div className="inline-flex items-center gap-2 text-lg sm:text-xl font-bold font-mono text-neutral-950 tabular-nums">
                      <Clock className="w-5 h-5 text-neutral-700" />
                      <span>{m.scheduledTime}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <div className="lg:col-span-7 p-4 rounded-md bg-neutral-50 border border-neutral-200 flex items-center">
                      <div className="w-full grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-3">
                        <div>
                          <div className="text-[11px] font-mono uppercase text-neutral-500">
                            Claimant
                          </div>
                          <div className="text-base font-bold font-serif text-neutral-950">
                            {pairing.claimantName}
                          </div>
                        </div>
                        <div className="text-xs font-mono uppercase text-neutral-500 px-2 text-center">
                          vs
                        </div>
                        <div className="sm:text-right">
                          <div className="text-[11px] font-mono uppercase text-neutral-500">
                            Respondent
                          </div>
                          <div className="text-base font-bold font-serif text-neutral-950">
                            {pairing.respondentName}
                          </div>
                        </div>
                      </div>
                    </div>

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
                      </ul>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-neutral-100">
                    <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-neutral-600">
                      <span>{zoomInfo.roomName}</span>
                      {zoomInfo.breakoutRoom && (
                        <>
                          <span>·</span>
                          <span>{zoomInfo.breakoutRoom}</span>
                        </>
                      )}
                      {zoomInfo.passcode && (
                        <>
                          <span>·</span>
                          <button
                            type="button"
                            onClick={() => copyVal(`${m.id}-pw`, zoomInfo.passcode)}
                            className="inline-flex items-center gap-1 hover:text-neutral-950"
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
                          className="px-3.5 py-2 rounded-md bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <Video className="w-3.5 h-3.5" />
                          <span>Join Zoom Session</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}

                      <button
                        type="button"
                        onClick={() => onOpenScoresheet(m.id)}
                        className="px-3.5 py-2 rounded-md border border-neutral-900 bg-white hover:bg-neutral-50 text-neutral-950 text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <Gavel className="w-3.5 h-3.5" />
                        <span>Open Scoresheet</span>
                      </button>

                      {!activeRecusal ? (
                        <button
                          type="button"
                          onClick={() => {
                            setRecusalTarget({ matchupId: m.id, seatPosition: seat });
                            setRecusalReason('');
                          }}
                          className="px-3 py-2 rounded-md border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-800 text-xs font-medium inline-flex items-center gap-1.5"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" />
                          <span>Recuse</span>
                        </button>
                      ) : (
                        <span className="text-xs font-mono text-neutral-700">
                          {activeRecusal.status}
                        </span>
                      )}
                    </div>
                  </div>

                  {recusalTarget?.matchupId === m.id && (
                    <div className="p-4 rounded-md border border-neutral-300 bg-neutral-50 space-y-2.5">
                      <div className="text-xs font-semibold text-neutral-950">
                        Request Recusal (Sent to Organising Committee)
                      </div>
                      <input
                        type="text"
                        value={recusalReason}
                        onChange={(e) => setRecusalReason(e.target.value)}
                        placeholder="State reason for recusal (conflict of interest or schedule change)..."
                        className="w-full px-3 py-2 text-xs border border-neutral-300 rounded bg-white"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            onSubmitRecusalRequest(
                              m.id,
                              recusalTarget.seatPosition,
                              currentArb.id,
                              recusalReason
                            );
                            setRecusalTarget(null);
                          }}
                          className="px-3.5 py-1.5 rounded bg-neutral-950 text-white text-xs font-semibold"
                        >
                          Submit Recusal
                        </button>
                        <button
                          type="button"
                          onClick={() => setRecusalTarget(null)}
                          className="px-3 py-1.5 rounded border border-neutral-300 bg-white text-xs"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: RECUSAL & CHANGE-OF-MIND REINSTATEMENT LOG */}
      {activeTab === 'recusals' && (
        <div className="space-y-4">
          {myRecusalHistory.length === 0 ? (
            <div className="p-10 rounded-lg border border-neutral-200 text-center text-sm text-neutral-600">
              No recusal or reinstatement requests on record.
            </div>
          ) : (
            myRecusalHistory.map((req) => {
              const match = matchups.find((m) => m.id === req.matchupId);
              const pairing = match ? formatCleanHearingPairing(match, teams) : null;
              const isOriginal = req.originalArbitratorId === currentArb.id;
              const canReinstate =
                isOriginal &&
                [
                  'Recusal Requested',
                  'Recused - Awaiting Replacement',
                  'Replacement Invited',
                  'Replacement Accepted',
                  'Replacement Declined',
                ].includes(req.status);

              return (
                <div
                  key={req.id}
                  className="p-5 rounded-lg border border-neutral-200 bg-white space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-sm font-bold font-serif text-neutral-950">
                      {match?.round} · {match?.chamberName} ({req.seatLabel})
                    </div>
                    <span className="px-2.5 py-0.5 rounded bg-neutral-100 border border-neutral-300 text-xs font-mono font-semibold text-neutral-900">
                      {req.status}
                    </span>
                  </div>

                  {pairing && (
                    <div className="text-xs text-neutral-700">
                      <strong>{pairing.claimantName}</strong> vs{' '}
                      <strong>{pairing.respondentName}</strong> · {match?.scheduledTime}
                    </div>
                  )}

                  <div className="text-xs text-neutral-600">
                    <strong>Reason:</strong> {req.reason}
                  </div>
                  {req.adminDecisionNote && (
                    <div className="text-xs text-neutral-700">
                      <strong>Admin Decision:</strong> {req.adminDecisionNote}
                    </div>
                  )}

                  {canReinstate && (
                    <div className="pt-2">
                      {reinstateReqId === req.id ? (
                        <div className="p-3 rounded border border-neutral-900 bg-neutral-50 space-y-2">
                          <input
                            type="text"
                            value={reinstateNote}
                            onChange={(e) => setReinstateNote(e.target.value)}
                            placeholder="Note for Organising Committee explaining you can now sit..."
                            className="w-full px-3 py-1.5 text-xs border border-neutral-300 rounded bg-white"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                onRequestReinstatement(req.id, currentArb.id, reinstateNote);
                                setReinstateReqId(null);
                                setReinstateNote('');
                              }}
                              className="px-3.5 py-1.5 rounded bg-neutral-950 text-white text-xs font-semibold"
                            >
                              Send Reinstatement Request
                            </button>
                            <button
                              type="button"
                              onClick={() => setReinstateReqId(null)}
                              className="px-3 py-1.5 rounded border border-neutral-300 bg-white text-xs"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setReinstateReqId(req.id);
                            setReinstateNote('');
                          }}
                          className="px-3.5 py-1.5 rounded-md border border-neutral-900 bg-white hover:bg-neutral-50 text-neutral-950 text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>I Can Do It — Request Reinstatement</span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* TAB 3: ROLE-SCOPED ARBITRATOR GUIDE ONLY (NO Admin SOP) */}
      {activeTab === 'guide' && (
        <div className="p-6 sm:p-8 rounded-lg border border-neutral-200 bg-white space-y-6">
          <div className="border-b border-neutral-200 pb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold font-serif text-neutral-950">
                {arbitratorSop?.title || 'Arbitrator Guide'}
              </h2>
              <p className="text-xs text-neutral-600 mt-1">
                {arbitratorSop?.subtitle ||
                  'Official instructions published by the Organising Committee for Arbitrators.'}
              </p>
            </div>
            {arbitratorSop?.pdfDataUrl && arbitratorSop.pdfFileName && (
              <a
                href={arbitratorSop.pdfDataUrl}
                download={arbitratorSop.pdfFileName}
                className="px-3.5 py-2 rounded-md bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Guide PDF</span>
              </a>
            )}
          </div>

          <div className="space-y-5">
            {(arbitratorSop?.sections || []).map((sec) => (
              <div key={sec.id} className="space-y-1.5">
                <h3 className="text-sm font-bold text-neutral-950">{sec.heading}</h3>
                <p className="text-sm text-neutral-700 leading-relaxed whitespace-pre-line">
                  {sec.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      <DocumentModal document={viewingDoc} onClose={() => setViewingDoc(null)} />
    </div>
  );
};
