import React, { useState, useEffect } from 'react';
import {
  Team,
  HearingMatchup,
  Arbitrator,
  ZoomRoomPoolItem,
  RoleSopDocument,
  TournamentPhase,
  CompetitionAccessSettings,
  CertificateRequest,
  AuthSessionUser,
} from '../../types';
import {
  formatCleanHearingPairing,
  resolveHearingZoomInfo,
} from '../../services/platformConfig';
import {
  generateConfirmationLetter,
  generateOfficialInvoice,
  generatePaymentReceipt,
  generateVisaLetter,
  generateConfigurableParticipationCertificate,
  DocumentMeta,
} from '../../services/documentGenerator';
import { DocumentModal } from '../DocumentModal';
import {
  Calendar,
  MapPin,
  Clock,
  Video,
  ExternalLink,
  Copy,
  Check,
  FileText,
  Upload,
  Plane,
  MessageSquare,
  Download,
  BookOpen,
  Users,
  Award,
  Lock,
  CheckCircle2,
  Send,
  UserCheck,
} from 'lucide-react';

interface TeamPortalProps {
  teams: Team[];
  matchups: HearingMatchup[];
  arbitrators: Arbitrator[];
  zoomRooms: ZoomRoomPoolItem[];
  teamSop?: RoleSopDocument;
  selectedTeamId?: string;
  currentPhase?: TournamentPhase;
  accessSettings?: CompetitionAccessSettings;
  certificateRequests?: CertificateRequest[];
  currentUser?: AuthSessionUser | null;
  onRequestCertificates?: (request: CertificateRequest) => void;
  onUpdateTeam?: (team: Team) => void;
  onNavigate?: (tab: string) => void;
}

export const TeamPortal: React.FC<TeamPortalProps> = ({
  teams,
  matchups,
  arbitrators,
  zoomRooms,
  teamSop,
  selectedTeamId: initialTeamId,
  currentPhase = 'General Rounds (Online)',
  accessSettings,
  certificateRequests = [],
  currentUser,
  onRequestCertificates,
  onUpdateTeam,
  onNavigate,
}) => {
  const lockedTeamId =
    currentUser && !currentUser.isDemo && currentUser.linkedTeamId
      ? currentUser.linkedTeamId
      : undefined;

  const [selectedTeamId, setSelectedTeamId] = useState<string>(
    lockedTeamId || currentUser?.linkedTeamId || initialTeamId || teams[0]?.id || ''
  );

  useEffect(() => {
    if (lockedTeamId) {
      setSelectedTeamId(lockedTeamId);
    } else if (currentUser?.linkedTeamId) {
      setSelectedTeamId(currentUser.linkedTeamId);
    } else if (initialTeamId) {
      setSelectedTeamId(initialTeamId);
    }
  }, [lockedTeamId, currentUser?.linkedTeamId, initialTeamId]);

  const [activeTab, setActiveTab] = useState<'schedule' | 'documents' | 'certificates' | 'guide'>(
    'schedule'
  );
  const [viewingDoc, setViewingDoc] = useState<DocumentMeta | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Payment proof form
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [txRef, setTxRef] = useState('');
  const [txAmount, setTxAmount] = useState(780);
  const [txMethod, setTxMethod] = useState<
    'Bank Wire / Telegraphic Transfer' | 'PayPal' | 'University Direct Transfer'
  >('Bank Wire / Telegraphic Transfer');

  // Visa letter modal
  const [showVisaForm, setShowVisaForm] = useState(false);
  const [visaDelegates, setVisaDelegates] = useState('');

  // Certificate Request Form selection state
  const [selectedCertMemberIds, setSelectedCertMemberIds] = useState<string[]>([]);
  const [customCertNames, setCustomCertNames] = useState<Record<string, string>>({});

  const currentTeam = teams.find((t) => t.id === selectedTeamId) || teams[0];

  useEffect(() => {
    if (currentTeam) {
      setSelectedCertMemberIds((currentTeam.oralists || []).map((o) => o.id));
      const initialNames: Record<string, string> = {};
      for (const o of currentTeam.oralists || []) {
        initialNames[o.id] = o.name;
      }
      setCustomCertNames(initialNames);
    }
  }, [currentTeam?.id]);

  const myMatchups = matchups.filter(
    (m) =>
      m.isPublished !== false &&
      (m.claimantTeamId === currentTeam?.id || m.respondentTeamId === currentTeam?.id)
  );

  const isFullyAccredited =
    (currentTeam?.status === 'Active' || currentTeam?.status === 'Confirmed') &&
    currentTeam?.paymentStatus !== 'Balance Outstanding' &&
    currentTeam?.paymentStatus !== 'Awaiting Invoice' &&
    currentTeam?.paymentStatus !== 'Invoice Issued / Unpaid' &&
    currentTeam?.paymentStatus !== 'Payment Proof Submitted';

  const isIndividualMemberOnly = currentUser?.role === 'team_member';
  const isPrimaryContact = !isIndividualMemberOnly; // team_primary, admin, or demo primary

  const certificatesUnlocked =
    currentPhase === 'Awards & Close-out' ||
    Boolean(accessSettings?.certificateRequestsManualOverride);

  const teamCertRequests = certificateRequests.filter((r) => r.teamId === currentTeam?.id);

  // Flatten all released certificates belonging to this team (or specifically to the logged-in member)
  const latestCertRequest = teamCertRequests[0];

  const handleCopy = (key: string, val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTeam || !txRef.trim()) return;
    const updated: Team = {
      ...currentTeam,
      status: 'Payment Proof Submitted',
      paymentStatus: 'Payment Proof Submitted',
      amountReceivedHKD: txAmount,
      paymentProof: {
        transactionRef: txRef.trim(),
        paymentMethod: txMethod,
        amountHKD: txAmount,
        paymentDate: new Date().toISOString().slice(0, 10),
        payerName: currentTeam.institution,
        submittedAt: new Date().toISOString().slice(0, 10),
      },
    };
    onUpdateTeam?.(updated);
    setShowPaymentForm(false);
    setTxRef('');
    setStatusMessage(
      'Payment proof submitted to the Organising Committee for verification. Individual team member credentials unlock once officially accepted.'
    );
    setTimeout(() => setStatusMessage(null), 5000);
  };

  const handleOpenVisa = () => {
    if (!currentTeam) return;
    setVisaDelegates(
      (currentTeam.oralists || [])
        .map(
          (o) =>
            `${o.name} | ${o.assignedSide} Counsel | ${o.passportNumber || 'PASSPORT-ON-FILE'}`
        )
        .join('\n')
    );
    setShowVisaForm(true);
  };

  const handleGenerateVisa = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTeam) return;
    setShowVisaForm(false);
    setViewingDoc(generateVisaLetter(currentTeam, visaDelegates));
  };

  const openSavedOrGeneratedDoc = (type: 'letter' | 'invoice' | 'receipt') => {
    if (!currentTeam) return;
    const typeLabel =
      type === 'letter'
        ? 'Confirmation Letter'
        : type === 'invoice'
        ? 'Official Invoice'
        : 'Payment Receipt';
    const saved = currentTeam.generatedDocs?.find((d) => d.type === typeLabel);
    if (saved?.contentData?.htmlContent) {
      setViewingDoc({
        title: saved.title,
        docNumber: saved.docNumber,
        date: saved.issuedDate,
        recipientName: saved.recipientName,
        recipientInstitution: saved.recipientInstitution,
        htmlContent: saved.contentData.htmlContent,
      });
      return;
    }
    if (type === 'letter') setViewingDoc(generateConfirmationLetter(currentTeam));
    else if (type === 'invoice') setViewingDoc(generateOfficialInvoice(currentTeam));
    else setViewingDoc(generatePaymentReceipt(currentTeam));
  };

  const handleSubmitCertificateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentTeam || !onRequestCertificates || selectedCertMemberIds.length === 0) return;

    const membersToRequest = (currentTeam.oralists || []).filter((o) =>
      selectedCertMemberIds.includes(o.id)
    );
    if (membersToRequest.length === 0) return;

    const req: CertificateRequest = {
      id: `cert-req-${Date.now()}`,
      teamId: currentTeam.id,
      teamCode: currentTeam.teamCode,
      universityName: currentTeam.institution,
      country: currentTeam.country,
      requestedByName: currentUser?.displayName || currentTeam.contactPersonName,
      requestedByEmail: currentUser?.email || currentTeam.contactPersonEmail,
      requestedAt: new Date().toISOString().slice(0, 10),
      status: 'Pending',
      items: membersToRequest.map((m) => ({
        memberId: m.id,
        memberName: (customCertNames[m.id] || m.name).trim(),
        memberEmail: m.email || currentTeam.contactPersonEmail,
        memberRole:
          m.assignedSide && m.assignedSide !== 'Non-Arguing Member'
            ? `${m.assignedSide} Counsel`
            : 'Team Member',
        stageLabel: currentTeam.highestStageReached || 'General Rounds Participant',
        releaseStatus: 'Pending',
      })),
    };

    onRequestCertificates(req);
    setStatusMessage(
      `Certificate of Participation request submitted for ${membersToRequest.length} team member(s). Once released by the Organising Committee, individual certificates will appear below for download.`
    );
    setTimeout(() => setStatusMessage(null), 5000);
  };

  const handleOpenReleasedCertificate = (item: CertificateRequest['items'][number]) => {
    if (!currentTeam) return;
    if (item.htmlContent) {
      setViewingDoc({
        title: `Certificate of Participation - ${item.memberName}`,
        documentType: 'Team Stage & Participation Certificate',
        docNumber: item.serialNumber || `CERT-${currentTeam.teamCode}`,
        date: item.releasedAt || new Date().toLocaleDateString('en-GB'),
        recipientName: item.memberName,
        recipientInstitution: currentTeam.institution,
        htmlContent: item.htmlContent,
      });
      return;
    }
    setViewingDoc(
      generateConfigurableParticipationCertificate(
        currentTeam,
        {
          id: item.memberId,
          name: item.memberName,
          email: item.memberEmail,
          roleTitle: item.memberRole,
        },
        {
          memberRole: item.memberRole,
          stageLabel: item.stageLabel,
          serialNumber: item.serialNumber,
          issueDate: item.releasedAt,
        }
      )
    );
  };

  if (!currentTeam) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12 text-center text-sm text-neutral-600">
        No registered University Teams available.
      </div>
    );
  }

  const effectivePolicy =
    currentTeam.memberAccessOverride === 'all_members' ||
    currentTeam.memberAccessOverride === 'primary_only'
      ? currentTeam.memberAccessOverride
      : accessSettings?.globalTeamMemberAccess || 'all_members';

  const releasedCertCount = latestCertRequest
    ? latestCertRequest.items.filter((i) => i.releaseStatus === 'Released').length
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 bg-white text-neutral-950">
      {/* Clean Monochrome Legal Header */}
      <div className="border-b border-neutral-200 pb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono uppercase tracking-wider text-neutral-500">
            <span>University Team Portal</span>
            {currentUser && (
              <>
                <span aria-hidden="true">·</span>
                <span className="inline-flex items-center gap-1 text-neutral-900 font-semibold">
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>
                    {currentUser.displayName} (
                    {currentUser.role === 'team_primary'
                      ? 'Primary Member'
                      : currentUser.role === 'team_member'
                      ? 'Individual Member'
                      : 'Preview'}
                    )
                  </span>
                </span>
              </>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-neutral-950">
            {currentTeam.institution}
          </h1>
          <div className="flex flex-wrap items-center gap-2 text-xs text-neutral-600">
            <span>Primary Contact: {currentTeam.contactPersonName}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{currentTeam.contactPersonEmail}</span>
            <span aria-hidden="true">·</span>
            <span className="font-semibold text-neutral-900">
              Status: {currentTeam.status}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!lockedTeamId && (
            <div className="min-w-[240px]">
              <label className="block text-[10px] font-mono uppercase text-neutral-500 mb-1">
                Select University Team
              </label>
              <select
                value={selectedTeamId}
                onChange={(e) => setSelectedTeamId(e.target.value)}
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

          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate('chat')}
              className="mt-4 md:mt-0 px-3.5 py-2 rounded-md border border-neutral-900 bg-white hover:bg-neutral-50 text-neutral-950 text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Team Helpdesk</span>
            </button>
          )}
        </div>
      </div>

      {statusMessage && (
        <div className="p-4 rounded-md border border-neutral-900 bg-neutral-50 text-xs font-medium text-neutral-950">
          {statusMessage}
        </div>
      )}

      {/* Portal Tabs */}
      <div className="flex items-center gap-2 border-b border-neutral-200 overflow-x-auto">
        {[
          { id: 'schedule' as const, label: `My Hearing Schedule (${myMatchups.length})`, icon: Calendar },
          { id: 'documents' as const, label: 'Accreditation, Roster & Documents', icon: FileText },
          {
            id: 'certificates' as const,
            label:
              releasedCertCount > 0
                ? `Certificates of Participation (${releasedCertCount} Released)`
                : 'Certificates of Participation',
            icon: Award,
          },
          { id: 'guide' as const, label: 'University Team Guide', icon: BookOpen },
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

      {/* TAB 1: TEAM HEARING SCHEDULE */}
      {activeTab === 'schedule' && (
        <div className="space-y-5">
          {myMatchups.length === 0 ? (
            <div className="p-10 rounded-lg border border-neutral-200 text-center text-sm text-neutral-600">
              No hearings have been published for {currentTeam.institution} yet.
            </div>
          ) : (
            myMatchups.map((m) => {
              const pairing = formatCleanHearingPairing(m, teams, currentTeam.id);
              const zoomInfo = resolveHearingZoomInfo(m, zoomRooms);
              const presiding = arbitrators.find((a) => a.id === m.tribunal.presidingArbitratorId);
              const co1 = arbitrators.find((a) => a.id === m.tribunal.coArbitrator1Id);
              const co2 = arbitrators.find((a) => a.id === m.tribunal.coArbitrator2Id);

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
                      <Clock className="w-5 h-5 text-neutral-700 shrink-0" />
                      <span>{m.scheduledTime}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                    <div className="lg:col-span-7 p-4 rounded-md bg-neutral-50 border border-neutral-200 flex items-center">
                      <div className="w-full grid grid-cols-1 sm:grid-cols-[1fr_auto_1fr] items-center gap-3">
                        <div className="space-y-0.5">
                          <div className="text-[11px] font-mono uppercase text-neutral-500">
                            Claimant
                          </div>
                          <div
                            className={`text-base font-serif ${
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
                            className={`text-base font-serif ${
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
                      {zoomInfo.meetingId && (
                        <>
                          <span>·</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(`${m.id}-id`, zoomInfo.meetingId)}
                            className="inline-flex items-center gap-1 hover:text-neutral-950"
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
                          <span>·</span>
                          <button
                            type="button"
                            onClick={() => handleCopy(`${m.id}-pw`, zoomInfo.passcode)}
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

                    {isFullyAccredited && zoomInfo.joinUrl ? (
                      <a
                        href={zoomInfo.joinUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 rounded-md bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                      >
                        <Video className="w-3.5 h-3.5" />
                        <span>Join Zoom Session</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-xs text-neutral-500">
                        Zoom access unlocks once fee settlement is verified.
                      </span>
                    )}
                  </div>
                </article>
              );
            })
          )}
        </div>
      )}

      {/* TAB 2: ACCREDITATION, DOCUMENTS & ROSTER */}
      {activeTab === 'documents' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 space-y-6">
            <div className="p-6 rounded-lg border border-neutral-200 bg-white space-y-4">
              <h2 className="text-lg font-bold font-serif text-neutral-950">
                Official Competition Documents
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => openSavedOrGeneratedDoc('letter')}
                  className="p-4 rounded-md border border-neutral-200 hover:border-neutral-950 text-left space-y-1 transition-colors"
                >
                  <div className="text-xs font-bold text-neutral-950">Confirmation Letter</div>
                  <div className="text-[11px] text-neutral-600">View or print official confirmation</div>
                </button>
                <button
                  type="button"
                  onClick={() => openSavedOrGeneratedDoc('invoice')}
                  className="p-4 rounded-md border border-neutral-200 hover:border-neutral-950 text-left space-y-1 transition-colors"
                >
                  <div className="text-xs font-bold text-neutral-950">Official Invoice</div>
                  <div className="text-[11px] text-neutral-600">US$100 / HK$780 registration invoice</div>
                </button>
                <button
                  type="button"
                  onClick={() => openSavedOrGeneratedDoc('receipt')}
                  className="p-4 rounded-md border border-neutral-200 hover:border-neutral-950 text-left space-y-1 transition-colors"
                >
                  <div className="text-xs font-bold text-neutral-950">Payment Receipt</div>
                  <div className="text-[11px] text-neutral-600">
                    {currentTeam.paymentStatus || 'Check settlement receipt'}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={handleOpenVisa}
                  className="p-4 rounded-md border border-neutral-200 hover:border-neutral-950 text-left space-y-1 transition-colors"
                >
                  <div className="text-xs font-bold text-neutral-950 inline-flex items-center gap-1.5">
                    <Plane className="w-3.5 h-3.5" />
                    <span>Malaysia Visa Support Letter</span>
                  </div>
                  <div className="text-[11px] text-neutral-600">For Elimination Rounds at AIAC KL</div>
                </button>
              </div>

              {!isFullyAccredited && isPrimaryContact && (
                <div className="pt-3 border-t border-neutral-200 space-y-2">
                  <button
                    type="button"
                    onClick={() => setShowPaymentForm(!showPaymentForm)}
                    className="px-4 py-2 rounded-md bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Payment Proof</span>
                  </button>
                  <p className="text-[11px] text-neutral-500">
                    Once you upload remittance proof and the Organising Committee officially accepts your team, individual team members listed on the roster will be able to activate their own portal credentials.
                  </p>
                </div>
              )}

              {showPaymentForm && isPrimaryContact && (
                <form
                  onSubmit={handlePaymentSubmit}
                  className="p-4 rounded-md border border-neutral-300 bg-neutral-50 space-y-3"
                >
                  <div className="text-xs font-bold text-neutral-950">Submit Remittance Proof</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Transaction / Wire Ref"
                      value={txRef}
                      onChange={(e) => setTxRef(e.target.value)}
                      className="px-3 py-2 text-xs border border-neutral-300 rounded bg-white"
                    />
                    <select
                      value={txMethod}
                      onChange={(e) => setTxMethod(e.target.value as typeof txMethod)}
                      className="px-3 py-2 text-xs border border-neutral-300 rounded bg-white"
                    >
                      <option value="Bank Wire / Telegraphic Transfer">Bank Wire</option>
                      <option value="PayPal">PayPal</option>
                      <option value="University Direct Transfer">University Transfer</option>
                    </select>
                    <input
                      type="number"
                      required
                      value={txAmount}
                      onChange={(e) => setTxAmount(Number(e.target.value) || 0)}
                      className="px-3 py-2 text-xs border border-neutral-300 rounded bg-white font-mono"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-4 py-1.5 rounded bg-neutral-950 text-white text-xs font-semibold"
                  >
                    Submit Payment Proof
                  </button>
                </form>
              )}

              {showVisaForm && (
                <form
                  onSubmit={handleGenerateVisa}
                  className="p-4 rounded-md border border-neutral-300 bg-neutral-50 space-y-3"
                >
                  <div className="text-xs font-bold text-neutral-950">
                    Confirm Delegates &amp; Passport Numbers (Format: Name | Role | Passport No.)
                  </div>
                  <textarea
                    rows={4}
                    value={visaDelegates}
                    onChange={(e) => setVisaDelegates(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-mono border border-neutral-300 rounded bg-white"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded bg-neutral-950 text-white text-xs font-semibold"
                    >
                      Generate Visa Support Letter
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowVisaForm(false)}
                      className="px-3 py-1.5 rounded border border-neutral-300 bg-white text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="p-6 rounded-lg border border-neutral-200 bg-white space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-bold font-serif text-neutral-950 inline-flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  <span>Registered Team Members</span>
                </h2>
                <span className="text-xs font-mono text-neutral-500">
                  {currentTeam.oralists?.length || 0} / 20
                </span>
              </div>

              <div className="p-3 border border-neutral-200 bg-neutral-50 text-[11px] text-neutral-700">
                <strong>Portal Access Policy:</strong>{' '}
                {!isFullyAccredited
                  ? 'Individual member logins remain locked until payment proof is verified & officially accepted.'
                  : effectivePolicy === 'primary_only'
                  ? 'Restricted to designated Primary Member only by Organising Committee.'
                  : 'All officially accepted team members may activate individual credentials using their registered email.'}
              </div>

              <div className="divide-y divide-neutral-200">
                {(currentTeam.oralists || []).map((member) => {
                  const isMemberPrimary =
                    member.isPrimaryMember ||
                    member.email?.toLowerCase() === currentTeam.contactPersonEmail.toLowerCase();
                  return (
                    <div key={member.id} className="py-2.5 flex items-center justify-between text-xs gap-2">
                      <div className="min-w-0">
                        <div className="font-semibold text-neutral-950 flex items-center gap-1.5">
                          <span className="truncate">{member.name}</span>
                          {isMemberPrimary && (
                            <span className="px-1.5 py-0.5 border border-neutral-900 text-[9px] font-mono uppercase shrink-0">
                              Primary
                            </span>
                          )}
                        </div>
                        {member.email && (
                          <div className="text-[11px] font-mono text-neutral-500 truncate">
                            {member.email}
                          </div>
                        )}
                      </div>
                      <span className="font-mono text-neutral-600 shrink-0">{member.assignedSide}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: POST-COMPETITION CERTIFICATES OF PARTICIPATION */}
      {activeTab === 'certificates' && (
        <div className="space-y-6">
          {!certificatesUnlocked ? (
            <div className="p-10 border border-neutral-200 bg-neutral-50 text-center space-y-3">
              <Lock className="w-7 h-7 mx-auto text-neutral-600" />
              <h2 className="text-xl font-serif font-semibold text-neutral-950">
                Certificates of Participation Unlock After Competition Close-Out
              </h2>
              <p className="text-xs text-neutral-600 max-w-lg mx-auto leading-relaxed">
                Individual Certificates of Participation become available to request once the Organising Committee transitions the competition to the <strong>Awards &amp; Close-out</strong> phase (Current phase: <strong>{currentPhase}</strong>).
              </p>
            </div>
          ) : !isFullyAccredited ? (
            <div className="p-10 border border-neutral-200 bg-neutral-50 text-center space-y-3">
              <Lock className="w-7 h-7 mx-auto text-neutral-600" />
              <h2 className="text-xl font-serif font-semibold text-neutral-950">
                Official Team Acceptance Required
              </h2>
              <p className="text-xs text-neutral-600 max-w-lg mx-auto">
                Certificates of Participation may only be requested for universities whose registration fee has been settled and officially accepted by the Organising Committee.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Released Individual Certificates Vault */}
              <div className="lg:col-span-6 border border-neutral-200 bg-white p-6 space-y-4">
                <div className="border-b border-neutral-200 pb-3 flex items-center justify-between">
                  <div>
                    <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-500">
                      Official Individual Credentials
                    </p>
                    <h2 className="text-lg font-serif font-semibold text-neutral-950 mt-0.5 flex items-center gap-2">
                      <Award className="w-4 h-4" />
                      <span>Issued Certificates of Participation</span>
                    </h2>
                  </div>
                </div>

                {!latestCertRequest ? (
                  <p className="text-xs text-neutral-600 py-4">
                    No Certificate of Participation request has been submitted for {currentTeam.institution} yet. Use the request form to submit your roster to the Organising Committee.
                  </p>
                ) : (
                  <div className="space-y-3">
                    <div className="p-3 border border-neutral-200 bg-neutral-50 flex items-center justify-between text-xs">
                      <span>
                        Request Status: <strong className="text-neutral-950">{latestCertRequest.status}</strong>
                      </span>
                      <span className="font-mono text-[11px] text-neutral-500">
                        Submitted {latestCertRequest.requestedAt}
                      </span>
                    </div>

                    <div className="divide-y divide-neutral-200 border border-neutral-200">
                      {latestCertRequest.items.map((item) => {
                        const isMine =
                          !isIndividualMemberOnly ||
                          item.memberId === currentUser?.linkedMemberId ||
                          item.memberEmail.toLowerCase() === currentUser?.email?.toLowerCase();

                        return (
                          <div
                            key={item.memberId}
                            className="p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs"
                          >
                            <div className="space-y-0.5">
                              <div className="font-semibold text-neutral-950">
                                {item.memberName}
                                {currentUser?.linkedMemberId === item.memberId && (
                                  <span className="ml-2 px-1.5 py-0.5 border border-neutral-900 text-[9px] font-mono uppercase">
                                    You
                                  </span>
                                )}
                              </div>
                              <div className="text-[11px] font-mono text-neutral-500">
                                {item.memberRole} · {item.stageLabel}
                              </div>
                              {item.serialNumber && (
                                <div className="text-[10px] font-mono text-neutral-600">
                                  Serial: {item.serialNumber}
                                </div>
                              )}
                            </div>

                            {item.releaseStatus === 'Released' ? (
                              isMine ? (
                                <button
                                  type="button"
                                  onClick={() => handleOpenReleasedCertificate(item)}
                                  className="px-3 py-1.5 bg-neutral-950 hover:bg-neutral-800 text-white text-[11px] font-mono uppercase inline-flex items-center gap-1.5"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  <span>View / Download</span>
                                </button>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-1 border border-neutral-300 text-[10px] font-mono text-neutral-600">
                                  <CheckCircle2 className="w-3 h-3" />
                                  Released to Member
                                </span>
                              )
                            ) : (
                              <span className="px-2 py-1 border border-neutral-300 bg-neutral-50 text-[10px] font-mono uppercase text-neutral-600">
                                Pending Admin Release
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* Right: Request Certificates Form */}
              <div className="lg:col-span-6 border border-neutral-200 bg-white p-6 space-y-4">
                <div className="border-b border-neutral-200 pb-3">
                  <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-500">
                    Post-Competition Request
                  </p>
                  <h2 className="text-lg font-serif font-semibold text-neutral-950 mt-0.5">
                    Request Individual Certificates
                  </h2>
                  <p className="text-xs text-neutral-600 mt-1">
                    Confirm the exact certificate name spelling for each team member and submit to the Organising Committee Document Suite for official creation and release.
                  </p>
                </div>

                <form onSubmit={handleSubmitCertificateRequest} className="space-y-4">
                  <div className="space-y-2.5">
                    {(currentTeam.oralists || []).map((member) => {
                      const checked = selectedCertMemberIds.includes(member.id);
                      return (
                        <div
                          key={member.id}
                          className="p-3 border border-neutral-200 bg-neutral-50 space-y-2"
                        >
                          <label className="flex items-center justify-between gap-2 cursor-pointer text-xs">
                            <span className="inline-flex items-center gap-2 font-semibold text-neutral-950">
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setSelectedCertMemberIds((prev) => [...prev, member.id]);
                                  } else {
                                    setSelectedCertMemberIds((prev) =>
                                      prev.filter((id) => id !== member.id)
                                    );
                                  }
                                }}
                                className="accent-neutral-950"
                              />
                              <span>{member.name}</span>
                            </span>
                            <span className="font-mono text-[10px] text-neutral-500">
                              {member.assignedSide}
                            </span>
                          </label>
                          {checked && (
                            <input
                              type="text"
                              value={customCertNames[member.id] ?? member.name}
                              onChange={(e) =>
                                setCustomCertNames((prev) => ({
                                  ...prev,
                                  [member.id]: e.target.value,
                                }))
                              }
                              placeholder="Verify exact spelling for certificate"
                              className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 bg-white text-neutral-950"
                            />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="submit"
                    disabled={selectedCertMemberIds.length === 0}
                    className="w-full py-2.5 bg-neutral-950 hover:bg-neutral-800 disabled:opacity-40 text-white text-xs font-mono uppercase tracking-wider inline-flex items-center justify-center gap-2"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>
                      {latestCertRequest
                        ? `Update Certificate Request (${selectedCertMemberIds.length} Members)`
                        : `Request Certificates (${selectedCertMemberIds.length} Members)`}
                    </span>
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: UNIVERSITY TEAM GUIDE */}
      {activeTab === 'guide' && (
        <div className="p-6 sm:p-8 rounded-lg border border-neutral-200 bg-white space-y-6">
          <div className="border-b border-neutral-200 pb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold font-serif text-neutral-950">
                {teamSop?.title || 'University Team Guide'}
              </h2>
              <p className="text-xs text-neutral-600 mt-1">
                {teamSop?.subtitle ||
                  'Official instructions published by the Organising Committee for University Teams.'}
              </p>
            </div>
            {teamSop?.pdfDataUrl && teamSop.pdfFileName && (
              <a
                href={teamSop.pdfDataUrl}
                download={teamSop.pdfFileName}
                className="px-3.5 py-2 rounded-md bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Guide PDF</span>
              </a>
            )}
          </div>

          <div className="space-y-5">
            {(teamSop?.sections || []).map((sec) => (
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
