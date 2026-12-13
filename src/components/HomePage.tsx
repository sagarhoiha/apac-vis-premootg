import React from 'react';
import {
  Team,
  Arbitrator,
  HearingMatchup,
  TournamentPhase,
  Role,
  SiteHeaderConfig,
} from '../types';
import {
  DEFAULT_SITE_HEADER_CONFIG,
  formatCleanHearingPairing,
} from '../services/platformConfig';
import {
  Calendar,
  Gavel,
  Users,
  Video,
  ShieldCheck,
  FileText,
  ArrowRight,
  Clock,
  MapPin,
} from 'lucide-react';

interface HomePageProps {
  teams: Team[];
  arbitrators: Arbitrator[];
  matchups: HearingMatchup[];
  currentPhase: TournamentPhase;
  activeRole?: Role;
  siteHeaderConfig?: SiteHeaderConfig;
  onNavigate: (tab: string) => void;
  onOpenScoresheet: (matchupId: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  teams,
  arbitrators,
  matchups,
  currentPhase,
  activeRole = 'admin',
  siteHeaderConfig = DEFAULT_SITE_HEADER_CONFIG,
  onNavigate,
  onOpenScoresheet,
}) => {
  const featuredMatch =
    matchups.find((m) => m.status === 'Live Hearing') || matchups[0];
  const featuredPairing = featuredMatch
    ? formatCleanHearingPairing(featuredMatch, teams)
    : null;

  const canAccessScoring = activeRole === 'admin' || activeRole === 'arbitrator';

  const rolePortalMap: Record<Role, { id: string; label: string }> = {
    admin: { id: 'admin', label: 'Open Admin Console' },
    arbitrator: { id: 'arbitrator-portal', label: 'Open Arbitrator Portal' },
    team: { id: 'team-portal', label: 'Open University Team Portal' },
    'zoom-manager': { id: 'zoom-manager-portal', label: 'Open Zoom Manager Portal' },
  };

  const myPortal = rolePortalMap[activeRole] || rolePortalMap.admin;

  return (
    <div className="bg-white text-neutral-950 pb-20">
      {/* Formal Editorial Hero */}
      <section className="border-b border-neutral-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20 space-y-10">
          <div className="max-w-3xl space-y-5">
            <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-neutral-600">
              <span>{siteHeaderConfig.editionTag} Edition</span>
              <span aria-hidden="true">·</span>
              <span>{currentPhase}</span>
              <span aria-hidden="true">·</span>
              <span>{siteHeaderConfig.timezoneDisplay}</span>
            </div>

            <h1 className="text-4xl sm:text-5xl font-bold font-serif tracking-tight text-neutral-950 leading-tight">
              {siteHeaderConfig.competitionName}
            </h1>

            <p className="text-base text-neutral-600 leading-relaxed max-w-2xl">
              {siteHeaderConfig.topBannerText}. Official competition portal for university delegations, sitting arbitrators, Zoom managers, and the Organising Committee.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => onNavigate(myPortal.id)}
                className="px-5 py-2.5 rounded-md bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold transition-colors inline-flex items-center gap-2"
              >
                <span>{myPortal.label}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => onNavigate('register')}
                className="px-5 py-2.5 rounded-md bg-white hover:bg-neutral-50 text-neutral-950 border border-neutral-300 text-xs font-semibold transition-colors"
              >
                Registration
              </button>

              <button
                onClick={() => onNavigate('matchups')}
                className="px-5 py-2.5 rounded-md bg-white hover:bg-neutral-50 text-neutral-950 border border-neutral-300 text-xs font-semibold transition-colors"
              >
                View Schedule
              </button>

              {canAccessScoring && (
                <button
                  onClick={() => onNavigate('scoring')}
                  className="px-5 py-2.5 rounded-md bg-white hover:bg-neutral-50 text-neutral-950 border border-neutral-300 text-xs font-semibold transition-colors"
                >
                  Scoresheet
                </button>
              )}
            </div>
          </div>

          {/* Crisp Monochrome Key Figures */}
          <div className="grid grid-cols-2 md:grid-cols-4 border-t border-neutral-200 pt-8 gap-6">
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-serif text-neutral-950 tabular-nums">
                {teams.length}
              </div>
              <div className="text-xs text-neutral-600 mt-1">Registered University Teams</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-serif text-neutral-950 tabular-nums">
                {arbitrators.length}
              </div>
              <div className="text-xs text-neutral-600 mt-1">Arbitrators Panel</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-serif text-neutral-950 tabular-nums">
                {matchups.length}
              </div>
              <div className="text-xs text-neutral-600 mt-1">Scheduled Hearings</div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-serif text-neutral-950 tabular-nums">
                {siteHeaderConfig.feeDisplay.replace(/^Fee:\s*/i, '')}
              </div>
              <div className="text-xs text-neutral-600 mt-1">Registration Fee</div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 space-y-12">
        {/* Upcoming / Featured Hearing */}
        {featuredMatch && featuredPairing && (
          <section className="space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <h2 className="text-lg font-bold font-serif text-neutral-950">
                Scheduled Hearing Spotlight
              </h2>
              <button
                onClick={() => onNavigate('matchups')}
                className="text-xs font-semibold text-neutral-700 hover:text-neutral-950 inline-flex items-center gap-1"
              >
                <span>Full Schedule</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="p-6 rounded-lg border border-neutral-200 bg-white space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-4">
                <div className="flex items-center gap-3 text-sm text-neutral-800">
                  <span className="font-mono font-semibold uppercase text-neutral-950">
                    {featuredMatch.round}
                  </span>
                  <span aria-hidden="true" className="text-neutral-300">|</span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-neutral-800">
                    <MapPin className="w-4 h-4 text-neutral-500" />
                    {featuredMatch.chamberName}
                  </span>
                </div>
                <div className="inline-flex items-center gap-2 text-base sm:text-lg font-bold font-mono text-neutral-950 tabular-nums">
                  <Clock className="w-4 h-4 text-neutral-700" />
                  <span>{featuredMatch.scheduledTime}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 items-center gap-4">
                <div className="p-4 rounded-md bg-neutral-50 border border-neutral-200">
                  <div className="text-[11px] font-mono uppercase text-neutral-500 mb-1">
                    Claimant
                  </div>
                  <div className="text-base font-bold font-serif text-neutral-950">
                    {featuredPairing.claimantName}
                  </div>
                </div>

                <div className="text-center font-serif italic text-neutral-500 text-sm">
                  versus
                </div>

                <div className="p-4 rounded-md bg-neutral-50 border border-neutral-200">
                  <div className="text-[11px] font-mono uppercase text-neutral-500 mb-1">
                    Respondent
                  </div>
                  <div className="text-base font-bold font-serif text-neutral-950">
                    {featuredPairing.respondentName}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-neutral-100 text-xs text-neutral-600">
                <div>
                  <span className="font-semibold text-neutral-900">Arbitrators: </span>
                  {[
                    arbitrators.find((a) => a.id === featuredMatch.tribunal.presidingArbitratorId)?.name,
                    arbitrators.find((a) => a.id === featuredMatch.tribunal.coArbitrator1Id)?.name,
                    arbitrators.find((a) => a.id === featuredMatch.tribunal.coArbitrator2Id)?.name,
                  ]
                    .filter(Boolean)
                    .join(', ') || 'To be confirmed'}
                </div>

                {canAccessScoring && (
                  <button
                    onClick={() => onOpenScoresheet(featuredMatch.id)}
                    className="px-3.5 py-1.5 rounded-md bg-neutral-950 hover:bg-neutral-800 text-white font-semibold text-xs transition-colors"
                  >
                    Open Scoresheet
                  </button>
                )}
              </div>
            </div>
          </section>
        )}

        {/* Competition Portals Directory (4 Consolidated Roles) */}
        <section className="space-y-4">
          <div className="border-b border-neutral-200 pb-3">
            <h2 className="text-lg font-bold font-serif text-neutral-950">
              Official Competition Portals
            </h2>
            <p className="text-xs text-neutral-600 mt-0.5">
              Access dedicated workspaces by competition role.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {[
              {
                title: 'Organising Committee',
                desc: 'Scheduling, Excel & Google Sheets sync, registrations, scoring configuration, PDFs, SOPs, and documents.',
                icon: ShieldCheck,
                tab: 'admin',
              },
              {
                title: 'Arbitrator Portal',
                desc: 'View assigned hearings, manage recusal and reinstatement requests, submit scoresheets, and read the Arbitrator Guide.',
                icon: Gavel,
                tab: 'arbitrator-portal',
              },
              {
                title: 'University Team Portal',
                desc: 'View hearing pairings, join Zoom sessions, access official letters/receipts/visa letters, and read the Team Guide.',
                icon: Users,
                tab: 'team-portal',
              },
              {
                title: 'Zoom Manager Portal',
                desc: 'Configure the Master Zoom Room Pool, assign or override hearing Zoom hyperlinks, and monitor live rooms.',
                icon: Video,
                tab: 'zoom-manager-portal',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.tab}
                  className="p-5 rounded-lg border border-neutral-200 bg-white flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <Icon className="w-5 h-5 text-neutral-900" />
                    <h3 className="text-base font-bold font-serif text-neutral-950">
                      {card.title}
                    </h3>
                    <p className="text-xs text-neutral-600 leading-relaxed">{card.desc}</p>
                  </div>
                  <button
                    onClick={() => onNavigate(card.tab)}
                    className="text-xs font-semibold text-neutral-950 hover:underline inline-flex items-center gap-1 self-start"
                  >
                    <span>Enter Portal</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Key Competition Dates & Resources */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-6 rounded-lg border border-neutral-200 bg-neutral-50 space-y-3">
            <div className="flex items-center gap-2 text-neutral-950 font-serif font-bold text-base">
              <Calendar className="w-4 h-4" />
              <span>2027 Competition Schedule</span>
            </div>
            <ul className="space-y-2 text-xs text-neutral-700">
              <li className="flex justify-between gap-4 border-b border-neutral-200 pb-2">
                <span className="font-semibold text-neutral-950">General Rounds (Online via Zoom)</span>
                <span className="font-mono text-neutral-600">30–31 Jan &amp; 6–7 Feb 2027</span>
              </li>
              <li className="flex justify-between gap-4 border-b border-neutral-200 pb-2">
                <span className="font-semibold text-neutral-950">Elimination Rounds (AIAC Kuala Lumpur)</span>
                <span className="font-mono text-neutral-600">1–5 March 2027</span>
              </li>
              <li className="flex justify-between gap-4">
                <span className="font-semibold text-neutral-950">Official Timezone</span>
                <span className="font-mono text-neutral-600">{siteHeaderConfig.timezoneDisplay}</span>
              </li>
            </ul>
          </div>

          <div className="p-6 rounded-lg border border-neutral-200 bg-neutral-50 space-y-3 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-neutral-950 font-serif font-bold text-base">
                <FileText className="w-4 h-4" />
                <span>Case Problem &amp; Procedural Orders</span>
              </div>
              <p className="text-xs text-neutral-600 leading-relaxed">
                Download the official Moot Problem, Procedural Order No. 1 (PO1), and Procedural Order No. 2 (PO2) uploaded by the Organising Committee.
              </p>
            </div>
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => onNavigate('case')}
                className="px-4 py-2 rounded-md bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold transition-colors"
              >
                Open Case Documents
              </button>
              <button
                onClick={() => onNavigate('announcements')}
                className="px-4 py-2 rounded-md border border-neutral-300 bg-white hover:bg-neutral-50 text-neutral-950 text-xs font-semibold transition-colors"
              >
                View Bulletins
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
