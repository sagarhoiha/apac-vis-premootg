import React, { useState } from 'react';
import {
  HearingMatchup,
  Arbitrator,
  Team,
  RecusalWorkflowRequest,
  TribunalSeatPosition,
} from '../../types';
import {
  UserX,
  Search,
  RotateCcw,
  Check,
  X,
  Send,
  Clock,
  ShieldAlert,
  History,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

interface MasterOverridesRecusalsProps {
  matchups: HearingMatchup[];
  setMatchups: React.Dispatch<React.SetStateAction<HearingMatchup[]>>;
  arbitrators: Arbitrator[];
  teams: Team[];
  recusalRequests?: RecusalWorkflowRequest[];
  onAdminAcceptRecusalAndInvite?: (
    requestId: string,
    substituteArbitratorId: string,
    adminNote?: string
  ) => void;
  onAdminDeclineRecusal?: (requestId: string, adminNote?: string) => void;
  onAdminApproveReinstatement?: (requestId: string, adminNote?: string) => void;
  onAdminDeclineReinstatement?: (requestId: string, adminNote?: string) => void;
  onAdminDirectRecusal?: (
    matchupId: string,
    seatPosition: TribunalSeatPosition,
    originalArbitratorId: string,
    substituteArbitratorId: string,
    reason: string,
    seatImmediately: boolean
  ) => void;
  onNotify?: (msg: string) => void;
}

export const MasterOverridesRecusals: React.FC<MasterOverridesRecusalsProps> = ({
  matchups,
  setMatchups,
  arbitrators,
  teams,
  recusalRequests = [],
  onAdminAcceptRecusalAndInvite,
  onAdminDeclineRecusal,
  onAdminApproveReinstatement,
  onAdminDeclineReinstatement,
  onAdminDirectRecusal,
  onNotify,
}) => {
  const [activeTab, setActiveTab] = useState<
    'workflow' | 'conflicts' | 'room-overrides' | 'audit-log'
  >('workflow');
  const [workflowFilter, setWorkflowFilter] = useState<
    'action-required' | 'awaiting-judge' | 'all'
  >('action-required');
  const [searchQuery, setSearchQuery] = useState('');

  // Per-request replacement selection and admin note maps
  const [selectedReplacementByReq, setSelectedReplacementByReq] = useState<
    Record<string, string>
  >({});
  const [adminNoteByReq, setAdminNoteByReq] = useState<Record<string, string>>({});

  // Direct Admin Recusal Modal State
  const [recusalModalData, setRecusalModalData] = useState<{
    matchup: HearingMatchup;
    conflictedArb: Arbitrator;
    position: TribunalSeatPosition;
  } | null>(null);
  const [recusalReason, setRecusalReason] = useState(
    'IBA Orange List 3.1: Academic affiliation or alma mater relationship with delegation university'
  );
  const [substituteArbId, setSubstituteArbId] = useState<string>('');
  const [seatImmediatelyMode, setSeatImmediatelyMode] = useState<boolean>(false);

  // Action-required queue metrics
  const isActionRequired = (status: RecusalWorkflowRequest['status']) =>
    status === 'Recusal Requested' ||
    status === 'Reinstatement Requested' ||
    status === 'Replacement Declined' ||
    status === 'Recused - Awaiting Replacement';

  const actionRequiredCount = recusalRequests.filter((r) =>
    isActionRequired(r.status)
  ).length;
  const awaitingJudgeCount = recusalRequests.filter(
    (r) => r.status === 'Replacement Invited'
  ).length;

  // Conflict detection engine based on university, conflictUniversities & jurisdiction
  const detectConflicts = (match: HearingMatchup) => {
    const cTeam = teams.find((t) => t.id === match.claimantTeamId);
    const rTeam = teams.find((t) => t.id === match.respondentTeamId);
    const presArb = arbitrators.find(
      (a) => a.id === match.tribunal.presidingArbitratorId
    );
    const co1 = arbitrators.find((a) => a.id === match.tribunal.coArbitrator1Id);
    const co2 = arbitrators.find((a) => a.id === match.tribunal.coArbitrator2Id);

    const issues: {
      arb: Arbitrator;
      position: TribunalSeatPosition;
      severity: 'high' | 'medium';
      reason: string;
    }[] = [];

    [
      { arb: presArb, pos: 'presidingArbitratorId' as const },
      { arb: co1, pos: 'coArbitrator1Id' as const },
      { arb: co2, pos: 'coArbitrator2Id' as const },
    ].forEach(({ arb, pos }) => {
      if (!arb) return;

      const hasClaimantDeclaredConflict =
        cTeam &&
        arb.conflictUniversities.some(
          (u) => u.toLowerCase() === cTeam.institution.toLowerCase()
        );
      const hasRespondentDeclaredConflict =
        rTeam &&
        arb.conflictUniversities.some(
          (u) => u.toLowerCase() === rTeam.institution.toLowerCase()
        );

      if (
        hasClaimantDeclaredConflict ||
        (cTeam &&
          (arb.institution?.toLowerCase().includes(cTeam.institution.toLowerCase()) ||
            cTeam.institution
              .toLowerCase()
              .includes(arb.institution?.toLowerCase() || 'xyz')))
      ) {
        issues.push({
          arb,
          position: pos,
          severity: 'high',
          reason: `IBA Red List: Conflict with Claimant (${cTeam?.institution})`,
        });
      } else if (
        hasRespondentDeclaredConflict ||
        (rTeam &&
          (arb.institution?.toLowerCase().includes(rTeam.institution.toLowerCase()) ||
            rTeam.institution
              .toLowerCase()
              .includes(arb.institution?.toLowerCase() || 'xyz')))
      ) {
        issues.push({
          arb,
          position: pos,
          severity: 'high',
          reason: `IBA Red List: Conflict with Respondent (${rTeam?.institution})`,
        });
      } else if (cTeam && arb.jurisdiction.includes(cTeam.country)) {
        issues.push({
          arb,
          position: pos,
          severity: 'medium',
          reason: `IBA Orange List: Same national jurisdiction as Claimant (${cTeam.country})`,
        });
      } else if (rTeam && arb.jurisdiction.includes(rTeam.country)) {
        issues.push({
          arb,
          position: pos,
          severity: 'medium',
          reason: `IBA Orange List: Same national jurisdiction as Respondent (${rTeam.country})`,
        });
      }
    });

    return issues;
  };

  // Helper to rank candidate replacement arbitrators for a matchup (spares first, conflict-free preferred)
  const getCandidateArbitrators = (
    match: HearingMatchup | undefined,
    excludeIds: string[]
  ) => {
    const cTeam = teams.find((t) => t.id === match?.claimantTeamId);
    const rTeam = teams.find((t) => t.id === match?.respondentTeamId);
    const seatedIds = new Set(
      [
        match?.tribunal.presidingArbitratorId,
        match?.tribunal.coArbitrator1Id,
        match?.tribunal.coArbitrator2Id,
        ...excludeIds,
      ].filter(Boolean) as string[]
    );

    return arbitrators
      .filter((a) => !seatedIds.has(a.id))
      .map((a) => {
        const isSpare =
          match?.tribunal.spareArbitrator1Id === a.id ||
          match?.tribunal.spareArbitrator2Id === a.id;
        const hasConflict =
          (cTeam &&
            a.conflictUniversities.some(
              (u) => u.toLowerCase() === cTeam.institution.toLowerCase()
            )) ||
          (rTeam &&
            a.conflictUniversities.some(
              (u) => u.toLowerCase() === rTeam.institution.toLowerCase()
            ));
        return { arb: a, isSpare, hasConflict };
      })
      .sort((a, b) => {
        if (a.hasConflict !== b.hasConflict) return a.hasConflict ? 1 : -1;
        if (a.isSpare !== b.isSpare) return a.isSpare ? -1 : 1;
        return a.arb.name.localeCompare(b.arb.name);
      });
  };

  // Open Direct Recusal Modal
  const handleInitiateRecusal = (
    matchup: HearingMatchup,
    conflictedArb: Arbitrator,
    position: TribunalSeatPosition
  ) => {
    const candidates = getCandidateArbitrators(matchup, [conflictedArb.id]);
    setSubstituteArbId(candidates[0]?.arb.id || arbitrators[0]?.id || '');
    setSeatImmediatelyMode(false);
    setRecusalModalData({ matchup, conflictedArb, position });
  };

  const handleExecuteDirectRecusal = () => {
    if (!recusalModalData) return;
    const { matchup, conflictedArb, position } = recusalModalData;
    const subArb =
      arbitrators.find((a) => a.id === substituteArbId) || arbitrators[0];
    if (!subArb) return;

    if (onAdminDirectRecusal) {
      onAdminDirectRecusal(
        matchup.id,
        position,
        conflictedArb.id,
        subArb.id,
        recusalReason,
        seatImmediatelyMode
      );
    } else {
      setMatchups((prev) =>
        prev.map((m) =>
          m.id === matchup.id
            ? { ...m, tribunal: { ...m.tribunal, [position]: subArb.id } }
            : m
        )
      );
    }

    onNotify?.(
      seatImmediatelyMode
        ? `Master Override: ${conflictedArb.name} recused and ${subArb.name} seated immediately.`
        : `Recusal issued for ${conflictedArb.name}. Bench invitation dispatched to ${subArb.name}.`
    );
    setRecusalModalData(null);
    setActiveTab('workflow');
  };

  const handleOverrideRoom = (matchupId: string, newChamber: string) => {
    setMatchups((prev) =>
      prev.map((m) =>
        m.id === matchupId ? { ...m, chamberName: newChamber } : m
      )
    );
    onNotify?.(`Chamber updated to ${newChamber}`);
  };

  const filteredMatchups = matchups.filter((m) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const cTeam = teams.find((t) => t.id === m.claimantTeamId);
    const rTeam = teams.find((t) => t.id === m.respondentTeamId);
    return (
      m.round.toLowerCase().includes(q) ||
      m.chamberName.toLowerCase().includes(q) ||
      cTeam?.institution.toLowerCase().includes(q) ||
      rTeam?.institution.toLowerCase().includes(q)
    );
  });

  const filteredWorkflows = recusalRequests.filter((req) => {
    if (workflowFilter === 'action-required' && !isActionRequired(req.status))
      return false;
    if (
      workflowFilter === 'awaiting-judge' &&
      req.status !== 'Replacement Invited'
    )
      return false;
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    const m = matchups.find((item) => item.id === req.matchupId);
    return (
      req.originalArbitratorName.toLowerCase().includes(q) ||
      (req.invitedArbitratorName || '').toLowerCase().includes(q) ||
      req.status.toLowerCase().includes(q) ||
      (m?.chamberName || '').toLowerCase().includes(q) ||
      (m?.round || '').toLowerCase().includes(q)
    );
  });

  // Flatten all workflow history items into unified audit trail
  const unifiedAuditLog = recusalRequests
    .flatMap((req) => {
      const m = matchups.find((item) => item.id === req.matchupId);
      return req.history.map((h, idx) => ({
        key: `${req.id}-${idx}`,
        reqId: req.id,
        round: m?.round || 'Hearing',
        chamber: m?.chamberName || req.matchupId,
        seatLabel: req.seatLabel,
        timestamp: h.timestamp,
        actor: h.actor,
        action: h.action,
        note: h.note,
      }));
    })
    .reverse();

  return (
    <div className="flex flex-col h-full bg-white dark:bg-neutral-950 text-black dark:text-white">
      {/* Top Header */}
      <div className="p-3 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50 space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="text-xs font-bold uppercase tracking-wider font-mono flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5" />
            Master Overrides &amp; Recusals
          </div>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black text-white dark:bg-white dark:text-black font-bold">
            Rule 36 Workflow
          </span>
        </div>

        {/* 4-Tab Navigation */}
        <div className="grid grid-cols-4 gap-1 text-[10px] font-medium">
          <button
            onClick={() => setActiveTab('workflow')}
            className={`py-1.5 px-1.5 rounded text-center border transition-all flex items-center justify-center gap-1 ${
              activeTab === 'workflow'
                ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white font-bold'
                : 'border-neutral-200 dark:border-neutral-800 hover:border-black dark:hover:border-white'
            }`}
          >
            <span>Queue</span>
            {actionRequiredCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[9px] font-mono font-bold bg-rose-600 text-white">
                {actionRequiredCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('conflicts')}
            className={`py-1.5 px-1.5 rounded text-center border transition-all ${
              activeTab === 'conflicts'
                ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white font-bold'
                : 'border-neutral-200 dark:border-neutral-800 hover:border-black dark:hover:border-white'
            }`}
          >
            Conflicts
          </button>
          <button
            onClick={() => setActiveTab('room-overrides')}
            className={`py-1.5 px-1.5 rounded text-center border transition-all ${
              activeTab === 'room-overrides'
                ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white font-bold'
                : 'border-neutral-200 dark:border-neutral-800 hover:border-black dark:hover:border-white'
            }`}
          >
            Rooms
          </button>
          <button
            onClick={() => setActiveTab('audit-log')}
            className={`py-1.5 px-1.5 rounded text-center border transition-all ${
              activeTab === 'audit-log'
                ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white font-bold'
                : 'border-neutral-200 dark:border-neutral-800 hover:border-black dark:hover:border-white'
            }`}
          >
            Audit ({unifiedAuditLog.length})
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-neutral-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search judges, hearings, or chambers..."
            className="w-full text-xs pl-8 pr-3 py-1.5 border border-neutral-300 dark:border-neutral-700 rounded bg-white dark:bg-neutral-900"
          />
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-3 space-y-3 text-xs">
        {/* TAB 1: BIDIRECTIONAL RECUSAL, REASSIGNMENT & REINSTATEMENT WORKFLOW QUEUE */}
        {activeTab === 'workflow' && (
          <div className="space-y-3">
            {/* Queue Filter Bar */}
            <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-mono">
              <button
                onClick={() => setWorkflowFilter('action-required')}
                className={`px-2.5 py-1 rounded border font-bold transition-colors ${
                  workflowFilter === 'action-required'
                    ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white'
                    : 'bg-neutral-50 dark:bg-neutral-900 border-neutral-300 dark:border-neutral-700'
                }`}
              >
                Action Required ({actionRequiredCount})
              </button>
              <button
                onClick={() => setWorkflowFilter('awaiting-judge')}
                className={`px-2.5 py-1 rounded border font-bold transition-colors ${
                  workflowFilter === 'awaiting-judge'
                    ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white'
                    : 'bg-neutral-50 dark:bg-neutral-900 border-neutral-300 dark:border-neutral-700'
                }`}
              >
                Awaiting Judge ({awaitingJudgeCount})
              </button>
              <button
                onClick={() => setWorkflowFilter('all')}
                className={`px-2.5 py-1 rounded border font-bold transition-colors ${
                  workflowFilter === 'all'
                    ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white'
                    : 'bg-neutral-50 dark:bg-neutral-900 border-neutral-300 dark:border-neutral-700'
                }`}
              >
                All Workflows ({recusalRequests.length})
              </button>
            </div>

            {filteredWorkflows.length === 0 ? (
              <div className="p-6 text-center rounded border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 text-neutral-500 space-y-1">
                <CheckCircle2 className="w-5 h-5 mx-auto text-neutral-400" />
                <div className="font-bold text-xs text-black dark:text-white">
                  No items in this view
                </div>
                <p className="text-[11px]">
                  When an Arbitrator requests recusal or changes their mind to request reinstatement from their portal, it appears here for your decision.
                </p>
              </div>
            ) : (
              filteredWorkflows.map((req) => {
                const match = matchups.find((m) => m.id === req.matchupId);
                const cTeam = teams.find((t) => t.id === match?.claimantTeamId);
                const rTeam = teams.find((t) => t.id === match?.respondentTeamId);
                const candidates = getCandidateArbitrators(match, [
                  req.originalArbitratorId,
                  ...(req.status === 'Replacement Declined' && req.invitedArbitratorId
                    ? [req.invitedArbitratorId]
                    : []),
                ]);
                const chosenSubId =
                  selectedReplacementByReq[req.id] || candidates[0]?.arb.id || '';
                const noteVal = adminNoteByReq[req.id] || '';

                const isReinstatement = req.status === 'Reinstatement Requested';
                const isRecusalPending = req.status === 'Recusal Requested';
                const needsReplacement =
                  req.status === 'Recusal Requested' ||
                  req.status === 'Replacement Declined' ||
                  req.status === 'Recused - Awaiting Replacement';
                const isAwaitingReplacement = req.status === 'Replacement Invited';

                return (
                  <div
                    key={req.id}
                    className={`p-3.5 rounded-lg border space-y-3 ${
                      isReinstatement
                        ? 'border-2 border-blue-600 dark:border-blue-400 bg-blue-50/40 dark:bg-blue-950/20'
                        : needsReplacement
                        ? 'border-2 border-black dark:border-white bg-neutral-50 dark:bg-neutral-900/60'
                        : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950'
                    }`}
                  >
                    {/* Header Row */}
                    <div className="flex flex-wrap items-start justify-between gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-2">
                      <div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-black text-white dark:bg-white dark:text-black">
                            {match?.round || 'Hearing'}
                          </span>
                          <span className="font-bold text-xs">
                            {match?.chamberName}
                          </span>
                        </div>
                        <div className="text-[10px] font-mono text-neutral-500 mt-0.5 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {match?.scheduledTime} &bull; {req.seatLabel}
                        </div>
                      </div>
                      <span
                        className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                          isReinstatement
                            ? 'bg-blue-600 text-white border-blue-600'
                            : isRecusalPending
                            ? 'bg-amber-400 text-black border-amber-500'
                            : req.status === 'Replacement Declined'
                            ? 'bg-rose-600 text-white border-rose-600'
                            : isAwaitingReplacement
                            ? 'bg-purple-100 text-purple-900 dark:bg-purple-950 dark:text-purple-200 border-purple-400'
                            : 'bg-neutral-200 text-neutral-800 dark:bg-neutral-800 dark:text-neutral-200 border-neutral-400'
                        }`}
                      >
                        {req.status}
                      </span>
                    </div>

                    {/* Teams & Original Judge */}
                    <div className="text-[11px] space-y-1">
                      <div className="text-neutral-600 dark:text-neutral-400">
                        <strong>Matchup:</strong> {cTeam?.institution} (C) vs.{' '}
                        {rTeam?.institution} (R)
                      </div>
                      <div>
                        <strong>Original Arbitrator:</strong>{' '}
                        <span className="font-bold">{req.originalArbitratorName}</span>
                      </div>
                      <div className="p-2 rounded bg-white dark:bg-neutral-950 border border-neutral-200 dark:border-neutral-800 text-[11px]">
                        <span className="text-neutral-500 font-semibold">Recusal Reason: </span>
                        {req.reason}
                      </div>

                      {req.status === 'Replacement Declined' && (
                        <div className="p-2 rounded bg-rose-50 dark:bg-rose-950/30 border border-rose-300 dark:border-rose-800 text-[11px] text-rose-900 dark:text-rose-200 flex items-start gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          <div>
                            <strong>{req.invitedArbitratorName} declined the bench invite:</strong>{' '}
                            {req.replacementResponseNote || 'Unable to sit. Please invite another arbitrator below.'}
                          </div>
                        </div>
                      )}

                      {isReinstatement && (
                        <div className="p-2.5 rounded bg-blue-100/70 dark:bg-blue-950/40 border border-blue-400 dark:border-blue-700 text-[11px] text-blue-950 dark:text-blue-100 space-y-1">
                          <div className="font-bold flex items-center gap-1">
                            <RotateCcw className="w-3.5 h-3.5" />
                            Judge Changed Mind &mdash; Requesting Reinstatement!
                          </div>
                          <div>&ldquo;{req.reinstatementNote}&rdquo;</div>
                          {req.invitedArbitratorName && (
                            <div className="text-[10px] opacity-80">
                              Note: Previously dispatched/seated replacement was{' '}
                              <strong>{req.invitedArbitratorName}</strong> ({req.previousStatusBeforeReinstatement}).
                            </div>
                          )}
                        </div>
                      )}

                      {isAwaitingReplacement && req.invitedArbitratorName && (
                        <div className="p-2 rounded bg-purple-50 dark:bg-purple-950/30 border border-purple-300 dark:border-purple-800 text-[11px] text-purple-950 dark:text-purple-200">
                          <strong>Bench Request Dispatched To:</strong> {req.invitedArbitratorName} &mdash; awaiting their Accept/Decline response in Arbitrator Portal.
                        </div>
                      )}
                    </div>

                    {/* ADMIN ACTION CONTROLS: CASE A — Accept Recusal & Invite Replacement (or Re-invite after Decline) */}
                    {needsReplacement && (
                      <div className="space-y-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
                        <div>
                          <label className="text-[10px] uppercase font-mono font-bold text-neutral-500 block mb-1">
                            Select Replacement Arbitrator to Receive Request:
                          </label>
                          <select
                            value={chosenSubId}
                            onChange={(e) =>
                              setSelectedReplacementByReq((prev) => ({
                                ...prev,
                                [req.id]: e.target.value,
                              }))
                            }
                            className="w-full text-xs p-1.5 border border-neutral-300 dark:border-neutral-700 rounded bg-white dark:bg-neutral-900"
                          >
                            {candidates.map(({ arb, isSpare, hasConflict }) => (
                              <option key={arb.id} value={arb.id}>
                                {isSpare ? '★ [SPARE] ' : ''}
                                {arb.name} ({arb.jurisdiction})
                                {hasConflict ? ' ⚠️ IBA Conflict' : ' ✓ Clear'}
                              </option>
                            ))}
                          </select>
                        </div>

                        <input
                          type="text"
                          value={noteVal}
                          onChange={(e) =>
                            setAdminNoteByReq((prev) => ({
                              ...prev,
                              [req.id]: e.target.value,
                            }))
                          }
                          placeholder="Optional Admin note for original & replacement judges..."
                          className="w-full text-[11px] p-1.5 border border-neutral-300 dark:border-neutral-700 rounded bg-white dark:bg-neutral-900"
                        />

                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          {isRecusalPending && (
                            <button
                              onClick={() => {
                                onAdminDeclineRecusal?.(req.id, noteVal);
                                onNotify?.(
                                  `Declined recusal for ${req.originalArbitratorName}; judge remains seated.`
                                );
                              }}
                              className="px-2.5 py-1.5 rounded border border-neutral-400 dark:border-neutral-600 hover:border-black dark:hover:border-white text-[11px] font-bold flex items-center gap-1"
                            >
                              <X className="w-3 h-3" /> Decline Recusal
                            </button>
                          )}
                          <button
                            onClick={() => {
                              if (!chosenSubId) return;
                              const sub = arbitrators.find((a) => a.id === chosenSubId);
                              onAdminAcceptRecusalAndInvite?.(req.id, chosenSubId, noteVal);
                              onNotify?.(
                                `Recusal accepted. Bench request dispatched to ${sub?.name || 'substitute judge'}.`
                              );
                            }}
                            className="px-3 py-1.5 rounded bg-black hover:bg-neutral-800 text-white dark:bg-white dark:text-black dark:hover:bg-neutral-200 text-[11px] font-bold flex items-center gap-1"
                          >
                            <Send className="w-3 h-3" />
                            {isRecusalPending
                              ? 'Accept Recusal & Invite Judge'
                              : 'Invite Replacement Judge'}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* ADMIN ACTION CONTROLS: CASE B — Original Judge Changed Mind (Reinstatement Request) */}
                    {isReinstatement && (
                      <div className="space-y-2 pt-2 border-t border-blue-200 dark:border-blue-800">
                        <input
                          type="text"
                          value={noteVal}
                          onChange={(e) =>
                            setAdminNoteByReq((prev) => ({
                              ...prev,
                              [req.id]: e.target.value,
                            }))
                          }
                          placeholder="Optional Admin decision note..."
                          className="w-full text-[11px] p-1.5 border border-neutral-300 dark:border-neutral-700 rounded bg-white dark:bg-neutral-900"
                        />
                        <div className="flex flex-wrap items-center justify-end gap-1.5">
                          <button
                            onClick={() => {
                              onAdminDeclineReinstatement?.(req.id, noteVal);
                              onNotify?.(
                                `Declined reinstatement for ${req.originalArbitratorName}. Previous recusal/replacement stands.`
                              );
                            }}
                            className="px-2.5 py-1.5 rounded border border-neutral-400 dark:border-neutral-600 hover:border-black dark:hover:border-white text-[11px] font-bold flex items-center gap-1"
                          >
                            <X className="w-3 h-3" /> Decline Reinstatement
                          </button>
                          <button
                            onClick={() => {
                              onAdminApproveReinstatement?.(req.id, noteVal);
                              onNotify?.(
                                `Approved reinstatement! ${req.originalArbitratorName} restored to ${req.seatLabel}.`
                              );
                            }}
                            className="px-3 py-1.5 rounded bg-black hover:bg-neutral-800 text-white dark:bg-white dark:text-black text-[11px] font-bold flex items-center gap-1"
                          >
                            <Check className="w-3 h-3" /> Approve &amp; Restore Judge
                          </button>
                        </div>
                      </div>
                    )}

                    {/* ADMIN ACTION CONTROLS: CASE C — Awaiting Invited Judge (Allow Re-assign or Emergency Force-Seat) */}
                    {isAwaitingReplacement && (
                      <div className="space-y-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
                        <div className="flex items-center gap-1.5">
                          <select
                            value={chosenSubId}
                            onChange={(e) =>
                              setSelectedReplacementByReq((prev) => ({
                                ...prev,
                                [req.id]: e.target.value,
                              }))
                            }
                            className="flex-1 text-[11px] p-1.5 border border-neutral-300 dark:border-neutral-700 rounded bg-white dark:bg-neutral-900"
                          >
                            {candidates.map(({ arb, isSpare }) => (
                              <option key={arb.id} value={arb.id}>
                                {isSpare ? '★ ' : ''}
                                {arb.name} ({arb.jurisdiction})
                              </option>
                            ))}
                          </select>
                          <button
                            onClick={() => {
                              if (!chosenSubId) return;
                              const sub = arbitrators.find((a) => a.id === chosenSubId);
                              onAdminAcceptRecusalAndInvite?.(
                                req.id,
                                chosenSubId,
                                `Reassigned invitation to ${sub?.name}`
                              );
                              onNotify?.(`Invitation reassigned to ${sub?.name}.`);
                            }}
                            className="px-2.5 py-1.5 rounded border border-black dark:border-white text-[10px] font-bold hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-colors shrink-0"
                          >
                            Invite Another
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Mini Workflow History */}
                    {req.history.length > 0 && (
                      <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 space-y-1">
                        <div className="text-[9px] uppercase font-mono font-bold text-neutral-400">
                          Timeline ({req.history.length})
                        </div>
                        {req.history.slice(-3).map((h, i) => (
                          <div key={i} className="text-[10px] text-neutral-500">
                            <span className="font-mono text-neutral-400">{h.timestamp}</span>{' '}
                            &bull; <strong className="text-neutral-700 dark:text-neutral-300">{h.action}</strong>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* TAB 2: AUTOMATED IBA CONFLICT SCREENER & DIRECT ADMIN RECUSALS */}
        {activeTab === 'conflicts' && (
          <div className="space-y-3">
            <div className="p-2.5 rounded border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900/40 text-[11px] leading-relaxed">
              <strong>Rule 36 Automated Conflict Screener:</strong> Evaluates active tribunals against competing university registrations and flags potential bias under IBA Red &amp; Orange lists.
            </div>

            {filteredMatchups.map((match) => {
              const cTeam = teams.find((t) => t.id === match.claimantTeamId);
              const rTeam = teams.find((t) => t.id === match.respondentTeamId);
              const conflicts = detectConflicts(match);
              const presArb = arbitrators.find(
                (a) => a.id === match.tribunal.presidingArbitratorId
              );
              const co1 = arbitrators.find(
                (a) => a.id === match.tribunal.coArbitrator1Id
              );
              const co2 = arbitrators.find(
                (a) => a.id === match.tribunal.coArbitrator2Id
              );

              return (
                <div
                  key={match.id}
                  className={`p-3 rounded border ${
                    conflicts.length > 0
                      ? 'border-neutral-400 dark:border-neutral-600 bg-neutral-50 dark:bg-neutral-900'
                      : 'border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950'
                  } space-y-2.5`}
                >
                  <div className="flex items-center justify-between border-b border-neutral-200 dark:border-neutral-800 pb-1.5">
                    <span className="font-mono font-bold text-[11px]">
                      {match.round} &bull; {match.chamberName}
                    </span>
                    <span className="font-mono text-[10px] text-neutral-500">
                      {match.scheduledTime}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-neutral-500 text-[10px] block">
                        Claimant:
                      </span>
                      <span className="font-semibold">{cTeam?.institution}</span> ({cTeam?.country})
                    </div>
                    <div>
                      <span className="text-neutral-500 text-[10px] block">
                        Respondent:
                      </span>
                      <span className="font-semibold">{rTeam?.institution}</span> ({rTeam?.country})
                    </div>
                  </div>

                  {/* Tribunal Members & Action */}
                  <div className="space-y-1.5 pt-1">
                    <span className="text-[10px] uppercase font-bold text-neutral-500 block">
                      Tribunal Seating:
                    </span>
                    {[
                      {
                        title: 'Presiding Chair',
                        arb: presArb,
                        pos: 'presidingArbitratorId' as const,
                      },
                      {
                        title: 'Co-Arbitrator 1',
                        arb: co1,
                        pos: 'coArbitrator1Id' as const,
                      },
                      {
                        title: 'Co-Arbitrator 2',
                        arb: co2,
                        pos: 'coArbitrator2Id' as const,
                      },
                    ].map(({ title, arb, pos }) => {
                      const matchConflict = conflicts.find(
                        (c) => c.arb.id === arb?.id
                      );
                      const activeSeatReq = recusalRequests.find(
                        (r) =>
                          r.matchupId === match.id &&
                          r.seatPosition === pos &&
                          r.status !== 'Reinstated' &&
                          r.status !== 'Recusal Declined by Admin' &&
                          r.status !== 'Replacement Accepted'
                      );

                      return (
                        <div
                          key={pos}
                          className="flex items-center justify-between p-1.5 rounded bg-neutral-100 dark:bg-neutral-900 border border-neutral-200 dark:border-neutral-800 text-[11px]"
                        >
                          <div className="truncate pr-2">
                            <span className="text-[10px] text-neutral-500 block">
                              {title}
                            </span>
                            {arb ? (
                              <>
                                <span className="font-bold">{arb.name}</span>
                                <span className="text-neutral-500 text-[10px] ml-1">
                                  ({arb.institution})
                                </span>
                              </>
                            ) : activeSeatReq?.status === 'Replacement Invited' ? (
                              <span className="font-bold text-purple-700 dark:text-purple-400">
                                Pending Invite: {activeSeatReq.invitedArbitratorName}
                              </span>
                            ) : (
                              <span className="font-bold text-rose-600">
                                Seat Open (Needs Replacement)
                              </span>
                            )}
                            {matchConflict && (
                              <span className="block text-[10px] text-amber-600 dark:text-amber-400 font-bold mt-0.5">
                                ⚠️ {matchConflict.reason}
                              </span>
                            )}
                            {activeSeatReq && (
                              <span className="block text-[10px] font-mono text-blue-600 dark:text-blue-400 font-bold mt-0.5">
                                Workflow: {activeSeatReq.status}
                              </span>
                            )}
                          </div>
                          {arb ? (
                            <button
                              onClick={() =>
                                handleInitiateRecusal(match, arb, pos)
                              }
                              className="px-2 py-1 rounded bg-black text-white dark:bg-white dark:text-black hover:opacity-80 text-[10px] font-bold shrink-0 transition-opacity"
                            >
                              Recuse
                            </button>
                          ) : (
                            <button
                              onClick={() => setActiveTab('workflow')}
                              className="px-2 py-1 rounded border border-black dark:border-white text-[10px] font-bold shrink-0"
                            >
                              Open Queue
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* TAB 3: ROOM & BENCH OVERRIDES */}
        {activeTab === 'room-overrides' && (
          <div className="space-y-3">
            <div className="p-2.5 rounded border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900/40 text-[11px]">
              <strong>Master Room &amp; Time Overrides:</strong> Reallocate physical rooms at AIAC Bangunan Sulaiman or adjust virtual Zoom chamber coordinates on the fly.
            </div>

            {filteredMatchups.map((match) => (
              <div
                key={match.id}
                className="p-3 rounded border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 space-y-2"
              >
                <div className="flex justify-between items-center text-[11px] font-bold">
                  <span>{match.round}</span>
                  <span className="font-mono text-neutral-500">
                    {match.scheduledTime}
                  </span>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] uppercase font-bold text-neutral-500 block">
                    Chamber / Courtroom:
                  </label>
                  <select
                    value={match.chamberName}
                    onChange={(e) =>
                      handleOverrideRoom(match.id, e.target.value)
                    }
                    className="w-full text-xs p-1.5 border border-neutral-300 dark:border-neutral-700 rounded bg-white dark:bg-neutral-900"
                  >
                    <option value="Chamber 1 - Maxwell Suite A">
                      Chamber 1 - Maxwell Suite A
                    </option>
                    <option value="Chamber 2 - AIAC Suite">
                      Chamber 2 - AIAC Suite
                    </option>
                    <option value="Chamber 3 - Kuala Lumpur Suite">
                      Chamber 3 - Kuala Lumpur Suite
                    </option>
                    <option value="Chamber 4 - Hearing Room D">
                      Chamber 4 - Hearing Room D
                    </option>
                    <option value="AIAC Courtroom 1 (Bangunan Sulaiman)">
                      AIAC Courtroom 1 (Bangunan Sulaiman)
                    </option>
                    <option value="AIAC Courtroom 2 (Bangunan Sulaiman)">
                      AIAC Courtroom 2 (Bangunan Sulaiman)
                    </option>
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB 4: UNIFIED WORKFLOW AUDIT LOG */}
        {activeTab === 'audit-log' && (
          <div className="space-y-3">
            <div className="p-2.5 rounded border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900/40 text-[11px]">
              <strong>Official Recusal &amp; Reinstatement Audit Trail:</strong> Complete timestamped log of judge recusals, Admin decisions, replacement invitations, acceptances/declines, and reinstatements.
            </div>

            {unifiedAuditLog.length === 0 ? (
              <div className="p-5 text-center text-neutral-500 text-xs">
                No recusal workflow events recorded yet.
              </div>
            ) : (
              unifiedAuditLog.map((entry) => (
                <div
                  key={entry.key}
                  className="p-3 rounded border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 space-y-1"
                >
                  <div className="flex justify-between items-center text-[10px] font-mono text-neutral-500">
                    <span>{entry.reqId}</span>
                    <span>{entry.timestamp}</span>
                  </div>
                  <div className="font-bold text-xs flex items-center gap-1.5">
                    <History className="w-3 h-3 text-neutral-400" />
                    <span>{entry.action}</span>
                  </div>
                  <div className="text-[11px] text-neutral-600 dark:text-neutral-400">
                    {entry.round} &bull; {entry.chamber} ({entry.seatLabel})
                  </div>
                  {entry.note && (
                    <p className="text-[11px] text-neutral-600 dark:text-neutral-400 italic">
                      &ldquo;{entry.note}&rdquo;
                    </p>
                  )}
                  <div className="text-[10px] font-mono text-neutral-500 pt-1 border-t border-neutral-100 dark:border-neutral-800">
                    Actor: {entry.actor}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Direct Recusal Execution Modal */}
      {recusalModalData && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-neutral-900 border-2 border-black dark:border-white p-6 max-w-md w-full space-y-4 shadow-xl text-black dark:text-white">
            <div className="flex items-center gap-2 border-b border-neutral-200 dark:border-neutral-800 pb-3">
              <UserX className="w-5 h-5 text-black dark:text-white" />
              <h3 className="font-serif font-bold text-base">
                Order of Tribunal Recusal &bull; Rule 36
              </h3>
            </div>

            <div className="space-y-3 text-xs">
              <p>
                Recusing{' '}
                <strong>{recusalModalData.conflictedArb.name}</strong> (
                {recusalModalData.conflictedArb.institution}) from hearing:
              </p>
              <div className="p-2 border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-800 font-mono text-[11px]">
                {recusalModalData.matchup.round} &bull;{' '}
                {recusalModalData.matchup.chamberName}
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-neutral-500 block mb-1">
                  Designated Replacement Arbitrator:
                </label>
                <select
                  value={substituteArbId}
                  onChange={(e) => setSubstituteArbId(e.target.value)}
                  className="w-full text-xs p-2 border border-neutral-300 dark:border-neutral-700 rounded bg-white dark:bg-neutral-900"
                >
                  {getCandidateArbitrators(recusalModalData.matchup, [
                    recusalModalData.conflictedArb.id,
                  ]).map(({ arb, isSpare, hasConflict }) => (
                    <option key={arb.id} value={arb.id}>
                      {isSpare ? '★ [SPARE] ' : ''}
                      {arb.name} ({arb.jurisdiction})
                      {hasConflict ? ' ⚠️ IBA Conflict' : ' ✓ Clear'}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-neutral-500 block mb-1">
                  Assignment Dispatch Mode:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setSeatImmediatelyMode(false)}
                    className={`p-2 rounded border text-[11px] font-bold text-left transition-colors ${
                      !seatImmediatelyMode
                        ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white'
                        : 'border-neutral-300 dark:border-neutral-700'
                    }`}
                  >
                    Send Request to Judge
                    <span className="block text-[9px] font-normal opacity-80 mt-0.5">
                      New judge accepts/declines in portal
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setSeatImmediatelyMode(true)}
                    className={`p-2 rounded border text-[11px] font-bold text-left transition-colors ${
                      seatImmediatelyMode
                        ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white'
                        : 'border-neutral-300 dark:border-neutral-700'
                    }`}
                  >
                    Seat Immediately
                    <span className="block text-[9px] font-normal opacity-80 mt-0.5">
                      Master Override (instant swap)
                    </span>
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[10px] uppercase font-bold text-neutral-500 block mb-1">
                  Official Justification &amp; IBA Rule Reference:
                </label>
                <textarea
                  rows={3}
                  value={recusalReason}
                  onChange={(e) => setRecusalReason(e.target.value)}
                  className="w-full text-xs p-2 border border-neutral-300 dark:border-neutral-700 rounded bg-white dark:bg-neutral-900"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-neutral-200 dark:border-neutral-800">
              <button
                onClick={() => setRecusalModalData(null)}
                className="px-3 py-1.5 border border-neutral-300 dark:border-neutral-700 hover:border-black dark:hover:border-white rounded text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleExecuteDirectRecusal}
                className="px-4 py-1.5 bg-black hover:bg-neutral-800 text-white dark:bg-white dark:text-black dark:hover:bg-neutral-200 rounded text-xs font-bold"
              >
                {seatImmediatelyMode
                  ? 'Confirm & Seat Immediately'
                  : 'Confirm & Dispatch Judge Invite'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
