import React, { useState, useMemo, useEffect } from 'react';
import {
  Team,
  Arbitrator,
  HearingMatchup,
  ScoringSettings,
  TournamentPhase,
  RoundName,
  AnnouncementItem,
  OfficialDocument,
  RecusalWorkflowRequest,
  TribunalSeatPosition,
  GeneratedDocument,
  SiteHeaderConfig,
  ZoomRoomPoolItem,
  CasePdfSlot,
  RoleSopDocument,
  ConfigurableScoringEngine,
  AdminAssistantProfile,
  AdminSeatId,
  AdminPermissionKey,
  CompetitionAccessSettings,
  ZoomManagerProfile,
  CertificateRequest,
  AuthSessionUser,
  TeamAccessOverride,
} from '../types';
import {
  Calendar,
  Users,
  Gavel,
  Video,
  Sliders,
  FileText,
  BookOpen,
  ShieldAlert,
  Bell,
  Settings,
  Bot,
  CheckCircle2,
  X,
  Plus,
  Trash2,
  CreditCard,
  Lock,
  Search,
  LayoutDashboard,
  FileCheck,
  Pin,
  Move,
  KeyRound,
  Award,
  ShieldCheck,
} from 'lucide-react';
import {
  generateConfirmationLetter,
  generateOfficialInvoice,
  generatePaymentReceipt,
  generateMalaysiaVisaLetter,
  DocumentMeta,
  DocumentEngineConfig,
} from '../services/documentGenerator';
import { DocumentModal } from './DocumentModal';
import { AdminAIAssistant } from './admin/AdminAIAssistant';
import {
  DocumentSuiteConfigurator,
  DocumentSaveMetadata,
} from './admin/DocumentSuiteConfigurator';
import { MasterOverridesRecusals } from './admin/MasterOverridesRecusals';
import { AdminScheduleManager } from './admin/AdminScheduleManager';
import { AdminScoringConfigurator } from './admin/AdminScoringConfigurator';
import { AdminCaseAndSopsManager } from './admin/AdminCaseAndSopsManager';
import { AdminSiteAndAssistantsManager } from './admin/AdminSiteAndAssistantsManager';
import {
  AdminControlRail,
  AdminRailPreferences,
  loadRailPreferences,
  saveRailPreferences,
  RailModule,
} from './admin/AdminControlRail';
import { ZoomManagerPortal } from './portals/ZoomManagerPortal';
import { AdminAccessAndCredentialsPanel } from './admin/AdminAccessAndCredentialsPanel';

interface AdminPortalProps {
  teams: Team[];
  setTeams: React.Dispatch<React.SetStateAction<Team[]>>;
  arbitrators: Arbitrator[];
  setArbitrators: React.Dispatch<React.SetStateAction<Arbitrator[]>>;
  matchups: HearingMatchup[];
  setMatchups: React.Dispatch<React.SetStateAction<HearingMatchup[]>>;
  scoringSettings: ScoringSettings;
  setScoringSettings: React.Dispatch<React.SetStateAction<ScoringSettings>>;
  scoringEngine: ConfigurableScoringEngine;
  setScoringEngine: React.Dispatch<React.SetStateAction<ConfigurableScoringEngine>>;
  announcements: AnnouncementItem[];
  setAnnouncements: React.Dispatch<React.SetStateAction<AnnouncementItem[]>>;
  documents: OfficialDocument[];
  setDocuments: React.Dispatch<React.SetStateAction<OfficialDocument[]>>;
  currentPhase: TournamentPhase;
  setCurrentPhase: (phase: TournamentPhase) => void;
  onOpenScoresheet: (matchupId: string) => void;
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
  siteHeaderConfig: SiteHeaderConfig;
  setSiteHeaderConfig: React.Dispatch<React.SetStateAction<SiteHeaderConfig>>;
  zoomRooms: ZoomRoomPoolItem[];
  setZoomRooms: React.Dispatch<React.SetStateAction<ZoomRoomPoolItem[]>>;
  venues: string[];
  setVenues: React.Dispatch<React.SetStateAction<string[]>>;
  casePdfSlots: CasePdfSlot[];
  setCasePdfSlots: React.Dispatch<React.SetStateAction<CasePdfSlot[]>>;
  roleSops: RoleSopDocument[];
  setRoleSops: React.Dispatch<React.SetStateAction<RoleSopDocument[]>>;
  adminSeats: AdminAssistantProfile[];
  setAdminSeats: React.Dispatch<React.SetStateAction<AdminAssistantProfile[]>>;
  activeAdminSeat: AdminSeatId;
  setActiveAdminSeat: React.Dispatch<React.SetStateAction<AdminSeatId>>;
  accessSettings: CompetitionAccessSettings;
  setAccessSettings: React.Dispatch<React.SetStateAction<CompetitionAccessSettings>>;
  zoomManagers: ZoomManagerProfile[];
  setZoomManagers: React.Dispatch<React.SetStateAction<ZoomManagerProfile[]>>;
  certificateRequests: CertificateRequest[];
  onReleaseCertificateMember: (
    requestId: string,
    memberId: string,
    configOverride: DocumentEngineConfig
  ) => void;
  onReleaseCertificateBatch: (
    requestId: string,
    configOverride: DocumentEngineConfig
  ) => void;
  currentUser?: AuthSessionUser | null;
  onRequestRealAdminLogin?: () => void;
}

type AdminTabId =
  | 'overview'
  | 'schedule'
  | 'registrations'
  | 'arbitrators'
  | 'zoom-rooms'
  | 'scoring-engine'
  | 'case-sops'
  | 'doc-suite'
  | 'recusals'
  | 'bulletins'
  | 'access-credentials'
  | 'site-assistants';

export const AdminPortal: React.FC<AdminPortalProps> = ({
  teams,
  setTeams,
  arbitrators,
  setArbitrators,
  matchups,
  setMatchups,
  scoringEngine,
  setScoringEngine,
  announcements,
  setAnnouncements,
  currentPhase,
  setCurrentPhase,
  onOpenScoresheet,
  recusalRequests = [],
  onAdminAcceptRecusalAndInvite,
  onAdminDeclineRecusal,
  onAdminApproveReinstatement,
  onAdminDeclineReinstatement,
  onAdminDirectRecusal,
  siteHeaderConfig,
  setSiteHeaderConfig,
  zoomRooms,
  setZoomRooms,
  venues,
  setVenues,
  casePdfSlots,
  setCasePdfSlots,
  roleSops,
  setRoleSops,
  adminSeats,
  setAdminSeats,
  activeAdminSeat,
  setActiveAdminSeat,
  accessSettings,
  setAccessSettings,
  zoomManagers,
  setZoomManagers,
  certificateRequests,
  onReleaseCertificateMember,
  onReleaseCertificateBatch,
  currentUser,
  onRequestRealAdminLogin,
}) => {
  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [viewingDoc, setViewingDoc] = useState<DocumentMeta | null>(null);
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);

  // Pinnable, Resizable & Movable Admin Control Rail Preferences (Pinned by default)
  const [railPrefs, setRailPrefs] = useState<AdminRailPreferences>(() =>
    loadRailPreferences()
  );

  useEffect(() => {
    saveRailPreferences(railPrefs);
  }, [railPrefs]);

  // Registration search & 3-tier payment modal
  const [regSearch, setRegSearch] = useState('');
  const [arbSearch, setArbSearch] = useState('');
  const [verifyTeam, setVerifyTeam] = useState<Team | null>(null);
  const [verifyAmountInput, setVerifyAmountInput] = useState<number>(780);

  // Bulletins form (ONLY Schedule & Rooms or Important Notice)
  const [newAnnTitle, setNewAnnTitle] = useState('');
  const [newAnnCategory, setNewAnnCategory] = useState<'Schedule & Rooms' | 'Important Notice'>(
    'Important Notice'
  );
  const [newAnnContent, setNewAnnContent] = useState('');
  const [newAnnPinned, setNewAnnPinned] = useState(false);

  const activeSeatProfile = useMemo(
    () => adminSeats.find((s) => s.id === activeAdminSeat) || adminSeats[0],
    [adminSeats, activeAdminSeat]
  );

  const hasPerm = (key: AdminPermissionKey): boolean => {
    if (!activeSeatProfile) return true;
    if (activeSeatProfile.isPrimary || activeSeatProfile.id === 'primary') return true;
    return Boolean(activeSeatProfile.permissions[key]);
  };

  const notify = (msg: string) => {
    setNotificationMsg(msg);
    setTimeout(() => setNotificationMsg(null), 5000);
  };

  const pendingRecusalCount = recusalRequests.filter(
    (r) =>
      r.status === 'Recusal Requested' ||
      r.status === 'Reinstatement Requested' ||
      r.status === 'Replacement Declined' ||
      r.status === 'Recused - Awaiting Replacement'
  ).length;

  const pendingCertRequestsCount = certificateRequests.filter(
    (req) => req.status !== 'Fully Released'
  ).length;

  // Conflict-aware Auto-Propose Round
  const handleAutoScheduleRound = (round: RoundName) => {
    if (!hasPerm('scheduling')) return;
    const activeTeams = teams.filter(
      (t) => t.status === 'Active' || t.status === 'Confirmed' || t.status === 'Payment Proof Submitted'
    );
    const pool = activeTeams.length >= 2 ? activeTeams : teams;
    const shuffled = [...pool];
    const generated: HearingMatchup[] = [];

    for (let i = 0; i + 1 < shuffled.length; i += 2) {
      const claimant = shuffled[i];
      const respondent = shuffled[i + 1];
      const conflictFreeArbs = arbitrators.filter((a) => {
        const cList = (a.conflictUniversities || []).map((c) => c.toLowerCase());
        return (
          !cList.some((c) => claimant.institution.toLowerCase().includes(c)) &&
          !cList.some((c) => respondent.institution.toLowerCase().includes(c))
        );
      });
      const panelSource = conflictFreeArbs.length >= 2 ? conflictFreeArbs : arbitrators;
      const offset = (i / 2) * 3;
      const pArb = panelSource[offset % panelSource.length];
      const co1 = panelSource[(offset + 1) % panelSource.length];
      const co2 = panelSource[(offset + 2) % panelSource.length];
      const room = zoomRooms[(i / 2) % Math.max(1, zoomRooms.length)];
      const venue = venues[(i / 2) % Math.max(1, venues.length)] || `Hearing Room ${i / 2 + 1}`;

      generated.push({
        id: `match-auto-${Date.now()}-${i}`,
        round,
        chamberName: venue,
        scheduledTime:
          round === 'Round 1'
            ? '30 Jan 2027, 09:00 - 11:00 UTC+8'
            : round === 'Round 2'
            ? '31 Jan 2027, 09:00 - 11:00 UTC+8'
            : round === 'Round 3'
            ? '6 Feb 2027, 09:00 - 11:00 UTC+8'
            : '7 Feb 2027, 09:00 - 11:00 UTC+8',
        zoomRoomId: room?.id,
        zoomAccountId: room?.name || 'Zoom Room 1',
        zoomBreakoutRoom: `Breakout Room ${(i / 2) + 1}`,
        virtualRoomUrl: room?.joinUrl || '',
        zoomMeetingId: room?.meetingId,
        zoomPasscode: room?.passcode,
        isPublished: false,
        claimantTeamId: claimant.id,
        respondentTeamId: respondent.id,
        tribunal: {
          presidingArbitratorId: pArb?.id || '',
          coArbitrator1Id: co1?.id || '',
          coArbitrator2Id: co2 && co2.id !== pArb?.id && co2.id !== co1?.id ? co2.id : undefined,
        },
        status: 'Draft (C3 Conflict Check)',
        scoresSubmittedBy: [],
      });
    }

    setMatchups((prev) => [...generated, ...prev]);
  };

  // Document Suite save hook
  const handleSaveTeamDocument = (
    teamId: string,
    docMeta: DocumentMeta,
    metadata?: DocumentSaveMetadata
  ) => {
    const typeMap: Record<string, GeneratedDocument['type']> = {
      letter: 'Confirmation Letter',
      invoice: 'Official Invoice',
      receipt: 'Payment Receipt',
      visa: 'Visa Support Letter',
      certificate: 'Team Stage & Participation Certificate',
    };
    const docRecord: GeneratedDocument = {
      id: `doc-${Date.now()}`,
      type: (metadata?.category && typeMap[metadata.category]) || 'Confirmation Letter',
      docNumber: metadata?.docRef || docMeta.docNumber || `DOC-${Date.now()}`,
      title: docMeta.title,
      issuedDate: new Date().toISOString().slice(0, 10),
      issuedBy: 'Organising Committee',
      recipientName: docMeta.recipientName || 'University Team',
      recipientInstitution: docMeta.recipientInstitution || '',
      contentData: { htmlContent: docMeta.htmlContent },
    };

    setTeams((prev) =>
      prev.map((t) => {
        if (t.id !== teamId) return t;
        const patch: Partial<Team> = {
          generatedDocs: [...(t.generatedDocs || []), docRecord],
        };
        if (metadata?.category === 'letter') patch.confirmationLetterNumber = docRecord.docNumber;
        if (metadata?.category === 'invoice') patch.invoiceNumber = docRecord.docNumber;
        if (metadata?.category === 'receipt') {
          patch.paymentReceiptNumber = docRecord.docNumber;
          if (typeof metadata.amountReceivedHKD === 'number') {
            patch.amountReceivedHKD = metadata.amountReceivedHKD;
          }
        }
        return { ...t, ...patch };
      })
    );
    notify(`Saved ${docRecord.type} (${docRecord.docNumber}) to university record.`);
  };

  // Team Registration Approval & 3-Tier Fee Verification
  const handleApproveTeam = (team: Team) => {
    if (!hasPerm('registrations')) return;
    const confNum = team.confirmationLetterNumber || `APVPM-2027-CONF-${team.teamCode}`;
    const invNum = team.invoiceNumber || `INV-APVPM-2027-${team.teamCode}`;
    setTeams((prev) =>
      prev.map((t) =>
        t.id === team.id
          ? {
              ...t,
              status: 'Approved - Awaiting Payment',
              paymentStatus: 'Invoice Issued / Unpaid',
              approvedAt: new Date().toISOString().slice(0, 10),
              confirmationLetterNumber: confNum,
              invoiceNumber: invNum,
              invoiceIssuedAt: new Date().toISOString().slice(0, 10),
            }
          : t
      )
    );
    notify(`Approved ${team.institution}. Confirmation Letter & Official Invoice issued.`);
  };

  const handleConfirmPaymentTier = () => {
    if (!verifyTeam || !hasPerm('registrations')) return;
    const amt = Number(verifyAmountInput) || 0;
    const paymentStatus: Team['paymentStatus'] =
      amt >= 780
        ? 'Paid in Full'
        : amt >= 720
        ? 'Paid (Bank/PayPal Fee Shortfall)'
        : 'Balance Outstanding';
    const nextStatus: Team['status'] = amt >= 720 ? 'Active' : 'Approved - Awaiting Payment';

    setTeams((prev) =>
      prev.map((t) =>
        t.id === verifyTeam.id
          ? {
              ...t,
              amountReceivedHKD: amt,
              shortfallHKD: amt < 780 && amt >= 720 ? 780 - amt : 0,
              balanceDueHKD: amt < 720 ? 780 - amt : 0,
              paymentStatus,
              status: nextStatus,
              paymentReceiptNumber:
                amt >= 720
                  ? t.paymentReceiptNumber || `REC-APVPM-2027-${t.teamCode}`
                  : t.paymentReceiptNumber,
              paymentVerifiedAt: new Date().toISOString().slice(0, 10),
            }
          : t
      )
    );
    notify(`Reconciled HK$${amt} for ${verifyTeam.institution} (${paymentStatus}).`);
    setVerifyTeam(null);
  };

  const handleAddBulletin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAnnTitle.trim() || !newAnnContent.trim()) return;
    const item: AnnouncementItem = {
      id: `ann-${Date.now()}`,
      title: newAnnTitle.trim(),
      category: newAnnCategory,
      date: new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      author: 'Organising Committee',
      content: newAnnContent.trim(),
      isPinned: newAnnPinned,
    };
    setAnnouncements((prev) => [item, ...prev]);
    setNewAnnTitle('');
    setNewAnnContent('');
    setNewAnnPinned(false);
    notify('Official Bulletin published.');
  };

  const navTabs: {
    id: AdminTabId;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    perm?: AdminPermissionKey;
    badge?: number;
  }[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'schedule', label: 'Schedule & Sheets', icon: Calendar, perm: 'scheduling' },
    { id: 'registrations', label: 'Universities', icon: Users, perm: 'registrations' },
    { id: 'arbitrators', label: 'Arbitrators', icon: Gavel, perm: 'registrations' },
    { id: 'zoom-rooms', label: 'Zoom Rooms', icon: Video, perm: 'zoomRooms' },
    { id: 'scoring-engine', label: 'Scoring Engine', icon: Sliders, perm: 'scoring' },
    { id: 'case-sops', label: 'Case PDFs & SOPs', icon: BookOpen, perm: 'caseAndSops' },
    {
      id: 'doc-suite',
      label: 'Document Suite',
      icon: FileText,
      perm: 'documents',
      badge: pendingCertRequestsCount,
    },
    {
      id: 'recusals',
      label: 'Recusals & Overrides',
      icon: ShieldAlert,
      perm: 'recusals',
      badge: pendingRecusalCount,
    },
    { id: 'bulletins', label: 'Bulletins', icon: Bell },
    { id: 'access-credentials', label: 'Access & Accounts', icon: KeyRound, perm: 'siteSettings' },
    { id: 'site-assistants', label: 'Site & Assistants', icon: Settings, perm: 'siteSettings' },
  ];

  const renderPermissionLocked = (moduleName: string) => (
    <div className="bg-white border border-neutral-200 p-10 text-center space-y-3">
      <Lock className="w-7 h-7 mx-auto text-neutral-500" />
      <h3 className="text-lg font-serif font-semibold text-neutral-900">
        Restricted for {activeSeatProfile?.name}
      </h3>
      <p className="text-xs text-neutral-600 max-w-md mx-auto">
        The Primary Administrator has disabled <strong>{moduleName}</strong> access for this Admin Assistant seat. Switch to the Primary Admin seat or ask the Primary Admin to enable this permission under Site &amp; Assistants.
      </p>
    </div>
  );

  const filteredTeams = teams.filter(
    (t) =>
      t.institution.toLowerCase().includes(regSearch.toLowerCase()) ||
      t.country.toLowerCase().includes(regSearch.toLowerCase()) ||
      t.contactPersonName.toLowerCase().includes(regSearch.toLowerCase())
  );

  const filteredArbs = arbitrators.filter(
    (a) =>
      a.name.toLowerCase().includes(arbSearch.toLowerCase()) ||
      a.institution.toLowerCase().includes(arbSearch.toLowerCase()) ||
      a.jurisdiction.toLowerCase().includes(arbSearch.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-white text-neutral-900 relative">
      {/* Top Admin Header Bar */}
      <div className="border-b-2 border-neutral-900 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-neutral-500">
                Organising Committee Administration · {siteHeaderConfig.competitionName}{' '}
                {siteHeaderConfig.editionTag}
              </p>
              <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-neutral-900 mt-1">
                Admin Control Console
              </h1>
            </div>

            {/* Admin Seat Switcher (Primary Admin + 2 Admin Assistants) & Retractable Rail Toggle */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center border border-neutral-300 bg-neutral-50 px-3 py-1.5 gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
                  Admin Seat:
                </span>
                <select
                  value={activeAdminSeat}
                  onChange={(e) => setActiveAdminSeat(e.target.value as AdminSeatId)}
                  className="text-xs font-semibold bg-transparent text-neutral-900 focus:outline-none cursor-pointer"
                >
                  {adminSeats.map((seat) => (
                    <option key={seat.id} value={seat.id}>
                      {seat.name} {seat.isPrimary ? '(Full Access)' : '(Assistant)'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center border border-neutral-900">
                <button
                  type="button"
                  onClick={() =>
                    setRailPrefs((prev) => ({
                      ...prev,
                      mode: prev.mode === 'collapsed' ? 'pinned' : 'collapsed',
                    }))
                  }
                  className={`inline-flex items-center gap-2 px-3.5 py-2 text-xs font-mono uppercase tracking-wider transition-colors ${
                    railPrefs.mode !== 'collapsed'
                      ? 'bg-neutral-900 text-white'
                      : 'bg-white text-neutral-900 hover:bg-neutral-100'
                  }`}
                >
                  <Pin className="w-3.5 h-3.5" />
                  <span>
                    {railPrefs.mode === 'collapsed'
                      ? 'Pin Control Rail'
                      : railPrefs.mode === 'pinned'
                      ? 'Rail Pinned'
                      : 'Rail Floating'}
                  </span>
                  {pendingRecusalCount > 0 && (
                    <span className="px-1.5 py-0.5 bg-neutral-200 text-neutral-900 text-[10px] font-bold">
                      {pendingRecusalCount}
                    </span>
                  )}
                </button>
                {railPrefs.mode !== 'collapsed' && (
                  <button
                    type="button"
                    onClick={() =>
                      setRailPrefs((prev) => ({
                        ...prev,
                        mode: prev.mode === 'floating' ? 'pinned' : 'floating',
                      }))
                    }
                    className="inline-flex items-center gap-1 px-2.5 py-2 text-xs font-mono uppercase border-l border-neutral-900 bg-white text-neutral-900 hover:bg-neutral-100 transition-colors"
                    title={
                      railPrefs.mode === 'floating'
                        ? 'Snap back into pinned side rail'
                        : 'Detach to freely pan & move panel'
                    }
                  >
                    {railPrefs.mode === 'floating' ? (
                      <Pin className="w-3.5 h-3.5" />
                    ) : (
                      <Move className="w-3.5 h-3.5" />
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Admin Navigation Tabs */}
          <div className="flex flex-wrap gap-1.5 pt-2 border-t border-neutral-200">
            {navTabs.map((tab) => {
              const Icon = tab.icon;
              const allowed = !tab.perm || hasPerm(tab.perm);
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border transition-colors ${
                    isActive
                      ? 'bg-neutral-900 text-white border-neutral-900'
                      : allowed
                      ? 'bg-white text-neutral-800 border-neutral-300 hover:border-neutral-900'
                      : 'bg-neutral-50 text-neutral-400 border-neutral-200'
                  }`}
                >
                  {allowed ? <Icon className="w-3.5 h-3.5" /> : <Lock className="w-3 h-3" />}
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span
                      className={`px-1.5 py-0.5 text-[10px] font-mono ${
                        isActive ? 'bg-white text-neutral-900' : 'bg-neutral-900 text-white'
                      }`}
                    >
                      {tab.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Workspace Body + Pinned / Floating Admin Control Rail */}
      <div
        className={`flex items-start relative ${
          railPrefs.mode === 'pinned' && railPrefs.dockSide === 'left'
            ? 'lg:flex-row-reverse'
            : 'lg:flex-row'
        }`}
      >
        {/* Main Content Container */}
        <div className="flex-1 min-w-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {notificationMsg && (
          <div className="flex items-center justify-between px-4 py-3 border border-neutral-900 bg-neutral-50 text-xs font-medium text-neutral-900">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{notificationMsg}</span>
            </div>
            <button onClick={() => setNotificationMsg(null)}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* TAB: OVERVIEW */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="border border-neutral-200 p-5 bg-white">
                <p className="text-[11px] font-mono uppercase tracking-wider text-neutral-500">
                  Registered Universities
                </p>
                <p className="text-3xl font-mono font-semibold text-neutral-900 mt-1">
                  {teams.length}
                </p>
                <p className="text-xs text-neutral-600 mt-1">
                  {teams.filter((t) => t.status === 'Active' || t.status === 'Confirmed').length} confirmed / active
                </p>
              </div>
              <div className="border border-neutral-200 p-5 bg-white">
                <p className="text-[11px] font-mono uppercase tracking-wider text-neutral-500">
                  Arbitrator Panel
                </p>
                <p className="text-3xl font-mono font-semibold text-neutral-900 mt-1">
                  {arbitrators.length}
                </p>
                <p className="text-xs text-neutral-600 mt-1">
                  {arbitrators.filter((a) => a.canSitInPersonKL).length} available for AIAC KL
                </p>
              </div>
              <div className="border border-neutral-200 p-5 bg-white">
                <p className="text-[11px] font-mono uppercase tracking-wider text-neutral-500">
                  Scheduled Hearings
                </p>
                <p className="text-3xl font-mono font-semibold text-neutral-900 mt-1">
                  {matchups.length}
                </p>
                <p className="text-xs text-neutral-600 mt-1">
                  {zoomRooms.length} Zoom rooms · {venues.length} venues
                </p>
              </div>
              <div className="border border-neutral-200 p-5 bg-white">
                <p className="text-[11px] font-mono uppercase tracking-wider text-neutral-500">
                  Recusal Queue
                </p>
                <p className="text-3xl font-mono font-semibold text-neutral-900 mt-1">
                  {pendingRecusalCount}
                </p>
                <p className="text-xs text-neutral-600 mt-1">
                  {pendingRecusalCount > 0 ? 'Action required' : 'All benches confirmed'}
                </p>
              </div>
            </div>

            {/* Phase Selector & Quick Launch */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 border border-neutral-200 p-6 space-y-4">
                <h2 className="text-lg font-serif font-semibold text-neutral-900">
                  Active Competition Phase
                </h2>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      'Outreach',
                      'Registration',
                      'General Rounds (Online)',
                      'Preparing Elimination',
                      'Elimination Rounds (AIAC KL)',
                      'Awards & Close-out',
                    ] as TournamentPhase[]
                  ).map((ph) => (
                    <button
                      key={ph}
                      type="button"
                      onClick={() => setCurrentPhase(ph)}
                      className={`px-3 py-2 text-xs font-mono border transition-colors ${
                        currentPhase === ph
                          ? 'bg-neutral-900 text-white border-neutral-900'
                          : 'bg-white text-neutral-700 border-neutral-300 hover:border-neutral-900'
                      }`}
                    >
                      {ph}
                    </button>
                  ))}
                </div>

                <div className="pt-4 border-t border-neutral-200 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('schedule')}
                    className="p-4 border border-neutral-200 hover:border-neutral-900 text-left transition-colors"
                  >
                    <p className="text-xs font-mono uppercase text-neutral-500">Scheduling</p>
                    <p className="text-sm font-serif font-semibold text-neutral-900 mt-0.5">
                      Hybrid Scheduler + Excel / Google Sheets
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('scoring-engine')}
                    className="p-4 border border-neutral-200 hover:border-neutral-900 text-left transition-colors"
                  >
                    <p className="text-xs font-mono uppercase text-neutral-500">Evaluation</p>
                    <p className="text-sm font-serif font-semibold text-neutral-900 mt-0.5">
                      Configure Scoring Criteria &amp; Bands
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('case-sops')}
                    className="p-4 border border-neutral-200 hover:border-neutral-900 text-left transition-colors"
                  >
                    <p className="text-xs font-mono uppercase text-neutral-500">Official Files</p>
                    <p className="text-sm font-serif font-semibold text-neutral-900 mt-0.5">
                      Upload Moot Problem, PO1, PO2 &amp; Role SOPs
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('access-credentials')}
                    className="p-4 border border-neutral-200 hover:border-neutral-900 text-left transition-colors"
                  >
                    <p className="text-xs font-mono uppercase text-neutral-500">
                      Credentials &amp; Gating
                    </p>
                    <p className="text-sm font-serif font-semibold text-neutral-900 mt-0.5">
                      Member Access Policy &amp; User Accounts
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('doc-suite')}
                    className="p-4 border border-neutral-200 hover:border-neutral-900 text-left transition-colors"
                  >
                    <p className="text-xs font-mono uppercase text-neutral-500">
                      Documents &amp; Certificates
                    </p>
                    <p className="text-sm font-serif font-semibold text-neutral-900 mt-0.5">
                      Letters, Invoices, Visa &amp; Participation Certificates
                      {pendingCertRequestsCount > 0 ? ` (${pendingCertRequestsCount} pending)` : ''}
                    </p>
                  </button>
                </div>
              </div>

              <div className="border border-neutral-200 p-6 space-y-4">
                <h2 className="text-lg font-serif font-semibold text-neutral-900">
                  Active Admin Seat
                </h2>
                <div className="p-4 bg-neutral-50 border border-neutral-200 space-y-1 text-xs">
                  <p className="font-semibold text-neutral-900">{activeSeatProfile?.name}</p>
                  <p className="text-neutral-600">{activeSeatProfile?.roleTitle}</p>
                  <p className="font-mono text-[11px] text-neutral-500">
                    {activeSeatProfile?.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (matchups[0]) onOpenScoresheet(matchups[0].id);
                  }}
                  className="w-full px-4 py-2.5 border border-neutral-900 text-xs font-medium uppercase tracking-wider text-neutral-900 hover:bg-neutral-900 hover:text-white transition-colors inline-flex items-center justify-center gap-2"
                >
                  <FileCheck className="w-4 h-4" />
                  Open Live Scoresheet
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB: SCHEDULE & EXCEL / GOOGLE SHEETS */}
        {activeTab === 'schedule' &&
          (hasPerm('scheduling') ? (
            <AdminScheduleManager
              teams={teams}
              arbitrators={arbitrators}
              matchups={matchups}
              setMatchups={setMatchups}
              zoomRooms={zoomRooms}
              venues={venues}
              setVenues={setVenues}
              onAutoScheduleRound={handleAutoScheduleRound}
              canEdit={hasPerm('scheduling')}
            />
          ) : (
            renderPermissionLocked('Scheduling & Excel/Sheets Sync')
          ))}

        {/* TAB: UNIVERSITY REGISTRATIONS & PAYMENTS */}
        {activeTab === 'registrations' &&
          (hasPerm('registrations') ? (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-serif font-semibold text-neutral-900">
                    University Registrations, Payments &amp; Member Access
                  </h2>
                  <p className="text-xs text-neutral-600 mt-0.5">
                    Approve registrations to issue Confirmation Letters &amp; Invoices, verify uploaded payment proof to activate teams, and control individual member portal access.
                  </p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-neutral-400" />
                  <input
                    type="text"
                    value={regSearch}
                    onChange={(e) => setRegSearch(e.target.value)}
                    placeholder="Search university or contact..."
                    className="w-full pl-9 pr-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-900 focus:outline-none focus:border-neutral-900"
                  />
                </div>
              </div>

              {/* Global Default Team Member Access Policy Bar */}
              <div className="border border-neutral-900 bg-neutral-50 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-neutral-600">
                    <ShieldCheck className="w-3.5 h-3.5 text-neutral-900" />
                    <span>Global Default Portal Access Policy (Accepted Teams)</span>
                  </div>
                  <p className="text-xs text-neutral-700">
                    {accessSettings.globalTeamMemberAccess === 'all_members'
                      ? 'All listed team members may activate individual credentials once team payment is verified (unless overridden per team below).'
                      : 'Restricted to the designated Primary Member only across all teams (unless overridden per team below).'}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <div className="inline-flex border border-neutral-900 bg-white">
                    <button
                      type="button"
                      onClick={() => {
                        setAccessSettings((prev) => ({
                          ...prev,
                          globalTeamMemberAccess: 'all_members',
                        }));
                        notify('Global team access policy set to All Accepted Team Members.');
                      }}
                      className={`px-3 py-1.5 text-[11px] font-mono uppercase transition-colors ${
                        accessSettings.globalTeamMemberAccess === 'all_members'
                          ? 'bg-neutral-900 text-white'
                          : 'bg-white text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      All Accepted Members
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAccessSettings((prev) => ({
                          ...prev,
                          globalTeamMemberAccess: 'primary_only',
                        }));
                        notify('Global team access policy restricted to Primary Member Only.');
                      }}
                      className={`px-3 py-1.5 text-[11px] font-mono uppercase border-l border-neutral-900 transition-colors ${
                        accessSettings.globalTeamMemberAccess === 'primary_only'
                          ? 'bg-neutral-900 text-white'
                          : 'bg-white text-neutral-700 hover:bg-neutral-100'
                      }`}
                    >
                      Primary Member Only
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab('access-credentials')}
                    className="px-3 py-1.5 border border-neutral-300 bg-white text-[11px] font-mono uppercase text-neutral-800 hover:border-neutral-900"
                  >
                    Manage All Accounts
                  </button>
                </div>
              </div>

              <div className="border border-neutral-200 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-neutral-50 border-b border-neutral-200 font-mono text-[11px] uppercase tracking-wider text-neutral-600">
                    <tr>
                      <th className="py-3 px-4">University</th>
                      <th className="py-3 px-4">Authorised Contact</th>
                      <th className="py-3 px-4">Members</th>
                      <th className="py-3 px-4">Status &amp; Payment</th>
                      <th className="py-3 px-4">Portal Access Policy</th>
                      <th className="py-3 px-4 text-right">Actions &amp; Documents</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {filteredTeams.map((team) => {
                      const effectivePolicy =
                        !team.memberAccessOverride || team.memberAccessOverride === 'inherit'
                          ? accessSettings.globalTeamMemberAccess
                          : team.memberAccessOverride;
                      const membersWithEmails = (team.oralists || []).filter(
                        (o) => o.email && o.email.trim()
                      ).length;
                      return (
                        <tr key={team.id} className="hover:bg-neutral-50/70 align-top">
                          <td className="py-3.5 px-4">
                            <div className="font-serif font-semibold text-sm text-neutral-900">
                              {team.institution}
                            </div>
                            <div className="text-[11px] text-neutral-500">
                              {team.city ? `${team.city}, ` : ''}
                              {team.country}
                              {team.legalSystem ? ` · ${team.legalSystem}` : ''}
                            </div>
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="font-medium text-neutral-900">
                              {team.contactPersonPrefix ? `${team.contactPersonPrefix} ` : ''}
                              {team.contactPersonName}
                            </div>
                            <div className="text-[11px] text-neutral-500 font-mono">
                              {team.contactPersonEmail}
                            </div>
                          </td>
                          <td className="py-3.5 px-4 font-mono text-neutral-800">
                            <div>{team.oralists?.length || 0} listed</div>
                            <div className="text-[10px] text-neutral-500">
                              {membersWithEmails} emails on file
                            </div>
                          </td>
                          <td className="py-3.5 px-4 space-y-1">
                            <span className="inline-block px-2 py-0.5 border border-neutral-900 text-[10px] font-mono uppercase">
                              {team.status}
                            </span>
                            <div className="text-[11px] text-neutral-600 font-mono">
                              {team.paymentStatus || 'Awaiting Invoice'}
                              {typeof team.amountReceivedHKD === 'number' &&
                              team.amountReceivedHKD > 0
                                ? ` · HK$${team.amountReceivedHKD}`
                                : ''}
                            </div>
                            {team.paymentProof && (
                              <div className="text-[10px] font-mono bg-neutral-100 border border-neutral-300 px-2 py-1 text-neutral-800">
                                Proof Ref: {team.paymentProof.transactionRef} (HK$
                                {team.paymentProof.amountHKD})
                                {team.paymentProof.receiptFileName
                                  ? ` · ${team.paymentProof.receiptFileName}`
                                  : ''}
                              </div>
                            )}
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              value={team.memberAccessOverride || 'inherit'}
                              onChange={(e) => {
                                const override = e.target.value as TeamAccessOverride;
                                setTeams((prev) =>
                                  prev.map((t) =>
                                    t.id === team.id
                                      ? { ...t, memberAccessOverride: override }
                                      : t
                                  )
                                );
                                notify(
                                  `Updated member access policy for ${team.institution}.`
                                );
                              }}
                              className="px-2 py-1 text-[11px] font-mono border border-neutral-300 bg-white text-neutral-900 focus:outline-none focus:border-neutral-900"
                            >
                              <option value="inherit">
                                Follow Global (
                                {accessSettings.globalTeamMemberAccess === 'all_members'
                                  ? 'All Members'
                                  : 'Primary Only'}
                                )
                              </option>
                              <option value="all_members">Allow All Members</option>
                              <option value="primary_only">Primary Member Only</option>
                            </select>
                            <div className="text-[10px] font-mono text-neutral-500 mt-1">
                              Effective:{' '}
                              <span className="text-neutral-900 font-semibold">
                                {effectivePolicy === 'all_members'
                                  ? 'All Accepted Members'
                                  : 'Primary Member Only'}
                              </span>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-right">
                            <div className="inline-flex flex-wrap justify-end gap-1.5">
                              {team.status === 'Pending Review' && (
                                <button
                                  type="button"
                                  onClick={() => handleApproveTeam(team)}
                                  className="px-2.5 py-1 bg-neutral-900 text-white text-[11px] font-medium hover:bg-neutral-800"
                                >
                                  Approve &amp; Invoice
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  setVerifyTeam(team);
                                  setVerifyAmountInput(
                                    team.paymentProof?.amountHKD ||
                                      team.amountReceivedHKD ||
                                      780
                                  );
                                }}
                                className={`inline-flex items-center gap-1 px-2.5 py-1 border text-[11px] font-medium ${
                                  team.status === 'Payment Proof Submitted'
                                    ? 'bg-neutral-900 text-white border-neutral-900 hover:bg-neutral-800'
                                    : 'border-neutral-900 text-neutral-900 hover:bg-neutral-900 hover:text-white'
                                }`}
                              >
                                <CreditCard className="w-3 h-3" />{' '}
                                {team.status === 'Payment Proof Submitted'
                                  ? 'Verify & Accept'
                                  : 'Reconcile Fee'}
                              </button>
                              <button
                                type="button"
                                onClick={() => setViewingDoc(generateConfirmationLetter(team))}
                                className="px-2 py-1 border border-neutral-300 text-[11px] text-neutral-700 hover:border-neutral-900"
                                title="Confirmation Letter"
                              >
                                Letter
                              </button>
                              <button
                                type="button"
                                onClick={() => setViewingDoc(generateOfficialInvoice(team))}
                                className="px-2 py-1 border border-neutral-300 text-[11px] text-neutral-700 hover:border-neutral-900"
                                title="Official Invoice"
                              >
                                Invoice
                              </button>
                              <button
                                type="button"
                                onClick={() => setViewingDoc(generatePaymentReceipt(team))}
                                className="px-2 py-1 border border-neutral-300 text-[11px] text-neutral-700 hover:border-neutral-900"
                                title="Payment Receipt"
                              >
                                Receipt
                              </button>
                              <button
                                type="button"
                                onClick={() => setViewingDoc(generateMalaysiaVisaLetter(team))}
                                className="px-2 py-1 border border-neutral-300 text-[11px] text-neutral-700 hover:border-neutral-900"
                                title="Visa Support Letter"
                              >
                                Visa
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            renderPermissionLocked('Registrations & Payments')
          ))}

        {/* TAB: ARBITRATORS DIRECTORY */}
        {activeTab === 'arbitrators' &&
          (hasPerm('registrations') ? (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-serif font-semibold text-neutral-900">
                    Arbitrators Panel ({arbitrators.length})
                  </h2>
                  <p className="text-xs text-neutral-600 mt-0.5">
                    Review arbitrator credentials, conflict disclosures, and general/elimination round availability.
                  </p>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 absolute left-3 top-2.5 text-neutral-400" />
                  <input
                    type="text"
                    value={arbSearch}
                    onChange={(e) => setArbSearch(e.target.value)}
                    placeholder="Search arbitrator, firm, jurisdiction..."
                    className="w-full pl-9 pr-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-900 focus:outline-none focus:border-neutral-900"
                  />
                </div>
              </div>

              <div className="border border-neutral-200 overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-neutral-50 border-b border-neutral-200 font-mono text-[11px] uppercase tracking-wider text-neutral-600">
                    <tr>
                      <th className="py-3 px-4">Arbitrator</th>
                      <th className="py-3 px-4">Firm / Chambers</th>
                      <th className="py-3 px-4">Jurisdiction</th>
                      <th className="py-3 px-4">Declared Conflicts</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {filteredArbs.map((arb) => (
                      <tr key={arb.id} className="hover:bg-neutral-50/70">
                        <td className="py-3.5 px-4">
                          <div className="font-serif font-semibold text-sm text-neutral-900">
                            {arb.prefix ? `${arb.prefix} ` : ''}
                            {arb.name}
                          </div>
                          <div className="text-[11px] font-mono text-neutral-500">{arb.email}</div>
                        </td>
                        <td className="py-3.5 px-4 text-neutral-800">
                          <div>{arb.institution}</div>
                          <div className="text-[11px] text-neutral-500">
                            {arb.primaryOccupation || arb.title}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-neutral-700">{arb.jurisdiction}</td>
                        <td className="py-3.5 px-4 text-neutral-700">
                          {arb.conflictUniversities && arb.conflictUniversities.length > 0
                            ? arb.conflictUniversities.join(', ')
                            : 'None declared'}
                        </td>
                        <td className="py-3.5 px-4">
                          <select
                            value={arb.status || 'Confirmed'}
                            onChange={(e) =>
                              setArbitrators((prev) =>
                                prev.map((a) =>
                                  a.id === arb.id
                                    ? { ...a, status: e.target.value as Arbitrator['status'] }
                                    : a
                                )
                              )
                            }
                            className="px-2 py-1 text-xs border border-neutral-300 bg-white text-neutral-900"
                          >
                            <option value="Confirmed">Confirmed</option>
                            <option value="Pending Confirmation">Pending Confirmation</option>
                            <option value="Standby">Standby</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            renderPermissionLocked('Arbitrators Panel')
          ))}

        {/* TAB: ZOOM ROOMS (HYBRID POOL + PER-HEARING OVERRIDE) */}
        {activeTab === 'zoom-rooms' &&
          (hasPerm('zoomRooms') ? (
            <ZoomManagerPortal
              matchups={matchups}
              setMatchups={setMatchups}
              teams={teams}
              arbitrators={arbitrators}
              zoomRooms={zoomRooms}
              setZoomRooms={setZoomRooms}
              embedded
            />
          ) : (
            renderPermissionLocked('Zoom Rooms & Session Links')
          ))}

        {/* TAB: CONFIGURABLE SCORING ENGINE */}
        {activeTab === 'scoring-engine' &&
          (hasPerm('scoring') ? (
            <AdminScoringConfigurator
              scoringEngine={scoringEngine}
              setScoringEngine={setScoringEngine}
              canEdit={hasPerm('scoring')}
            />
          ) : (
            renderPermissionLocked('Scoring Engine & Standings')
          ))}

        {/* TAB: CASE PDFS & ROLE SOPS */}
        {activeTab === 'case-sops' &&
          (hasPerm('caseAndSops') ? (
            <AdminCaseAndSopsManager
              casePdfSlots={casePdfSlots}
              setCasePdfSlots={setCasePdfSlots}
              roleSops={roleSops}
              setRoleSops={setRoleSops}
              canEdit={hasPerm('caseAndSops')}
            />
          ) : (
            renderPermissionLocked('Case PDFs & Role SOPs')
          ))}

        {/* TAB: CONFIGURABLE DOCUMENT SUITE */}
        {activeTab === 'doc-suite' &&
          (hasPerm('documents') ? (
            <DocumentSuiteConfigurator
              teams={teams}
              arbitrators={arbitrators}
              layout="split"
              certificateRequests={certificateRequests}
              onReleaseCertificateMember={onReleaseCertificateMember}
              onReleaseCertificateBatch={onReleaseCertificateBatch}
              onUpdateTeamDocument={handleSaveTeamDocument}
              onPreviewDoc={(doc) => setViewingDoc(doc)}
            />
          ) : (
            renderPermissionLocked('Document Suite Engine')
          ))}

        {/* TAB: RECUSALS & MASTER OVERRIDES */}
        {activeTab === 'recusals' &&
          (hasPerm('recusals') ? (
            <div className="border border-neutral-200 bg-white min-h-[600px]">
              <MasterOverridesRecusals
                matchups={matchups}
                setMatchups={setMatchups}
                arbitrators={arbitrators}
                teams={teams}
                recusalRequests={recusalRequests}
                onAdminAcceptRecusalAndInvite={onAdminAcceptRecusalAndInvite}
                onAdminDeclineRecusal={onAdminDeclineRecusal}
                onAdminApproveReinstatement={onAdminApproveReinstatement}
                onAdminDeclineReinstatement={onAdminDeclineReinstatement}
                onAdminDirectRecusal={onAdminDirectRecusal}
                onNotify={notify}
              />
            </div>
          ) : (
            renderPermissionLocked('Recusals & Master Overrides')
          ))}

        {/* TAB: OFFICIAL BULLETINS */}
        {activeTab === 'bulletins' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <form
              onSubmit={handleAddBulletin}
              className="lg:col-span-5 border border-neutral-200 p-6 space-y-4 bg-white self-start"
            >
              <h2 className="text-lg font-serif font-semibold text-neutral-900">
                Publish Official Bulletin
              </h2>
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={newAnnTitle}
                  onChange={(e) => setNewAnnTitle(e.target.value)}
                  placeholder="e.g., Round 2 Zoom Breakout Schedule Published"
                  className="w-full px-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
                  Category
                </label>
                <select
                  value={newAnnCategory}
                  onChange={(e) =>
                    setNewAnnCategory(
                      e.target.value as 'Schedule & Rooms' | 'Important Notice'
                    )
                  }
                  className="w-full px-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-900"
                >
                  <option value="Important Notice">Important Notice</option>
                  <option value="Schedule & Rooms">Schedule &amp; Rooms</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
                  Message from Organising Committee
                </label>
                <textarea
                  rows={4}
                  required
                  value={newAnnContent}
                  onChange={(e) => setNewAnnContent(e.target.value)}
                  placeholder="Enter official bulletin copy..."
                  className="w-full px-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-900"
                />
              </div>
              <label className="inline-flex items-center gap-2 text-xs text-neutral-800 cursor-pointer">
                <input
                  type="checkbox"
                  checked={newAnnPinned}
                  onChange={(e) => setNewAnnPinned(e.target.checked)}
                  className="accent-neutral-900"
                />
                Pin to top of Bulletins page
              </label>
              <button
                type="submit"
                className="w-full py-2.5 bg-neutral-900 text-white text-xs font-medium uppercase tracking-wider hover:bg-neutral-800 inline-flex items-center justify-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                Publish Bulletin
              </button>
            </form>

            <div className="lg:col-span-7 space-y-3">
              {announcements
                .filter(
                  (a) =>
                    a.category !== 'Procedural Order' && a.category !== 'Scoring Update'
                )
                .map((ann) => (
                  <div
                    key={ann.id}
                    className="border border-neutral-200 p-5 bg-white flex items-start justify-between gap-4"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-[11px] font-mono text-neutral-500">
                        <span className="px-2 py-0.5 border border-neutral-300 text-neutral-900">
                          {ann.category}
                        </span>
                        <span>{ann.date}</span>
                        {ann.isPinned && <span className="font-semibold text-neutral-900">PINNED</span>}
                      </div>
                      <h3 className="text-base font-serif font-semibold text-neutral-900">
                        {ann.title}
                      </h3>
                      <p className="text-xs text-neutral-700 leading-relaxed">{ann.content}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setAnnouncements((prev) => prev.filter((item) => item.id !== ann.id))
                      }
                      className="p-2 border border-neutral-300 text-neutral-600 hover:border-neutral-900 hover:text-neutral-900 shrink-0"
                      title="Delete bulletin"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* TAB: ACCESS POLICIES & INDIVIDUAL CREDENTIALS */}
        {activeTab === 'access-credentials' &&
          (hasPerm('siteSettings') || activeAdminSeat === 'primary' ? (
            <AdminAccessAndCredentialsPanel
              teams={teams}
              setTeams={setTeams}
              arbitrators={arbitrators}
              adminSeats={adminSeats}
              zoomManagers={zoomManagers}
              setZoomManagers={setZoomManagers}
              accessSettings={accessSettings}
              setAccessSettings={setAccessSettings}
              currentPhase={currentPhase}
              currentUser={currentUser}
              onRequestRealAdminLogin={onRequestRealAdminLogin}
              onNotify={notify}
            />
          ) : (
            renderPermissionLocked('Access Policies & User Credentials')
          ))}

        {/* TAB: SITE HEADER & ADMIN ASSISTANTS */}
        {activeTab === 'site-assistants' &&
          (hasPerm('siteSettings') || activeAdminSeat === 'primary' ? (
            <AdminSiteAndAssistantsManager
              siteHeaderConfig={siteHeaderConfig}
              setSiteHeaderConfig={setSiteHeaderConfig}
              adminSeats={adminSeats}
              setAdminSeats={setAdminSeats}
              activeAdminSeat={activeAdminSeat}
              canEditSiteSettings={hasPerm('siteSettings')}
            />
          ) : (
            renderPermissionLocked('Site Header & Admin Assistants')
          ))}
        </div>
        </div>

        {/* Pinnable, Resizable & Movable Admin Control Rail */}
        <AdminControlRail
          prefs={railPrefs}
          setPrefs={setRailPrefs}
          pendingRecusalCount={pendingRecusalCount}
          renderContent={(module: RailModule) => (
            <>
              {module === 'ai' && (
                <AdminAIAssistant
                  teams={teams}
                  arbitrators={arbitrators}
                  matchups={matchups}
                />
              )}
              {module === 'docs' &&
                (hasPerm('documents') ? (
                  <div className="p-3">
                    <DocumentSuiteConfigurator
                      teams={teams}
                      arbitrators={arbitrators}
                      layout="compact"
                      certificateRequests={certificateRequests}
                      onReleaseCertificateMember={onReleaseCertificateMember}
                      onReleaseCertificateBatch={onReleaseCertificateBatch}
                      onUpdateTeamDocument={handleSaveTeamDocument}
                      onPreviewDoc={(doc) => setViewingDoc(doc)}
                    />
                  </div>
                ) : (
                  <div className="p-6">{renderPermissionLocked('Document Suite')}</div>
                ))}
              {module === 'overrides' &&
                (hasPerm('recusals') ? (
                  <MasterOverridesRecusals
                    matchups={matchups}
                    setMatchups={setMatchups}
                    arbitrators={arbitrators}
                    teams={teams}
                    recusalRequests={recusalRequests}
                    onAdminAcceptRecusalAndInvite={onAdminAcceptRecusalAndInvite}
                    onAdminDeclineRecusal={onAdminDeclineRecusal}
                    onAdminApproveReinstatement={onAdminApproveReinstatement}
                    onAdminDeclineReinstatement={onAdminDeclineReinstatement}
                    onAdminDirectRecusal={onAdminDirectRecusal}
                    onNotify={notify}
                  />
                ) : (
                  <div className="p-6">
                    {renderPermissionLocked('Recusals & Master Overrides')}
                  </div>
                ))}
            </>
          )}
        />
      </div>

      {/* 3-Tier Fee Reconciliation Modal */}
      {verifyTeam && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white border-2 border-neutral-900 max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <h3 className="text-lg font-serif font-semibold text-neutral-900">
                Reconcile Registration Fee
              </h3>
              <button onClick={() => setVerifyTeam(null)}>
                <X className="w-4 h-4 text-neutral-600" />
              </button>
            </div>
            <p className="text-xs text-neutral-700">
              University: <strong>{verifyTeam.institution}</strong>
            </p>
            <div>
              <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
                Amount Received (HKD)
              </label>
              <input
                type="number"
                value={verifyAmountInput}
                onChange={(e) => setVerifyAmountInput(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm font-mono border border-neutral-300 bg-white text-neutral-900"
              />
              <p className="text-[11px] text-neutral-500 mt-1.5">
                ≥ HK$780: Paid in Full · HK$720–779: Bank/PayPal Shortfall (Accredited) · &lt; HK$720: Balance Outstanding
              </p>
            </div>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setVerifyTeam(null)}
                className="px-4 py-2 border border-neutral-300 text-xs text-neutral-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmPaymentTier}
                className="px-4 py-2 bg-neutral-900 text-white text-xs font-medium uppercase tracking-wider hover:bg-neutral-800"
              >
                Save Reconciliation
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Document Preview Modal */}
      {viewingDoc && (
        <DocumentModal document={viewingDoc} onClose={() => setViewingDoc(null)} />
      )}
    </div>
  );
};
