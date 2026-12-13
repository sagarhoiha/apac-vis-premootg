/**
 * APAC Vis Pre-Moot Fully Configurable Scoring Engine
 * Supports Admin-configurable criteria, weights, min/max score scale,
 * editable score bands, and arbitrator disparity alert thresholds.
 */

import {
  ConfigurableScoringEngine,
  ConfigurableScoringCriterion,
  ConfigurableScoreBand,
} from '../types';

export interface ScoreBand {
  min: number;
  max: number;
  label: string;
  description: string;
  colorClass: string;
}

const SCORING_ENGINE_STORAGE_KEY = 'apac_vis_scoring_engine_config_v1';

export const DEFAULT_SCORING_ENGINE: ConfigurableScoringEngine = {
  minScore: 50,
  maxScore: 100,
  disparityThreshold: 15,
  timeLimitPerOralistMinutes: 14,
  rebuttalTimeMinutes: 2,
  totalSideMinutes: 30,
  criteria: [
    {
      id: 'crit-org',
      key: 'organisationAndPrep',
      label: 'Organisation and Preparation',
      maxPoints: 25,
      weight: 1,
      guidance:
        'Clear logical structure, roadmap of submissions, seamless teamwork, and efficient navigation of problem materials.',
    },
    {
      id: 'crit-law',
      key: 'knowledgeFactsLaw',
      label: 'Knowledge of the Facts and the Law',
      maxPoints: 25,
      weight: 1,
      guidance:
        'Command of CISG articles, ICDR rules, Procedural Orders, exhibits, and strict accuracy with facts.',
    },
    {
      id: 'crit-pres',
      key: 'presentationPersuasion',
      label: 'Presentation & Persuasiveness',
      maxPoints: 25,
      weight: 1,
      guidance:
        'Whether the argument is convincing and persuasive regardless of merits; oratory poise and professional demeanor.',
    },
    {
      id: 'crit-qa',
      key: 'handlingQuestions',
      label: 'Handling Arbitrator Questions',
      maxPoints: 25,
      weight: 1,
      guidance:
        'Directness, composure, concession management, and ability to weave answers back into core submissions.',
    },
  ],
  bands: [
    {
      id: 'band-1',
      min: 91,
      max: 100,
      label: 'Excellent',
      description:
        'Championship calibre; seamless synthesis of CISG & ICDR rules, effortless command under questioning, compelling persuasion.',
    },
    {
      id: 'band-2',
      min: 75,
      max: 90,
      label: 'Very Good',
      description:
        'High standard; sound legal authority, direct engagement with arbitrator queries, disciplined presentation and structure.',
    },
    {
      id: 'band-3',
      min: 60,
      max: 74,
      label: 'Good',
      description:
        'Meets general pre-moot expectations; understands the core issues, occasionally hesitant or reliant on prepared notes.',
    },
    {
      id: 'band-4',
      min: 50,
      max: 59,
      label: 'Needs Improvement',
      description:
        'Struggles with factual grounding or legal principles; difficulty addressing arbitrator questions or managing time.',
    },
  ],
};

export function getScoringEngineConfig(): ConfigurableScoringEngine {
  try {
    const raw = localStorage.getItem(SCORING_ENGINE_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ConfigurableScoringEngine>;
      return {
        ...DEFAULT_SCORING_ENGINE,
        ...parsed,
        criteria:
          Array.isArray(parsed.criteria) && parsed.criteria.length > 0
            ? parsed.criteria
            : DEFAULT_SCORING_ENGINE.criteria,
        bands:
          Array.isArray(parsed.bands) && parsed.bands.length > 0
            ? parsed.bands
            : DEFAULT_SCORING_ENGINE.bands,
      };
    }
  } catch {
    // fallback to default
  }
  return { ...DEFAULT_SCORING_ENGINE };
}

export function saveScoringEngineConfig(cfg: ConfigurableScoringEngine): void {
  try {
    localStorage.setItem(SCORING_ENGINE_STORAGE_KEY, JSON.stringify(cfg));
  } catch {
    // ignore storage errors
  }
}

export function resetScoringEngineConfig(): ConfigurableScoringEngine {
  try {
    localStorage.removeItem(SCORING_ENGINE_STORAGE_KEY);
  } catch {
    // ignore
  }
  return { ...DEFAULT_SCORING_ENGINE };
}

/**
 * Calculates weighted total score mapped onto the configured [minScore, maxScore] scale.
 * When all weights = 1 and sum(maxPoints) == maxScore (standard 4x25 = 100), raw sum is preserved directly.
 */
export function calculateDynamicOralistTotal(
  scoresByKey: Record<string, number>,
  engine: ConfigurableScoringEngine
): number {
  const criteria = engine.criteria;
  if (!criteria.length) return engine.minScore;

  const isDirectScale =
    criteria.every((c) => Number(c.weight) === 1) &&
    criteria.reduce((sum, c) => sum + Number(c.maxPoints || 0), 0) === engine.maxScore;

  let computed = 0;
  if (isDirectScale) {
    computed = criteria.reduce((sum, c) => sum + Number(scoresByKey[c.key] ?? 0), 0);
  } else {
    const totalWeightMax = criteria.reduce(
      (sum, c) => sum + Number(c.maxPoints || 0) * Number(c.weight || 1),
      0
    );
    const earnedWeighted = criteria.reduce(
      (sum, c) => sum + Number(scoresByKey[c.key] ?? 0) * Number(c.weight || 1),
      0
    );
    if (totalWeightMax <= 0) return engine.minScore;
    computed = (earnedWeighted / totalWeightMax) * engine.maxScore;
  }

  return Math.round(Math.min(engine.maxScore, Math.max(engine.minScore, computed)));
}

export function getDynamicScoreBand(
  score: number,
  engine?: ConfigurableScoringEngine
): ScoreBand {
  const cfg = engine || getScoringEngineConfig();
  const found = cfg.bands.find((b) => score >= b.min && score <= b.max);
  if (found) {
    return {
      min: found.min,
      max: found.max,
      label: `${found.label} (${found.min}–${found.max})`,
      description: found.description,
      colorClass: 'bg-neutral-100 text-neutral-900 border-neutral-300',
    };
  }
  return {
    min: cfg.minScore,
    max: cfg.maxScore,
    label: `Scored (${cfg.minScore}–${cfg.maxScore})`,
    description: 'Configured competition scoring range',
    colorClass: 'bg-neutral-100 text-neutral-900 border-neutral-300',
  };
}

export function checkDynamicDisparity(
  scores: number[],
  engine?: ConfigurableScoringEngine
): { isDisparity: boolean; gap: number; threshold: number } {
  const threshold = (engine || getScoringEngineConfig()).disparityThreshold || 15;
  if (scores.length < 2) return { isDisparity: false, gap: 0, threshold };
  const min = Math.min(...scores);
  const max = Math.max(...scores);
  const gap = max - min;
  return {
    isDisparity: gap >= threshold,
    gap,
    threshold,
  };
}

// Backwards-compatible exports
export const VIS_MOOT_SCORE_BANDS: ScoreBand[] = DEFAULT_SCORING_ENGINE.bands.map((b) => ({
  min: b.min,
  max: b.max,
  label: `${b.label} (${b.min}-${b.max})`,
  description: b.description,
  colorClass: 'bg-neutral-100 text-neutral-900 border-neutral-300',
}));

export const VIS_RUBRIC_CRITERIA_DEFINITIONS = DEFAULT_SCORING_ENGINE.criteria.map((c) => ({
  key: c.key,
  label: c.label,
  max: c.maxPoints,
  guidance: c.guidance,
}));

export function getScoreBand(score: number): ScoreBand {
  return getDynamicScoreBand(score);
}

export function calculateOralistTotal(criteria: Record<string, number | undefined>): number {
  const clean: Record<string, number> = {};
  Object.entries(criteria).forEach(([k, v]) => {
    clean[k] = typeof v === 'number' ? v : 18;
  });
  return calculateDynamicOralistTotal(clean, getScoringEngineConfig());
}

export function checkArbitratorDisparity(scores: number[]): { isDisparity: boolean; gap: number } {
  const res = checkDynamicDisparity(scores);
  return { isDisparity: res.isDisparity, gap: res.gap };
}

export type { ConfigurableScoringCriterion, ConfigurableScoreBand, ConfigurableScoringEngine };
