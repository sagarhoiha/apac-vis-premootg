import React, { useState } from 'react';
import { Team, ConfigurableScoringEngine } from '../types';
import { getDynamicScoreBand } from '../services/scoringConfig';
import {
  Trophy,
  Award,
  Search,
  Download,
  CheckCircle2,
  Shuffle,
} from 'lucide-react';

interface StandingsPageProps {
  teams: Team[];
  scoringEngine?: ConfigurableScoringEngine;
  onSelectTeam?: (team: Team) => void;
}

export const StandingsPage: React.FC<StandingsPageProps> = ({
  teams,
  scoringEngine,
}) => {
  const [activeTab, setActiveTab] = useState<'teams' | 'oralists' | 'elimination'>('teams');
  const [searchQuery, setSearchQuery] = useState('');
  const [oralistFilter, setOralistFilter] = useState<'all' | 'eligible'>('eligible');

  const rankedTeams = [...teams]
    .map((team) => {
      const avg =
        team.averageScorePerArbitrator ||
        (team.averageOralScore ? team.averageOralScore * 2 : 170.0);
      return {
        ...team,
        effectiveAvgPerArb: avg,
      };
    })
    .sort((a, b) => b.effectiveAvgPerArb - a.effectiveAvgPerArb)
    .map((team, idx) => ({
      ...team,
      rank: idx + 1,
      isTop32: idx < 32,
    }));

  const filteredTeams = rankedTeams.filter(
    (t) =>
      t.institution.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.country.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const allOralists = teams
    .flatMap((team) =>
      team.oralists.map((oralist) => {
        const cCount =
          oralist.hearingsArguedAsClaimant ||
          oralist.arguedClaimantCount ||
          (oralist.assignedSide === 'Claimant' || oralist.assignedSide === 'Both' ? 2 : 0);
        const rCount =
          oralist.hearingsArguedAsRespondent ||
          oralist.arguedRespondentCount ||
          (oralist.assignedSide === 'Respondent' || oralist.assignedSide === 'Both' ? 2 : 0);
        const isEligibleForBestOralist =
          cCount >= 1 &&
          rCount >= 1 &&
          !oralist.isLicensedLawyer &&
          !oralist.isPastVisEliminationOralist;
        const score = oralist.averageScore || 85;

        return {
          ...oralist,
          institution: team.institution,
          country: team.country,
          cCount,
          rCount,
          isEligibleForBestOralist,
          score,
          scoreBand: getDynamicScoreBand(score, scoringEngine).label,
        };
      })
    )
    .sort((a, b) => b.score - a.score);

  const filteredOralists = allOralists.filter((o) => {
    const matchesSearch =
      o.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.institution.toLowerCase().includes(searchQuery.toLowerCase());
    if (oralistFilter === 'eligible') {
      return matchesSearch && o.isEligibleForBestOralist;
    }
    return matchesSearch;
  });

  const handleExportCsv = () => {
    const csv =
      'Rank,University,Jurisdiction,Average Per Arbitrator,Total Points\n' +
      filteredTeams
        .map(
          (t, idx) =>
            `${idx + 1},"${t.institution}","${t.country}",${t.effectiveAvgPerArb.toFixed(
              2
            )},${t.totalOralScore || Math.round(t.effectiveAvgPerArb * 4)}`
        )
        .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'APVPM_2027_Standings.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 bg-white">
      {/* Formal Monochrome Header */}
      <div className="border-b-2 border-neutral-900 pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-neutral-500">
            Tabulation &amp; Qualification · Rules 38 &amp; 39
          </p>
          <h1 className="text-3xl sm:text-4xl font-serif font-semibold text-neutral-900 mt-1">
            Standings &amp; Elimination Qualification
          </h1>
          <p className="text-sm text-neutral-600 max-w-2xl mt-2 leading-relaxed">
            Preliminary standings normalize 2- and 3-arbitrator panels using{' '}
            <strong className="text-neutral-900">Average Score Per Arbitrator</strong>. The top 32 universities qualify for the In-Person Elimination Rounds at AIAC Kuala Lumpur.
          </p>
        </div>

        <div className="flex flex-wrap items-center border border-neutral-300 self-start">
          <button
            onClick={() => setActiveTab('teams')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono uppercase tracking-wider transition-colors ${
              activeTab === 'teams'
                ? 'bg-neutral-900 text-white'
                : 'bg-white text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            Universities
          </button>
          <button
            onClick={() => setActiveTab('oralists')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono uppercase tracking-wider border-l border-neutral-300 transition-colors ${
              activeTab === 'oralists'
                ? 'bg-neutral-900 text-white'
                : 'bg-white text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            <Award className="w-3.5 h-3.5" />
            Oralists
          </button>
          <button
            onClick={() => setActiveTab('elimination')}
            className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-mono uppercase tracking-wider border-l border-neutral-300 transition-colors ${
              activeTab === 'elimination'
                ? 'bg-neutral-900 text-white'
                : 'bg-white text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            <Shuffle className="w-3.5 h-3.5" />
            Elimination Protocol
          </button>
        </div>
      </div>

      {/* TAB 1: UNIVERSITIES */}
      {activeTab === 'teams' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-neutral-400" />
              <input
                type="text"
                placeholder="Search university or country..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-3 py-2 text-xs bg-white border border-neutral-300 text-neutral-900 w-full focus:outline-none focus:border-neutral-900"
              />
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-1.5 px-4 py-2 border border-neutral-900 bg-white hover:bg-neutral-900 hover:text-white text-xs font-medium text-neutral-900 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Export Standings CSV
            </button>
          </div>

          <div className="border border-neutral-200 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-50 text-neutral-600 uppercase font-mono text-[11px] tracking-wider border-b border-neutral-200">
                <tr>
                  <th className="py-3.5 px-4">Rank</th>
                  <th className="py-3.5 px-4">University</th>
                  <th className="py-3.5 px-4">Jurisdiction</th>
                  <th className="py-3.5 px-4">Avg / Arbitrator</th>
                  <th className="py-3.5 px-4">Total Oral Points</th>
                  <th className="py-3.5 px-4">Qualification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {filteredTeams.map((team, idx) => (
                  <tr key={team.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-semibold text-neutral-900">
                      #{idx + 1}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-serif font-semibold text-sm text-neutral-900">
                        {team.institution}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-neutral-700">{team.country}</td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-neutral-900">
                      {team.effectiveAvgPerArb.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-neutral-700">
                      {team.totalOralScore || Math.round(team.effectiveAvgPerArb * 4)} pts
                    </td>
                    <td className="py-3.5 px-4">
                      {idx < 32 ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 border border-neutral-900 text-[11px] font-mono text-neutral-900">
                          <CheckCircle2 className="w-3 h-3" /> Qualified R32
                        </span>
                      ) : (
                        <span className="text-[11px] font-mono text-neutral-500">
                          Waitlist #{idx - 31}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: INDIVIDUAL ORALISTS */}
      {activeTab === 'oralists' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1 max-w-md">
              <Search className="w-4 h-4 absolute left-3 top-2.5 text-neutral-400" />
              <input
                type="text"
                placeholder="Search oralist or university..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-3 py-2 text-xs bg-white border border-neutral-300 text-neutral-900 w-full focus:outline-none focus:border-neutral-900"
              />
            </div>

            <div className="flex items-center border border-neutral-300">
              <button
                onClick={() => setOralistFilter('eligible')}
                className={`px-3 py-2 text-xs font-mono ${
                  oralistFilter === 'eligible'
                    ? 'bg-neutral-900 text-white'
                    : 'bg-white text-neutral-700'
                }`}
              >
                Eligible (Both Sides)
              </button>
              <button
                onClick={() => setOralistFilter('all')}
                className={`px-3 py-2 text-xs font-mono border-l border-neutral-300 ${
                  oralistFilter === 'all'
                    ? 'bg-neutral-900 text-white'
                    : 'bg-white text-neutral-700'
                }`}
              >
                All Oralists
              </button>
            </div>
          </div>

          <div className="border border-neutral-200 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-neutral-50 text-neutral-600 uppercase font-mono text-[11px] tracking-wider border-b border-neutral-200">
                <tr>
                  <th className="py-3.5 px-4">Rank</th>
                  <th className="py-3.5 px-4">Oralist</th>
                  <th className="py-3.5 px-4">University</th>
                  <th className="py-3.5 px-4">Sides Argued</th>
                  <th className="py-3.5 px-4">Average Score</th>
                  <th className="py-3.5 px-4">Score Band</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {filteredOralists.map((o, idx) => (
                  <tr key={o.id} className="hover:bg-neutral-50 transition-colors">
                    <td className="py-3.5 px-4 font-mono font-semibold text-neutral-900">
                      #{idx + 1}
                    </td>
                    <td className="py-3.5 px-4 font-serif font-semibold text-sm text-neutral-900">
                      {o.name}
                    </td>
                    <td className="py-3.5 px-4 text-neutral-700">{o.institution}</td>
                    <td className="py-3.5 px-4 font-mono text-neutral-800">
                      {o.cCount}C / {o.rCount}R
                    </td>
                    <td className="py-3.5 px-4 font-mono font-semibold text-neutral-900">
                      {o.score.toFixed(1)}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 border border-neutral-300 bg-neutral-50 font-mono text-[11px] text-neutral-900">
                        {o.scoreBand}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: ELIMINATION PROTOCOL */}
      {activeTab === 'elimination' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="p-6 border border-neutral-200 bg-white space-y-2">
            <p className="text-[11px] font-mono uppercase tracking-widest text-neutral-500">
              Stage 1
            </p>
            <h3 className="text-lg font-serif font-semibold text-neutral-900">
              Round of 32 (AIAC Kuala Lumpur)
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Top 32 universities advance to the in-person knockout rounds. If paired universities met during the General Rounds, Claimant and Respondent sides are swapped; otherwise, sides are drawn by lot.
            </p>
          </div>

          <div className="p-6 border border-neutral-200 bg-white space-y-2">
            <p className="text-[11px] font-mono uppercase tracking-widest text-neutral-500">
              Stage 2
            </p>
            <h3 className="text-lg font-serif font-semibold text-neutral-900">
              Round of 16 through Grand Final
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Each advancing university argues the side opposite to its preceding elimination round where possible, with lot determination where both argued the same side.
            </p>
          </div>

          <div className="p-6 border border-neutral-200 bg-white space-y-2">
            <p className="text-[11px] font-mono uppercase tracking-widest text-neutral-500">
              Stage 3
            </p>
            <h3 className="text-lg font-serif font-semibold text-neutral-900">
              Waitlist Promotion
            </h3>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Qualified universities confirm in-person travel within 7 days of General Rounds results. Any vacated slot passes sequentially to the next highest-ranked university.
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
