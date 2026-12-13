import React, { useState } from 'react';
import {
  ConfigurableScoringEngine,
  ConfigurableScoringCriterion,
  ConfigurableScoreBand,
} from '../../types';
import {
  DEFAULT_SCORING_ENGINE,
  saveScoringEngineConfig,
  resetScoringEngineConfig,
} from '../../services/scoringConfig';
import { Plus, Trash2, RotateCcw, Save, CheckCircle2, Sliders } from 'lucide-react';

interface AdminScoringConfiguratorProps {
  scoringEngine: ConfigurableScoringEngine;
  setScoringEngine: React.Dispatch<React.SetStateAction<ConfigurableScoringEngine>>;
  canEdit: boolean;
}

export const AdminScoringConfigurator: React.FC<AdminScoringConfiguratorProps> = ({
  scoringEngine,
  setScoringEngine,
  canEdit,
}) => {
  const [draft, setDraft] = useState<ConfigurableScoringEngine>(scoringEngine);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const showSaved = (msg: string) => {
    setSavedNotice(msg);
    setTimeout(() => setSavedNotice(null), 4000);
  };

  const handleSave = () => {
    if (!canEdit) return;
    saveScoringEngineConfig(draft);
    setScoringEngine(draft);
    showSaved('Scoring Engine configuration saved. Arbitrator scoresheets updated immediately.');
  };

  const handleReset = () => {
    if (!canEdit) return;
    const fresh = resetScoringEngineConfig();
    setDraft(fresh);
    setScoringEngine(fresh);
    showSaved('Scoring Engine restored to default 2027 Vis Pre-Moot standards.');
  };

  const updateCriterion = (
    idx: number,
    patch: Partial<ConfigurableScoringCriterion>
  ) => {
    const updated = draft.criteria.map((c, i) => (i === idx ? { ...c, ...patch } : c));
    setDraft({ ...draft, criteria: updated });
  };

  const addCriterion = () => {
    const id = `crit-${Date.now()}`;
    setDraft({
      ...draft,
      criteria: [
        ...draft.criteria,
        {
          id,
          key: `customCriterion_${draft.criteria.length + 1}`,
          label: 'New Assessment Criterion',
          maxPoints: 20,
          weight: 1,
          guidance: 'Describe what Arbitrators should assess for this criterion.',
        },
      ],
    });
  };

  const removeCriterion = (idx: number) => {
    if (draft.criteria.length <= 1) return;
    setDraft({
      ...draft,
      criteria: draft.criteria.filter((_, i) => i !== idx),
    });
  };

  const updateBand = (idx: number, patch: Partial<ConfigurableScoreBand>) => {
    const updated = draft.bands.map((b, i) => (i === idx ? { ...b, ...patch } : b));
    setDraft({ ...draft, bands: updated });
  };

  const addBand = () => {
    setDraft({
      ...draft,
      bands: [
        ...draft.bands,
        {
          id: `band-${Date.now()}`,
          min: draft.minScore,
          max: Math.min(draft.maxScore, draft.minScore + 10),
          label: 'Custom Band',
          description: 'Descriptor for this score range.',
        },
      ],
    });
  };

  const removeBand = (idx: number) => {
    if (draft.bands.length <= 1) return;
    setDraft({
      ...draft,
      bands: draft.bands.filter((_, i) => i !== idx),
    });
  };

  const totalRawMax = draft.criteria.reduce((s, c) => s + Number(c.maxPoints || 0), 0);
  const totalWeightedMax = draft.criteria.reduce(
    (s, c) => s + Number(c.maxPoints || 0) * Number(c.weight || 1),
    0
  );

  return (
    <div className="space-y-6">
      {/* Header & Save Actions */}
      <div className="bg-white border border-neutral-200 p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-200 pb-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-neutral-500">
              Configurable Scoring Engine
            </p>
            <h3 className="text-xl font-serif font-semibold text-neutral-900 mt-1 flex items-center gap-2">
              <Sliders className="w-5 h-5" />
              Rubric Criteria, Weights, Scale &amp; Score Bands
            </h3>
            <p className="text-sm text-neutral-600 mt-1">
              Every change here directly controls the live Arbitrator Scoresheet, weighted score calculation, band classification, and disparity alerts.
            </p>
          </div>
          {canEdit && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-neutral-300 text-xs font-medium text-neutral-700 hover:border-neutral-900 hover:text-neutral-900"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Defaults
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-neutral-900 text-white text-xs font-medium uppercase tracking-wider hover:bg-neutral-800"
              >
                <Save className="w-3.5 h-3.5" />
                Save Scoring Engine
              </button>
            </div>
          )}
        </div>

        {savedNotice && (
          <div className="mt-4 px-4 py-3 border border-neutral-900 bg-neutral-50 text-xs font-medium text-neutral-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            {savedNotice}
          </div>
        )}

        {/* Scale & Disparity Parameters */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 mt-5">
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
              Min Score
            </label>
            <input
              type="number"
              disabled={!canEdit}
              value={draft.minScore}
              onChange={(e) => setDraft({ ...draft, minScore: Number(e.target.value) })}
              className="w-full px-3 py-2 text-sm font-mono border border-neutral-300 bg-white text-neutral-900"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
              Max Score
            </label>
            <input
              type="number"
              disabled={!canEdit}
              value={draft.maxScore}
              onChange={(e) => setDraft({ ...draft, maxScore: Number(e.target.value) })}
              className="w-full px-3 py-2 text-sm font-mono border border-neutral-300 bg-white text-neutral-900"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
              Disparity Alert (pts)
            </label>
            <input
              type="number"
              disabled={!canEdit}
              value={draft.disparityThreshold}
              onChange={(e) =>
                setDraft({ ...draft, disparityThreshold: Number(e.target.value) })
              }
              className="w-full px-3 py-2 text-sm font-mono border border-neutral-300 bg-white text-neutral-900"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
              Speaker Time (min)
            </label>
            <input
              type="number"
              disabled={!canEdit}
              value={draft.timeLimitPerOralistMinutes}
              onChange={(e) =>
                setDraft({ ...draft, timeLimitPerOralistMinutes: Number(e.target.value) })
              }
              className="w-full px-3 py-2 text-sm font-mono border border-neutral-300 bg-white text-neutral-900"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
              Rebuttal (min)
            </label>
            <input
              type="number"
              disabled={!canEdit}
              value={draft.rebuttalTimeMinutes}
              onChange={(e) =>
                setDraft({ ...draft, rebuttalTimeMinutes: Number(e.target.value) })
              }
              className="w-full px-3 py-2 text-sm font-mono border border-neutral-300 bg-white text-neutral-900"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
              Total Side (min)
            </label>
            <input
              type="number"
              disabled={!canEdit}
              value={draft.totalSideMinutes}
              onChange={(e) =>
                setDraft({ ...draft, totalSideMinutes: Number(e.target.value) })
              }
              className="w-full px-3 py-2 text-sm font-mono border border-neutral-300 bg-white text-neutral-900"
            />
          </div>
        </div>
      </div>

      {/* Rubric Criteria & Weights */}
      <div className="bg-white border border-neutral-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-3">
          <div>
            <h4 className="text-base font-serif font-semibold text-neutral-900">
              Assessment Criteria &amp; Weights
            </h4>
            <p className="text-xs text-neutral-600 mt-0.5 font-mono">
              Raw max sum: {totalRawMax} pts · Weighted max sum: {totalWeightedMax.toFixed(1)} pts → normalized onto {draft.minScore}–{draft.maxScore} scale
            </p>
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={addCriterion}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-neutral-900 text-xs font-medium text-neutral-900 hover:bg-neutral-900 hover:text-white transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Criterion
            </button>
          )}
        </div>

        <div className="space-y-3">
          {draft.criteria.map((c, idx) => (
            <div
              key={c.id}
              className="border border-neutral-200 p-4 grid grid-cols-1 lg:grid-cols-12 gap-3 items-start"
            >
              <div className="lg:col-span-4">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-neutral-500 mb-1">
                  Criterion Label
                </label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={c.label}
                  onChange={(e) => updateCriterion(idx, { label: e.target.value })}
                  className="w-full px-3 py-2 text-xs font-medium border border-neutral-300 bg-white text-neutral-900"
                />
              </div>

              <div className="lg:col-span-2">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-neutral-500 mb-1">
                  Max Points
                </label>
                <input
                  type="number"
                  min={1}
                  disabled={!canEdit}
                  value={c.maxPoints}
                  onChange={(e) =>
                    updateCriterion(idx, { maxPoints: Math.max(1, Number(e.target.value)) })
                  }
                  className="w-full px-3 py-2 text-xs font-mono border border-neutral-300 bg-white text-neutral-900"
                />
              </div>

              <div className="lg:col-span-2">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-neutral-500 mb-1">
                  Weight (x)
                </label>
                <input
                  type="number"
                  step="0.1"
                  min={0.1}
                  disabled={!canEdit}
                  value={c.weight}
                  onChange={(e) =>
                    updateCriterion(idx, { weight: Math.max(0.1, Number(e.target.value)) })
                  }
                  className="w-full px-3 py-2 text-xs font-mono border border-neutral-300 bg-white text-neutral-900"
                />
              </div>

              <div className="lg:col-span-3">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-neutral-500 mb-1">
                  Arbitrator Guidance
                </label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={c.guidance}
                  onChange={(e) => updateCriterion(idx, { guidance: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-700"
                />
              </div>

              <div className="lg:col-span-1 flex justify-end pt-5">
                {canEdit && (
                  <button
                    type="button"
                    disabled={draft.criteria.length <= 1}
                    onClick={() => removeCriterion(idx)}
                    className="p-2 border border-neutral-300 text-neutral-600 hover:border-neutral-900 hover:text-neutral-900 disabled:opacity-30"
                    title="Remove criterion"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Score Band Labels & Ranges */}
      <div className="bg-white border border-neutral-200 p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-3">
          <div>
            <h4 className="text-base font-serif font-semibold text-neutral-900">
              Score Band Definitions &amp; Labels
            </h4>
            <p className="text-xs text-neutral-600 mt-0.5">
              Displayed live beside each oralist total on the Arbitrator Scoresheet.
            </p>
          </div>
          {canEdit && (
            <button
              type="button"
              onClick={addBand}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-neutral-900 text-xs font-medium text-neutral-900 hover:bg-neutral-900 hover:text-white transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Band
            </button>
          )}
        </div>

        <div className="space-y-3">
          {draft.bands.map((band, idx) => (
            <div
              key={band.id}
              className="border border-neutral-200 p-4 grid grid-cols-1 lg:grid-cols-12 gap-3 items-start"
            >
              <div className="lg:col-span-3">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-neutral-500 mb-1">
                  Band Label
                </label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={band.label}
                  onChange={(e) => updateBand(idx, { label: e.target.value })}
                  className="w-full px-3 py-2 text-xs font-medium border border-neutral-300 bg-white text-neutral-900"
                />
              </div>

              <div className="lg:col-span-2">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-neutral-500 mb-1">
                  Min
                </label>
                <input
                  type="number"
                  disabled={!canEdit}
                  value={band.min}
                  onChange={(e) => updateBand(idx, { min: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-xs font-mono border border-neutral-300 bg-white text-neutral-900"
                />
              </div>

              <div className="lg:col-span-2">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-neutral-500 mb-1">
                  Max
                </label>
                <input
                  type="number"
                  disabled={!canEdit}
                  value={band.max}
                  onChange={(e) => updateBand(idx, { max: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-xs font-mono border border-neutral-300 bg-white text-neutral-900"
                />
              </div>

              <div className="lg:col-span-4">
                <label className="block text-[10px] font-mono uppercase tracking-wider text-neutral-500 mb-1">
                  Descriptor
                </label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={band.description}
                  onChange={(e) => updateBand(idx, { description: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-700"
                />
              </div>

              <div className="lg:col-span-1 flex justify-end pt-5">
                {canEdit && (
                  <button
                    type="button"
                    disabled={draft.bands.length <= 1}
                    onClick={() => removeBand(idx)}
                    className="p-2 border border-neutral-300 text-neutral-600 hover:border-neutral-900 hover:text-neutral-900 disabled:opacity-30"
                    title="Remove band"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Reference note */}
        <p className="text-[11px] font-mono text-neutral-500 pt-2">
          Default benchmark: {DEFAULT_SCORING_ENGINE.minScore}–{DEFAULT_SCORING_ENGINE.maxScore} scale across {DEFAULT_SCORING_ENGINE.criteria.length} criteria with {DEFAULT_SCORING_ENGINE.disparityThreshold}-point disparity alert.
        </p>
      </div>
    </div>
  );
};
