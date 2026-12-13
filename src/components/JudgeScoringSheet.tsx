import React, { useState, useMemo } from 'react';
import {
  HearingMatchup,
  Team,
  Arbitrator,
  TribunalScoresheet,
  OralistRubricCriteria,
  ConfigurableScoringEngine,
} from '../types';
import {
  getScoringEngineConfig,
  calculateDynamicOralistTotal,
  getDynamicScoreBand,
} from '../services/scoringConfig';
import {
  CheckCircle2,
  FileCheck,
  ArrowLeft,
  PenTool,
  Printer,
  AlertTriangle,
} from 'lucide-react';

interface JudgeScoringSheetProps {
  matchups: HearingMatchup[];
  teams: Team[];
  arbitrators: Arbitrator[];
  scoringEngine?: ConfigurableScoringEngine;
  initialMatchupId?: string;
  onBack: () => void;
  onSubmitScoresheet: (scoresheet: TribunalScoresheet) => void;
}

export const JudgeScoringSheet: React.FC<JudgeScoringSheetProps> = ({
  matchups,
  teams,
  arbitrators,
  scoringEngine: scoringEngineProp,
  initialMatchupId,
  onBack,
  onSubmitScoresheet,
}) => {
  const engine = useMemo(
    () => scoringEngineProp || getScoringEngineConfig(),
    [scoringEngineProp]
  );

  const [selectedMatchupId, setSelectedMatchupId] = useState<string>(
    initialMatchupId || matchups[0]?.id || ''
  );

  const selectedMatch =
    matchups.find((m) => m.id === selectedMatchupId) || matchups[0];
  const claimantTeam = teams.find((t) => t.id === selectedMatch?.claimantTeamId);
  const respondentTeam = teams.find((t) => t.id === selectedMatch?.respondentTeamId);

  const [selectedArbitratorId, setSelectedArbitratorId] = useState<string>(
    selectedMatch?.tribunal.presidingArbitratorId || arbitrators[0]?.id || ''
  );

  const currentArbitrator = arbitrators.find((a) => a.id === selectedArbitratorId);
  const isPresidingChair =
    selectedMatch?.tribunal.presidingArbitratorId === selectedArbitratorId;

  const makeInitialScores = (bias = 0): Record<string, number> => {
    const map: Record<string, number> = {};
    engine.criteria.forEach((c) => {
      const target = Math.min(
        c.maxPoints,
        Math.max(0, Math.round(c.maxPoints * 0.84) + bias)
      );
      map[c.key] = target;
    });
    return map;
  };

  const [c1Scores, setC1Scores] = useState<Record<string, number>>(() =>
    makeInitialScores(1)
  );
  const [c2Scores, setC2Scores] = useState<Record<string, number>>(() =>
    makeInitialScores(0)
  );
  const [r1Scores, setR1Scores] = useState<Record<string, number>>(() =>
    makeInitialScores(0)
  );
  const [r2Scores, setR2Scores] = useState<Record<string, number>>(() =>
    makeInitialScores(1)
  );

  const [claimant1Strengths, setClaimant1Strengths] = useState('');
  const [claimant1Improve, setClaimant1Improve] = useState('');
  const [claimant2Strengths, setClaimant2Strengths] = useState('');
  const [claimant2Improve, setClaimant2Improve] = useState('');
  const [respondent1Strengths, setRespondent1Strengths] = useState('');
  const [respondent1Improve, setRespondent1Improve] = useState('');
  const [respondent2Strengths, setRespondent2Strengths] = useState('');
  const [respondent2Improve, setRespondent2Improve] = useState('');

  const [inventedFactsChecked, setInventedFactsChecked] = useState(true);
  const [spiritNomination, setSpiritNomination] = useState('');
  const [advancingTeamVote, setAdvancingTeamVote] = useState('');
  const [generalNotes, setGeneralNotes] = useState('');
  const [signatureName, setSignatureName] = useState(currentArbitrator?.name || '');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const c1Total = calculateDynamicOralistTotal(c1Scores, engine);
  const c2Total = calculateDynamicOralistTotal(c2Scores, engine);
  const r1Total = calculateDynamicOralistTotal(r1Scores, engine);
  const r2Total = calculateDynamicOralistTotal(r2Scores, engine);

  const claimantTeamTotal = c1Total + c2Total;
  const respondentTeamTotal = r1Total + r2Total;
  const maxTeamTotal = engine.maxScore * 2;

  const oralistScores = [c1Total, c2Total, r1Total, r2Total];
  const spreadGap = Math.max(...oralistScores) - Math.min(...oralistScores);
  const hasSpreadAlert = spreadGap >= engine.disparityThreshold;

  const toLegacyCriteria = (scores: Record<string, number>): OralistRubricCriteria => ({
    organisationAndPrep: scores.organisationAndPrep ?? 20,
    knowledgeFactsLaw: scores.knowledgeFactsLaw ?? 20,
    presentationPersuasion: scores.presentationPersuasion ?? 20,
    handlingQuestions: scores.handlingQuestions ?? 20,
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!signatureName.trim()) {
      setValidationError('Please enter your arbitrator signature name before submitting.');
      return;
    }
    setValidationError(null);

    const scoresheet: TribunalScoresheet = {
      id: `sheet-${selectedMatchupId}-${selectedArbitratorId}-${Date.now()}`,
      matchupId: selectedMatchupId,
      arbitratorId: selectedArbitratorId,
      arbitratorName: currentArbitrator?.name || 'Arbitrator',
      arbitratorRole: isPresidingChair ? 'Presiding Arbitrator' : 'Co-Arbitrator',
      claimantOralist1: {
        oralistId: claimantTeam?.oralists[0]?.id || 'c1',
        oralistName: claimantTeam?.oralists[0]?.name || 'Claimant Oralist 1',
        teamId: claimantTeam?.id || '',
        side: 'Claimant',
        speakerOrder: 1,
        criteria: toLegacyCriteria(c1Scores),
        totalScore: c1Total,
        strengthsNotes: claimant1Strengths,
        areasToImproveNotes: claimant1Improve,
      },
      claimantOralist2: {
        oralistId: claimantTeam?.oralists[1]?.id || 'c2',
        oralistName: claimantTeam?.oralists[1]?.name || 'Claimant Oralist 2',
        teamId: claimantTeam?.id || '',
        side: 'Claimant',
        speakerOrder: 2,
        criteria: toLegacyCriteria(c2Scores),
        totalScore: c2Total,
        strengthsNotes: claimant2Strengths,
        areasToImproveNotes: claimant2Improve,
      },
      respondentOralist1: {
        oralistId: respondentTeam?.oralists[0]?.id || 'r1',
        oralistName: respondentTeam?.oralists[0]?.name || 'Respondent Oralist 1',
        teamId: respondentTeam?.id || '',
        side: 'Respondent',
        speakerOrder: 1,
        criteria: toLegacyCriteria(r1Scores),
        totalScore: r1Total,
        strengthsNotes: respondent1Strengths,
        areasToImproveNotes: respondent1Improve,
      },
      respondentOralist2: {
        oralistId: respondentTeam?.oralists[1]?.id || 'r2',
        oralistName: respondentTeam?.oralists[1]?.name || 'Respondent Oralist 2',
        teamId: respondentTeam?.id || '',
        side: 'Respondent',
        speakerOrder: 2,
        criteria: toLegacyCriteria(r2Scores),
        totalScore: r2Total,
        strengthsNotes: respondent2Strengths,
        areasToImproveNotes: respondent2Improve,
      },
      claimantTotalTeamScore: claimantTeamTotal,
      respondentTotalTeamScore: respondentTeamTotal,
      generalObservations: generalNotes,
      inventedFactsPenalty: !inventedFactsChecked,
      spiritOfPreMootNomination: spiritNomination,
      knockoutAdvancingTeamId: advancingTeamVote || undefined,
      digitalSignature: signatureName,
      submittedAt: new Date().toISOString(),
      verified: true,
    };

    onSubmitScoresheet(scoresheet);
    setIsSubmitted(true);
  };

  const renderCriteriaSliders = (
    scores: Record<string, number>,
    setScores: React.Dispatch<React.SetStateAction<Record<string, number>>>
  ) => (
    <div className="space-y-3">
      {engine.criteria.map((crit) => {
        const val = scores[crit.key] ?? Math.round(crit.maxPoints * 0.8);
        return (
          <div key={crit.id} className="space-y-1">
            <div className="flex items-center justify-between text-xs gap-2">
              <span className="font-medium text-neutral-900">
                {crit.label}
                {crit.weight !== 1 && (
                  <span className="ml-1.5 font-mono text-[10px] text-neutral-500">
                    (x{crit.weight})
                  </span>
                )}
              </span>
              <span className="font-mono font-semibold text-neutral-900 bg-neutral-100 border border-neutral-200 px-2 py-0.5 shrink-0">
                {val} / {crit.maxPoints}
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={crit.maxPoints}
              step={1}
              value={Math.min(crit.maxPoints, Math.max(0, val))}
              onChange={(e) =>
                setScores((prev) => ({
                  ...prev,
                  [crit.key]: Number(e.target.value),
                }))
              }
              className="w-full accent-neutral-900 cursor-pointer h-1.5 bg-neutral-200"
            />
            {crit.guidance && (
              <p className="text-[11px] text-neutral-500">{crit.guidance}</p>
            )}
          </div>
        );
      })}
    </div>
  );

  const renderOralistCard = (
    label: string,
    oralistName: string,
    total: number,
    scores: Record<string, number>,
    setScores: React.Dispatch<React.SetStateAction<Record<string, number>>>,
    strengths: string,
    setStrengths: (v: string) => void,
    improve: string,
    setImprove: (v: string) => void
  ) => {
    const band = getDynamicScoreBand(total, engine);
    return (
      <div className="p-5 bg-neutral-50/50 border border-neutral-200 space-y-4">
        <div className="flex items-start justify-between border-b border-neutral-200 pb-3">
          <div>
            <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">
              {label}
            </span>
            <h4 className="font-serif font-semibold text-base text-neutral-900 mt-0.5">
              {oralistName}
            </h4>
          </div>
          <div className="text-right">
            <span className="text-2xl font-mono font-semibold text-neutral-900">
              {total}
            </span>
            <span className="text-xs font-mono text-neutral-500 ml-1">
              / {engine.maxScore}
            </span>
            <div className="text-[11px] font-mono text-neutral-700 mt-0.5">
              {band.label}
            </div>
          </div>
        </div>

        {renderCriteriaSliders(scores, setScores)}

        <div className="pt-3 border-t border-neutral-200 space-y-2 text-xs">
          <div>
            <label className="font-medium text-neutral-800 block mb-1">
              Strengths
            </label>
            <input
              type="text"
              value={strengths}
              onChange={(e) => setStrengths(e.target.value)}
              placeholder="Optional feedback on strong points..."
              className="w-full px-3 py-1.5 bg-white border border-neutral-300 text-xs text-neutral-900 focus:outline-none focus:border-neutral-900"
            />
          </div>
          <div>
            <label className="font-medium text-neutral-800 block mb-1">
              Areas for Refinement
            </label>
            <input
              type="text"
              value={improve}
              onChange={(e) => setImprove(e.target.value)}
              placeholder="Optional constructive recommendations..."
              className="w-full px-3 py-1.5 bg-white border border-neutral-300 text-xs text-neutral-900 focus:outline-none focus:border-neutral-900"
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 bg-white">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-neutral-700 hover:text-neutral-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Schedule
        </button>

        <span className="text-xs text-neutral-600 font-mono">
          Configured Evaluation Scale: {engine.minScore}–{engine.maxScore} · Disparity Alert ≥ {engine.disparityThreshold} pts
        </span>
      </div>

      {/* Confirmation Banner */}
      {isSubmitted && (
        <div className="p-4 border-2 border-neutral-900 bg-neutral-50 text-neutral-900 flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="space-y-1.5 text-xs">
            <h4 className="font-serif font-semibold text-sm">
              Scoresheet Certified &amp; Recorded
            </h4>
            <p className="text-neutral-700">
              Your evaluations have been saved to the Organising Committee master scoresheet. Claimant Total:{' '}
              <strong className="font-mono">{claimantTeamTotal}</strong> · Respondent Total:{' '}
              <strong className="font-mono">{respondentTeamTotal}</strong>
            </p>
            <div className="flex items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => window.print()}
                className="px-3 py-1.5 bg-neutral-900 text-white font-medium inline-flex items-center gap-1.5 text-xs"
              >
                <Printer className="w-3.5 h-3.5" /> Print Scoresheet
              </button>
              <button
                type="button"
                onClick={() => setIsSubmitted(false)}
                className="text-neutral-900 underline font-medium text-xs"
              >
                Edit Scores
              </button>
            </div>
          </div>
        </div>
      )}

      {validationError && (
        <div className="p-3.5 border border-neutral-900 bg-neutral-50 text-xs text-neutral-900 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{validationError}</span>
        </div>
      )}

      {hasSpreadAlert && (
        <div className="p-3.5 border border-neutral-900 bg-neutral-50 text-neutral-900 text-xs flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>
            <strong>Disparity Notice:</strong> The score spread across oralists is{' '}
            <span className="font-mono font-semibold">{spreadGap} points</span> (≥ {engine.disparityThreshold} pts). Arbitrators are invited to calibrate scoring consistency prior to final submission.
          </span>
        </div>
      )}

      {/* Hearing & Arbitrator Header */}
      <div className="p-6 bg-white border border-neutral-200 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-neutral-200">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-neutral-500">
              Official Hearing Scoresheet · {selectedMatch?.chamberName}
            </p>
            <h1 className="text-2xl font-serif font-semibold text-neutral-900 mt-1">
              Arbitrator Hearing Scoresheet
            </h1>
            <p className="text-xs font-mono text-neutral-600 mt-1">
              {selectedMatch?.round} · {selectedMatch?.scheduledTime}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 block mb-1">
                Hearing
              </label>
              <select
                value={selectedMatchupId}
                onChange={(e) => setSelectedMatchupId(e.target.value)}
                className="text-xs font-medium px-3 py-2 bg-white border border-neutral-300 text-neutral-900"
              >
                {matchups.map((m) => {
                  const cl = teams.find((t) => t.id === m.claimantTeamId);
                  const re = teams.find((t) => t.id === m.respondentTeamId);
                  return (
                    <option key={m.id} value={m.id}>
                      {m.round}: {cl?.institution} vs. {re?.institution}
                    </option>
                  );
                })}
              </select>
            </div>

            <div>
              <label className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 block mb-1">
                Evaluating Arbitrator
              </label>
              <select
                value={selectedArbitratorId}
                onChange={(e) => {
                  setSelectedArbitratorId(e.target.value);
                  const a = arbitrators.find((arb) => arb.id === e.target.value);
                  if (a) setSignatureName(a.name);
                }}
                className="text-xs font-medium px-3 py-2 bg-white border border-neutral-300 text-neutral-900"
              >
                {arbitrators.map((arb) => (
                  <option key={arb.id} value={arb.id}>
                    {arb.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Clean Pairing Summary: Claimant Left vs Respondent Right */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 border border-neutral-900 bg-white flex items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">
                Claimant
              </span>
              <h2 className="text-lg font-serif font-semibold text-neutral-900 mt-0.5">
                {claimantTeam?.institution || 'Claimant University'}
              </h2>
            </div>
            <div className="text-right shrink-0">
              <span className="text-[10px] font-mono uppercase text-neutral-500 block">
                Team Total
              </span>
              <span className="text-2xl font-mono font-semibold text-neutral-900">
                {claimantTeamTotal}
              </span>
              <span className="text-[11px] font-mono text-neutral-500 block">
                / {maxTeamTotal}
              </span>
            </div>
          </div>

          <div className="p-4 border border-neutral-300 bg-neutral-50/60 flex items-center justify-between gap-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">
                Respondent
              </span>
              <h2 className="text-lg font-serif font-semibold text-neutral-900 mt-0.5">
                {respondentTeam?.institution || 'Respondent University'}
              </h2>
            </div>
            <div className="text-right shrink-0">
              <span className="text-[10px] font-mono uppercase text-neutral-500 block">
                Team Total
              </span>
              <span className="text-2xl font-mono font-semibold text-neutral-900">
                {respondentTeamTotal}
              </span>
              <span className="text-[11px] font-mono text-neutral-500 block">
                / {maxTeamTotal}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Scoring Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Claimant Oralists */}
        <div className="p-6 bg-white border border-neutral-200 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3">
            <h3 className="text-sm font-mono uppercase tracking-wider font-semibold text-neutral-900">
              Claimant Oralists — {claimantTeam?.institution}
            </h3>
            <span className="text-xs font-mono text-neutral-500">
              {engine.totalSideMinutes} min total ({engine.timeLimitPerOralistMinutes} min/speaker + {engine.rebuttalTimeMinutes} min rebuttal)
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {renderOralistCard(
              'Claimant Oralist 1',
              claimantTeam?.oralists[0]?.name || 'Claimant Oralist 1',
              c1Total,
              c1Scores,
              setC1Scores,
              claimant1Strengths,
              setClaimant1Strengths,
              claimant1Improve,
              setClaimant1Improve
            )}
            {renderOralistCard(
              'Claimant Oralist 2',
              claimantTeam?.oralists[1]?.name || 'Claimant Oralist 2',
              c2Total,
              c2Scores,
              setC2Scores,
              claimant2Strengths,
              setClaimant2Strengths,
              claimant2Improve,
              setClaimant2Improve
            )}
          </div>
        </div>

        {/* Respondent Oralists */}
        <div className="p-6 bg-white border border-neutral-200 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-3">
            <h3 className="text-sm font-mono uppercase tracking-wider font-semibold text-neutral-900">
              Respondent Oralists — {respondentTeam?.institution}
            </h3>
            <span className="text-xs font-mono text-neutral-500">
              {engine.totalSideMinutes} min total
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {renderOralistCard(
              'Respondent Oralist 1',
              respondentTeam?.oralists[0]?.name || 'Respondent Oralist 1',
              r1Total,
              r1Scores,
              setR1Scores,
              respondent1Strengths,
              setRespondent1Strengths,
              respondent1Improve,
              setRespondent1Improve
            )}
            {renderOralistCard(
              'Respondent Oralist 2',
              respondentTeam?.oralists[1]?.name || 'Respondent Oralist 2',
              r2Total,
              r2Scores,
              setR2Scores,
              respondent2Strengths,
              setRespondent2Strengths,
              respondent2Improve,
              setRespondent2Improve
            )}
          </div>
        </div>

        {/* Certification & Submission */}
        <div className="p-6 bg-white border border-neutral-200 space-y-5">
          <h3 className="text-sm font-mono uppercase tracking-wider font-semibold text-neutral-900 border-b border-neutral-200 pb-3">
            Rule Compliance &amp; Arbitrator Certification
          </h3>

          <label className="flex items-start gap-2.5 p-3.5 border border-neutral-200 bg-neutral-50 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={inventedFactsChecked}
              onChange={(e) => setInventedFactsChecked(e.target.checked)}
              className="mt-0.5 accent-neutral-900"
            />
            <span className="text-neutral-800 leading-relaxed">
              <strong>Factual Integrity Verification:</strong> Both teams adhered to the official Moot Problem, PO1, and PO2 without inventing material facts.
            </span>
          </label>

          {(selectedMatch?.round.startsWith('Round of') ||
            selectedMatch?.round.includes('Final')) && (
            <div className="p-4 border border-neutral-900 bg-neutral-50 space-y-2.5">
              <p className="text-xs font-mono uppercase tracking-wider font-semibold text-neutral-900">
                Elimination Round Advancing Team Vote
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label
                  className={`p-3 border text-xs font-medium cursor-pointer flex items-center gap-2 ${
                    advancingTeamVote === claimantTeam?.id
                      ? 'bg-neutral-900 text-white border-neutral-900'
                      : 'bg-white border-neutral-300 text-neutral-900'
                  }`}
                >
                  <input
                    type="radio"
                    name="advancingVote"
                    value={claimantTeam?.id || ''}
                    checked={advancingTeamVote === claimantTeam?.id}
                    onChange={() => setAdvancingTeamVote(claimantTeam?.id || '')}
                  />
                  <span>Claimant: {claimantTeam?.institution}</span>
                </label>

                <label
                  className={`p-3 border text-xs font-medium cursor-pointer flex items-center gap-2 ${
                    advancingTeamVote === respondentTeam?.id
                      ? 'bg-neutral-900 text-white border-neutral-900'
                      : 'bg-white border-neutral-300 text-neutral-900'
                  }`}
                >
                  <input
                    type="radio"
                    name="advancingVote"
                    value={respondentTeam?.id || ''}
                    checked={advancingTeamVote === respondentTeam?.id}
                    onChange={() => setAdvancingTeamVote(respondentTeam?.id || '')}
                  />
                  <span>Respondent: {respondentTeam?.institution}</span>
                </label>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-neutral-800 block mb-1">
                General Deliberation Notes
              </label>
              <textarea
                rows={3}
                value={generalNotes}
                onChange={(e) => setGeneralNotes(e.target.value)}
                placeholder="Overall feedback notes for oral debriefing..."
                className="w-full p-3 bg-white border border-neutral-300 text-xs text-neutral-900 focus:outline-none focus:border-neutral-900"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-neutral-800 block mb-1">
                Spirit of the Pre-Moot Nomination (Optional)
              </label>
              <input
                type="text"
                value={spiritNomination}
                onChange={(e) => setSpiritNomination(e.target.value)}
                placeholder="Optional university or advocate nomination"
                className="w-full px-3 py-2 bg-white border border-neutral-300 text-xs text-neutral-900 focus:outline-none focus:border-neutral-900"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-neutral-200 items-end">
            <div>
              <label className="text-xs font-medium text-neutral-800 block mb-1">
                Arbitrator Signature Name *
              </label>
              <div className="relative">
                <PenTool className="w-4 h-4 absolute left-3 top-2.5 text-neutral-400" />
                <input
                  type="text"
                  required
                  value={signatureName}
                  onChange={(e) => setSignatureName(e.target.value)}
                  placeholder="Enter full name to certify scoresheet"
                  className="pl-9 pr-3 py-2 w-full text-xs font-medium bg-white border border-neutral-300 text-neutral-900 focus:outline-none focus:border-neutral-900"
                />
              </div>
            </div>

            <div className="flex sm:justify-end">
              <button
                type="submit"
                className="w-full sm:w-auto px-6 py-2.5 bg-neutral-900 hover:bg-neutral-800 text-white font-medium text-xs uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors"
              >
                <FileCheck className="w-4 h-4" />
                <span>Submit Certified Scoresheet</span>
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};
