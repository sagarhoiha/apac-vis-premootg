/**
 * AIAC APAC Vis Pre-Moot 2027
 * Official Appendix 1 Scoring, Rule 38 Disparity & Rule 45 Side-Swap Engine
 * Aligned with 2027 APAC Vis Pre-Moot Handbook (Chairs: Director Example One & Director Example Two)
 */

import { HearingMatchup, ScoreBand, Team, Oralist, ArbitratorScoreSheet } from '../types';

// 1. Appendix 1 Official Score Band Classifier (50 to 100 per oralist)
export function getAppendix1ScoreBand(score: number): ScoreBand {
  if (score >= 91) return 'Excellent (91-100)';
  if (score >= 75) return 'Very good (75-90)';
  if (score >= 60) return 'Good (60-74)';
  return 'Needs improvement (50-59)';
}

// 2. Rule 38 Disparity Detector (Flags gaps of >= 15 points between arbitrators in same room)
export function evaluateHearingDisparity(sheets: ArbitratorScoreSheet[]): {
  hasDisparity: boolean;
  maxClaimantGap: number;
  maxRespondentGap: number;
  message: string;
} {
  if (!sheets || sheets.length < 2) {
    return { 
      hasDisparity: false, 
      maxClaimantGap: 0, 
      maxRespondentGap: 0, 
      message: 'Awaiting multiple arbitrator sheets.' 
    };
  }
  const cScores = sheets.map(s => s.claimantTeamTotal);
  const rScores = sheets.map(s => s.respondentTeamTotal);

  const maxClaimantGap = Math.max(...cScores) - Math.min(...cScores);
  const maxRespondentGap = Math.max(...rScores) - Math.min(...rScores);
  const hasDisparity = maxClaimantGap >= 15 || maxRespondentGap >= 15;

  return {
    hasDisparity,
    maxClaimantGap,
    maxRespondentGap,
    message: hasDisparity
      ? `Rule 38 Alert: Score gap of >=15 pts detected (Claimant gap: ${maxClaimantGap} pts, Respondent gap: ${maxRespondentGap} pts). OC should ask tribunal to review.`
      : 'Scores within Rule 38 consistency threshold (<15 pts gap).',
  };
}

// 3. Rule 38/39 Composite Ranking by AVERAGE SCORE PER ARBITRATOR
// Normalizes rooms running with 2 vs 3 arbitrators
export function rankTeamsByAveragePerArbitrator(teams: Team[], allMatchups: HearingMatchup[]): Team[] {
  const updated = teams.map(team => {
    let totalPoints = 0;
    let arbSheetCount = 0;

    allMatchups.forEach(m => {
      // Exclude knockout rounds from general preliminary ranking
      if (m.round.startsWith('Round of') || m.round.includes('Final')) return;

      if (m.claimantTeamId === team.id) {
        if (m.scoreSheets && m.scoreSheets.length > 0) {
          m.scoreSheets.forEach(s => {
            totalPoints += s.claimantTeamTotal;
            arbSheetCount += 1;
          });
        }
      } else if (m.respondentTeamId === team.id) {
        if (m.scoreSheets && m.scoreSheets.length > 0) {
          m.scoreSheets.forEach(s => {
            totalPoints += s.respondentTeamTotal;
            arbSheetCount += 1;
          });
        }
      }
    });

    const avgPerArb = arbSheetCount > 0 ? totalPoints / arbSheetCount : team.averageScorePerArbitrator || 0;
    return {
      ...team,
      totalOralScore: totalPoints || team.totalOralScore,
      arbitratorSheetsCount: arbSheetCount || (team as any).arbitratorSheetsCount || 0,
      averageScorePerArbitrator: Number(avgPerArb.toFixed(2)),
    };
  });

  return updated
    .sort((a, b) => (b.averageScorePerArbitrator || 0) - (a.averageScorePerArbitrator || 0))
    .map((t, idx) => ({
      ...t,
      rank: idx + 1,
      qualifiedForRoundOf32: idx < 32,
    }));
}

// 4. Rule 29 & 51 Best Individual Oralist Calculator (Must argue >=1 Claimant AND >=1 Respondent)
export function rankEligibleBestOralists(teams: Team[]): (Oralist & { institution: string; teamCode: string })[] {
  const eligible: (Oralist & { institution: string; teamCode: string })[] = [];

  teams.forEach(team => {
    team.oralists.forEach(o => {
      const arguedBothSides = (o.hearingsArguedAsClaimant || (o as any).arguedClaimantCount || 0) >= 1 && 
                              (o.hearingsArguedAsRespondent || (o as any).arguedRespondentCount || 0) >= 1;
      
      // Eligibility guardrails: No licensed lawyers (Rule 25), no past Vis elimination oralists (Rule 26)
      if (arguedBothSides && !o.isLicensedLawyer && !o.isPastVisEliminationOralist) {
        const avg =
          o.individualScores && o.individualScores.length > 0
            ? o.individualScores.reduce((sum, v) => sum + v, 0) / o.individualScores.length
            : o.averageScore || 0;
        eligible.push({
          ...o,
          averageScore: Number(avg.toFixed(2)),
          institution: team.institution,
          teamCode: team.teamCode,
        });
      }
    });
  });

  return eligible.sort((a, b) => (b.averageScore || 0) - (a.averageScore || 0));
}

// 5. Rule 45 Automated Elimination Side-Swapping Engine
export function determineEliminationSidesRule45(
  teamAId: string,
  teamBId: string,
  roundName: 'Round of 32' | 'Round of 16' | 'Quarter-Final' | 'Semi-Final' | 'Grand Final',
  previousMatchups: HearingMatchup[]
): {
  claimantTeamId: string;
  respondentTeamId: string;
  method: NonNullable<HearingMatchup['sideDeterminationMethod']>;
} {
  if (roundName === 'Round of 32') {
    // Check if they met in General Rounds
    const priorMeeting = previousMatchups.find(
      m =>
        (m.claimantTeamId === teamAId && m.respondentTeamId === teamBId) ||
        (m.claimantTeamId === teamBId && m.respondentTeamId === teamAId)
    );
    if (priorMeeting) {
      // Swap sides from General Rounds
      return {
        claimantTeamId: priorMeeting.respondentTeamId,
        respondentTeamId: priorMeeting.claimantTeamId,
        method: 'Swapped from General Round (Rule 45)',
      };
    }
    // Otherwise drawn by lot
    const coin = Math.random() >= 0.5;
    return {
      claimantTeamId: coin ? teamAId : teamBId,
      respondentTeamId: coin ? teamBId : teamAId,
      method: 'Drawn by Lot (Rule 45)',
    };
  }

  // Later elimination rounds: each team takes the side it did not argue last time
  const lastMatchA = [...previousMatchups]
    .reverse()
    .find(m => m.claimantTeamId === teamAId || m.respondentTeamId === teamAId);
  const lastMatchB = [...previousMatchups]
    .reverse()
    .find(m => m.claimantTeamId === teamBId || m.respondentTeamId === teamBId);

  const lastSideA = lastMatchA?.claimantTeamId === teamAId ? 'Claimant' : 'Respondent';
  const lastSideB = lastMatchB?.claimantTeamId === teamBId ? 'Claimant' : 'Respondent';

  if (lastSideA !== lastSideB) {
    return {
      claimantTeamId: lastSideA === 'Respondent' ? teamAId : teamBId,
      respondentTeamId: lastSideA === 'Claimant' ? teamAId : teamBId,
      method: 'Opposite Previous Elim Round (Rule 45)',
    };
  }

  // If both argued the same side in the previous round, draw by lot
  const lot = Math.random() >= 0.5;
  return {
    claimantTeamId: lot ? teamAId : teamBId,
    respondentTeamId: lot ? teamBId : teamAId,
    method: 'Drawn by Lot (Rule 45)',
  };
}
