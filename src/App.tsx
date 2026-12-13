import React, { useState, useEffect } from 'react';
import {
  Role,
  TournamentPhase,
  Team,
  Arbitrator,
  HearingMatchup,
  ScoringSettings,
  AnnouncementItem,
  OfficialDocument,
  TribunalScoresheet,
  RecusalWorkflowRequest,
  TribunalSeatPosition,
  SiteHeaderConfig,
  ZoomRoomPoolItem,
  CasePdfSlot,
  RoleSopDocument,
  ConfigurableScoringEngine,
  AdminAssistantProfile,
  AdminSeatId,
  CompetitionAccessSettings,
  ZoomManagerProfile,
  CertificateRequest,
  AuthSessionUser,
  GeneratedDocument,
} from './types';
import {
  INITIAL_TEAMS,
  INITIAL_ARBITRATORS,
  INITIAL_MATCHUPS,
  INITIAL_SETTINGS,
  INITIAL_ANNOUNCEMENTS,
  INITIAL_DOCUMENTS,
  INITIAL_RECUSAL_REQUESTS,
} from './tournamentData';
import {
  loadSiteHeaderConfig,
  saveSiteHeaderConfig,
  loadZoomRoomPool,
  saveZoomRoomPool,
  loadCasePdfSlots,
  saveCasePdfSlots,
  loadRoleSops,
  saveRoleSops,
  loadAdminSeats,
  saveAdminSeats,
  loadConfigurableVenues,
  saveConfigurableVenues,
  loadAccessSettings,
  saveAccessSettings,
  loadZoomManagers,
  saveZoomManagers,
  loadCertificateRequests,
  saveCertificateRequests,
} from './services/platformConfig';
import {
  getScoringEngineConfig,
  saveScoringEngineConfig,
} from './services/scoringConfig';
import {
  DocumentEngineConfig,
  generateConfigurableParticipationCertificate,
} from './services/documentGenerator';
import { syncAuthDirectory, logoutSession } from './services/authClient';
import { Navbar } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { AdminPortal } from './components/AdminPortal';
import { Matchups } from './components/Matchups';
import { JudgeScoringSheet } from './components/JudgeScoringSheet';
import { StandingsPage } from './components/StandingsPage';
import { RegistrationPage } from './components/RegistrationPage';
import { CaseBrief } from './components/CaseBrief';
import { Announcements } from './components/Announcements';
import { ContactPage } from './components/ContactPage';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SecureMessaging } from './components/SecureMessaging';

// Consolidated Role Portals (Admin, Arbitrator, University Team, Zoom Manager)
import { ArbitratorPortal } from './components/portals/ArbitratorPortal';
import { TeamPortal } from './components/portals/TeamPortal';
import { ZoomManagerPortal } from './components/portals/ZoomManagerPortal';
import { PortalAuthGate } from './components/PortalAuthGate';

import { Lock, ArrowLeft, MessageSquare, LogOut } from 'lucide-react';

export default function App() {
  // Core persistent competition state (auto-backfills missing member emails on older cached teams)
  const [teams, setTeams] = useState<Team[]>(() => {
    const saved = localStorage.getItem('apac_vis_teams');
    if (!saved) return INITIAL_TEAMS;
    try {
      const parsed: Team[] = JSON.parse(saved);
      if (!Array.isArray(parsed) || parsed.length === 0) return INITIAL_TEAMS;
      return parsed.map((team) => {
        const seedTeam = INITIAL_TEAMS.find((t) => t.id === team.id);
        const contactEmail =
          team.contactPersonEmail || seedTeam?.contactPersonEmail || `contact.${team.id}@university.edu`;
        const normalizedOralists = (team.oralists || []).map((o, idx) => {
          const seedOralist =
            seedTeam?.oralists.find((so) => so.id === o.id || so.name === o.name) ||
            seedTeam?.oralists[idx];
          const slug = o.name.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '') || `member${idx + 1}`;
          const domain = contactEmail.includes('@') ? contactEmail.split('@')[1] : 'university.edu';
          return {
            ...o,
            email: o.email || seedOralist?.email || `${slug}@${domain}`,
            isPrimaryMember:
              typeof o.isPrimaryMember === 'boolean'
                ? o.isPrimaryMember
                : seedOralist?.isPrimaryMember ||
                  (o.email || '').toLowerCase() === contactEmail.toLowerCase(),
          };
        });
        return {
          ...team,
          contactPersonEmail: contactEmail,
          oralists: normalizedOralists,
        };
      });
    } catch {
      return INITIAL_TEAMS;
    }
  });

  const [arbitrators, setArbitrators] = useState<Arbitrator[]>(() => {
    const saved = localStorage.getItem('apac_vis_arbitrators');
    return saved ? JSON.parse(saved) : INITIAL_ARBITRATORS;
  });

  const [matchups, setMatchups] = useState<HearingMatchup[]>(() => {
    const saved = localStorage.getItem('apac_vis_matchups');
    return saved ? JSON.parse(saved) : INITIAL_MATCHUPS;
  });

  const [scoringSettings, setScoringSettings] = useState<ScoringSettings>(() => {
    const saved = localStorage.getItem('apac_vis_settings');
    return saved ? JSON.parse(saved) : INITIAL_SETTINGS;
  });

  const [scoringEngine, setScoringEngine] = useState<ConfigurableScoringEngine>(() =>
    getScoringEngineConfig()
  );

  const [announcements, setAnnouncements] = useState<AnnouncementItem[]>(() => {
    const saved = localStorage.getItem('apac_vis_announcements');
    return saved ? JSON.parse(saved) : INITIAL_ANNOUNCEMENTS;
  });

  const [documents, setDocuments] = useState<OfficialDocument[]>(() => {
    const saved = localStorage.getItem('apac_vis_documents');
    return saved ? JSON.parse(saved) : INITIAL_DOCUMENTS;
  });

  const [recusalRequests, setRecusalRequests] = useState<RecusalWorkflowRequest[]>(() => {
    const saved = localStorage.getItem('apac_vis_recusal_requests');
    return saved ? JSON.parse(saved) : INITIAL_RECUSAL_REQUESTS;
  });

  // Configurable platform stores
  const [siteHeaderConfig, setSiteHeaderConfig] = useState<SiteHeaderConfig>(() =>
    loadSiteHeaderConfig()
  );
  const [zoomRooms, setZoomRooms] = useState<ZoomRoomPoolItem[]>(() => loadZoomRoomPool());
  const [venues, setVenues] = useState<string[]>(() => loadConfigurableVenues());
  const [casePdfSlots, setCasePdfSlots] = useState<CasePdfSlot[]>(() => loadCasePdfSlots());
  const [roleSops, setRoleSops] = useState<RoleSopDocument[]>(() => loadRoleSops());
  const [adminSeats, setAdminSeats] = useState<AdminAssistantProfile[]>(() =>
    loadAdminSeats()
  );
  const [activeAdminSeat, setActiveAdminSeat] = useState<AdminSeatId>('primary');

  // Access Policy, Zoom Managers & Post-Competition Certificate Requests
  const [accessSettings, setAccessSettings] = useState<CompetitionAccessSettings>(() =>
    loadAccessSettings()
  );
  const [zoomManagers, setZoomManagers] = useState<ZoomManagerProfile[]>(() =>
    loadZoomManagers()
  );
  const [certificateRequests, setCertificateRequests] = useState<CertificateRequest[]>(() =>
    loadCertificateRequests()
  );

  // Authenticated session held strictly in React memory (never persisted to localStorage)
  const [currentUser, setCurrentUser] = useState<AuthSessionUser | null>(null);

  const [currentPhase, setCurrentPhase] = useState<TournamentPhase>('General Rounds (Online)');
  const [currentTab, setCurrentTab] = useState<string>('home');
  const [activeRole, setActiveRole] = useState<Role>('team');
  const [activeScoresheetMatchId, setActiveScoresheetMatchId] = useState<string>('');
  const [selectedTeamId, setSelectedTeamId] = useState<string>('');
  const [selectedArbitratorId, setSelectedArbitratorId] = useState<string>(
    INITIAL_ARBITRATORS[0]?.id || ''
  );
  const [accessNotice, setAccessNotice] = useState<string | null>(null);

  // Persist to LocalStorage
  useEffect(() => {
    localStorage.setItem('apac_vis_teams', JSON.stringify(teams));
  }, [teams]);

  useEffect(() => {
    localStorage.setItem('apac_vis_arbitrators', JSON.stringify(arbitrators));
  }, [arbitrators]);

  useEffect(() => {
    localStorage.setItem('apac_vis_matchups', JSON.stringify(matchups));
  }, [matchups]);

  useEffect(() => {
    localStorage.setItem('apac_vis_settings', JSON.stringify(scoringSettings));
  }, [scoringSettings]);

  useEffect(() => {
    saveScoringEngineConfig(scoringEngine);
  }, [scoringEngine]);

  useEffect(() => {
    localStorage.setItem('apac_vis_announcements', JSON.stringify(announcements));
  }, [announcements]);

  useEffect(() => {
    localStorage.setItem('apac_vis_recusal_requests', JSON.stringify(recusalRequests));
  }, [recusalRequests]);

  useEffect(() => {
    saveSiteHeaderConfig(siteHeaderConfig);
    document.title = `${siteHeaderConfig.competitionName} ${siteHeaderConfig.editionTag}`;
  }, [siteHeaderConfig]);

  useEffect(() => {
    saveZoomRoomPool(zoomRooms);
  }, [zoomRooms]);

  useEffect(() => {
    saveConfigurableVenues(venues);
  }, [venues]);

  useEffect(() => {
    saveCasePdfSlots(casePdfSlots);
  }, [casePdfSlots]);

  useEffect(() => {
    saveRoleSops(roleSops);
  }, [roleSops]);

  useEffect(() => {
    saveAdminSeats(adminSeats);
  }, [adminSeats]);

  useEffect(() => {
    saveAccessSettings(accessSettings);
  }, [accessSettings]);

  useEffect(() => {
    saveZoomManagers(zoomManagers);
  }, [zoomManagers]);

  useEffect(() => {
    saveCertificateRequests(certificateRequests);
  }, [certificateRequests]);

  // Keep server auth directory synchronized with current teams, arbitrators, zoom managers, admin seats & global policy
  useEffect(() => {
    syncAuthDirectory({
      teams,
      arbitrators,
      zoomManagers,
      adminSeats,
      globalTeamMemberAccess: accessSettings.globalTeamMemberAccess,
    });
  }, [
    teams,
    arbitrators,
    zoomManagers,
    adminSeats,
    accessSettings.globalTeamMemberAccess,
    currentUser,
  ]);

  const portalTabForRole = (role: Role): string => {
    switch (role) {
      case 'admin':
        return 'admin';
      case 'arbitrator':
        return 'arbitrator-portal';
      case 'team':
        return 'team-portal';
      case 'zoom-manager':
        return 'zoom-manager-portal';
    }
  };

  const applyAuthenticatedUser = (user: AuthSessionUser) => {
    setCurrentUser(user);
    setActiveRole(user.portalRole);
    if (user.adminSeatId) setActiveAdminSeat(user.adminSeatId);
    if (user.linkedTeamId) setSelectedTeamId(user.linkedTeamId);
    if (user.linkedArbitratorId) setSelectedArbitratorId(user.linkedArbitratorId);

    // Stay on scoring/standings if authorized, otherwise enter user's portal
    if (
      (currentTab === 'scoring' &&
        (user.portalRole === 'admin' || user.portalRole === 'arbitrator')) ||
      (currentTab === 'standings' && user.portalRole === 'admin')
    ) {
      return;
    }
    setCurrentTab(portalTabForRole(user.portalRole));
  };

  const handleSignOut = async () => {
    await logoutSession();
    setCurrentUser(null);
    if (
      [
        'admin',
        'team-portal',
        'arbitrator-portal',
        'zoom-manager-portal',
        'scoring',
        'standings',
      ].includes(currentTab)
    ) {
      setCurrentTab('home');
    }
  };

  const handleRequestRealAdminLogin = async () => {
    await logoutSession();
    setCurrentUser(null);
    setActiveRole('admin');
    setCurrentTab('admin');
  };

  const handleOpenSignIn = (role?: Role) => {
    if (role) setActiveRole(role);
    setCurrentTab('auth');
  };

  // Switching to a different role from the Portals dropdown cleanly signs out the previous role
  // so testers immediately land on the selected role's Sign In screen with that role auto-populated.
  const handleSelectPortalRole = async (targetRole: Role, portalId: string) => {
    if (currentUser && currentUser.portalRole !== targetRole) {
      await logoutSession();
      setCurrentUser(null);
    }
    setActiveRole(targetRole);
    setCurrentTab(portalId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Post-Competition Certificates of Participation: Team Request + Admin Release (Per-Member & Batch)
  const handleRequestCertificates = (request: CertificateRequest) => {
    setCertificateRequests((prev) => {
      const existingIdx = prev.findIndex((r) => r.teamId === request.teamId);
      if (existingIdx === -1) {
        return [request, ...prev];
      }
      const existing = prev[existingIdx];
      // Preserve any already-released items while appending/updating pending members
      const mergedItems = request.items.map((incoming) => {
        const prior = existing.items.find((i) => i.memberId === incoming.memberId);
        if (prior && prior.releaseStatus === 'Released') {
          return prior;
        }
        return incoming;
      });
      const releasedCount = mergedItems.filter((i) => i.releaseStatus === 'Released').length;
      const nextStatus: CertificateRequest['status'] =
        releasedCount === mergedItems.length && mergedItems.length > 0
          ? 'Fully Released'
          : releasedCount > 0
          ? 'Partially Released'
          : 'Pending';

      const updatedReq: CertificateRequest = {
        ...existing,
        requestedByName: request.requestedByName,
        requestedByEmail: request.requestedByEmail,
        requestedAt: request.requestedAt,
        status: nextStatus,
        items: mergedItems,
      };
      const copy = [...prev];
      copy[existingIdx] = updatedReq;
      return copy;
    });
  };

  const handleReleaseCertificateMember = (
    requestId: string,
    memberId: string,
    configOverride: DocumentEngineConfig
  ) => {
    const req = certificateRequests.find((r) => r.id === requestId);
    if (!req) return;
    const team = teams.find((t) => t.id === req.teamId);
    if (!team) return;

    const nowDate = new Date().toISOString().slice(0, 10);
    const issuedByLabel = currentUser?.displayName || activeSeat?.name || 'Organising Committee';
    let releasedDoc: GeneratedDocument | null = null;

    setCertificateRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        const updatedItems = r.items.map((item) => {
          if (item.memberId !== memberId) return item;
          const certMeta = generateConfigurableParticipationCertificate(
            team,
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
              configOverride,
            }
          );
          const resolvedSerial =
            certMeta.docNumber ||
            certMeta.serialNumber ||
            `CERT-2027-${team.teamCode}-${item.memberId}`;
          releasedDoc = {
            id: `cert-${team.id}-${item.memberId}-${Date.now()}`,
            type: 'Team Stage & Participation Certificate',
            docNumber: resolvedSerial,
            title: certMeta.title,
            issuedDate: nowDate,
            issuedBy: issuedByLabel,
            recipientName: item.memberName,
            recipientInstitution: team.institution,
            contentData: {
              memberId: item.memberId,
              htmlContent: certMeta.htmlContent,
            },
          };
          return {
            ...item,
            releaseStatus: 'Released' as const,
            serialNumber: resolvedSerial,
            releasedAt: nowDate,
            releasedBy: issuedByLabel,
            htmlContent: certMeta.htmlContent,
          };
        });

        const allReleased = updatedItems.every((i) => i.releaseStatus === 'Released');
        const someReleased = updatedItems.some((i) => i.releaseStatus === 'Released');
        return {
          ...r,
          status: allReleased
            ? 'Fully Released'
            : someReleased
            ? 'Partially Released'
            : 'Pending',
          items: updatedItems,
        };
      })
    );

    if (releasedDoc) {
      const docToSave = releasedDoc;
      setTeams((prev) =>
        prev.map((t) =>
          t.id === team.id
            ? {
                ...t,
                generatedDocs: [...(t.generatedDocs || []), docToSave],
              }
            : t
        )
      );
    }
  };

  const handleReleaseCertificateBatch = (
    requestId: string,
    configOverride: DocumentEngineConfig
  ) => {
    const req = certificateRequests.find((r) => r.id === requestId);
    if (!req) return;
    const team = teams.find((t) => t.id === req.teamId);
    if (!team) return;

    const nowDate = new Date().toISOString().slice(0, 10);
    const issuedByLabel = currentUser?.displayName || activeSeat?.name || 'Organising Committee';
    const newlyReleasedDocs: GeneratedDocument[] = [];

    setCertificateRequests((prev) =>
      prev.map((r) => {
        if (r.id !== requestId) return r;
        const updatedItems = r.items.map((item) => {
          if (item.releaseStatus === 'Released' && item.htmlContent) {
            return item;
          }
          const certMeta = generateConfigurableParticipationCertificate(
            team,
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
              configOverride,
            }
          );
          const resolvedSerial =
            certMeta.docNumber ||
            certMeta.serialNumber ||
            `CERT-2027-${team.teamCode}-${item.memberId}`;
          newlyReleasedDocs.push({
            id: `cert-${team.id}-${item.memberId}-${Date.now()}`,
            type: 'Team Stage & Participation Certificate',
            docNumber: resolvedSerial,
            title: certMeta.title,
            issuedDate: nowDate,
            issuedBy: issuedByLabel,
            recipientName: item.memberName,
            recipientInstitution: team.institution,
            contentData: {
              memberId: item.memberId,
              htmlContent: certMeta.htmlContent,
            },
          });
          return {
            ...item,
            releaseStatus: 'Released' as const,
            serialNumber: resolvedSerial,
            releasedAt: nowDate,
            releasedBy: issuedByLabel,
            htmlContent: certMeta.htmlContent,
          };
        });

        return {
          ...r,
          status: 'Fully Released',
          items: updatedItems,
        };
      })
    );

    if (newlyReleasedDocs.length > 0) {
      setTeams((prev) =>
        prev.map((t) =>
          t.id === team.id
            ? {
                ...t,
                generatedDocs: [...(t.generatedDocs || []), ...newlyReleasedDocs],
              }
            : t
        )
      );
    }
  };

  const liveMatchesCount = matchups.filter((m) => m.status === 'Live Hearing').length;

  const getSeatLabel = (seat: TribunalSeatPosition): string => {
    switch (seat) {
      case 'presidingArbitratorId':
        return 'Presiding Arbitrator';
      case 'coArbitrator1Id':
        return 'Co-Arbitrator 1';
      case 'coArbitrator2Id':
        return 'Co-Arbitrator 2';
      case 'spareArbitrator1Id':
        return 'Standby Arbitrator';
    }
  };

  // 1. Arbitrator initiates Recusal Request -> Admin Workflow
  const handleSubmitRecusalRequest = (
    matchupId: string,
    seatPosition: TribunalSeatPosition,
    arbitratorId: string,
    reason: string
  ) => {
    const arb = arbitrators.find((a) => a.id === arbitratorId);
    if (!arb) return;
    const now = new Date().toLocaleString();

    const newReq: RecusalWorkflowRequest = {
      id: `rec-${Date.now().toString().slice(-6)}`,
      matchupId,
      seatPosition,
      seatLabel: getSeatLabel(seatPosition),
      originalArbitratorId: arbitratorId,
      originalArbitratorName: arb.name,
      reason: reason.trim() || 'Unavailable / Conflict of Interest declared by Arbitrator',
      status: 'Recusal Requested',
      createdAt: now,
      updatedAt: now,
      history: [
        {
          timestamp: now,
          actor: `${arb.name} (Arbitrator)`,
          action: 'Requested Recusal',
          note: reason.trim() || 'Unavailable / Conflict of Interest declared by Arbitrator',
        },
      ],
    };

    setRecusalRequests((prev) => [newReq, ...prev]);
  };

  // 2. Arbitrator changes mind -> Reinstatement Request -> Admin Workflow
  const handleRequestReinstatement = (
    requestId: string,
    arbitratorId: string,
    note: string
  ) => {
    const arb = arbitrators.find((a) => a.id === arbitratorId);
    const now = new Date().toLocaleString();
    const cleanNote =
      note.trim() ||
      'My schedule/conflict has resolved and I am now available to sit on this hearing.';

    setRecusalRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        return {
          ...req,
          previousStatusBeforeReinstatement: req.status,
          status: 'Reinstatement Requested',
          reinstatementNote: cleanNote,
          reinstatementRequestedAt: now,
          updatedAt: now,
          history: [
            ...req.history,
            {
              timestamp: now,
              actor: `${arb?.name || req.originalArbitratorName} (Arbitrator)`,
              action: 'Changed Mind — Requested Reinstatement',
              note: cleanNote,
            },
          ],
        };
      })
    );
  };

  // 3. Admin accepts Recusal & invites Replacement Arbitrator
  const handleAdminAcceptRecusalAndInvite = (
    requestId: string,
    substituteArbitratorId: string,
    adminNote?: string
  ) => {
    const subArb = arbitrators.find((a) => a.id === substituteArbitratorId);
    const targetReq = recusalRequests.find((r) => r.id === requestId);
    if (!targetReq || !subArb) return;
    const now = new Date().toLocaleString();

    setMatchups((prev) =>
      prev.map((m) => {
        if (m.id !== targetReq.matchupId) return m;
        if (m.tribunal[targetReq.seatPosition] === targetReq.originalArbitratorId) {
          return {
            ...m,
            tribunal: {
              ...m.tribunal,
              [targetReq.seatPosition]: '',
            },
          };
        }
        return m;
      })
    );

    setRecusalRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        return {
          ...req,
          status: 'Replacement Invited',
          invitedArbitratorId: subArb.id,
          invitedArbitratorName: subArb.name,
          replacementResponseNote: undefined,
          adminDecisionNote:
            adminNote?.trim() || `Recusal accepted; invitation dispatched to ${subArb.name}.`,
          adminDecidedBy: 'Organising Committee',
          updatedAt: now,
          history: [
            ...req.history,
            {
              timestamp: now,
              actor: 'Organising Committee',
              action: `Accepted Recusal & Invited ${subArb.name}`,
              note:
                adminNote?.trim() ||
                `Replacement request dispatched to ${subArb.name} (${subArb.institution}).`,
            },
          ],
        };
      })
    );
  };

  // 4. Admin declines Recusal
  const handleAdminDeclineRecusal = (requestId: string, adminNote?: string) => {
    const now = new Date().toLocaleString();
    setRecusalRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        return {
          ...req,
          status: 'Recusal Declined by Admin',
          adminDecisionNote:
            adminNote?.trim() ||
            'Recusal declined after review; arbitrator remains assigned to this hearing.',
          adminDecidedBy: 'Organising Committee',
          updatedAt: now,
          history: [
            ...req.history,
            {
              timestamp: now,
              actor: 'Organising Committee',
              action: 'Declined Recusal Request',
              note: adminNote?.trim() || 'Arbitrator remains assigned to this hearing.',
            },
          ],
        };
      })
    );
  };

  // 5. Replacement Arbitrator responds (Accept or Decline)
  const handleReplacementRespond = (
    requestId: string,
    accept: boolean,
    responseNote?: string
  ) => {
    const targetReq = recusalRequests.find((r) => r.id === requestId);
    if (!targetReq || !targetReq.invitedArbitratorId) return;
    const now = new Date().toLocaleString();

    if (accept) {
      setMatchups((prev) =>
        prev.map((m) => {
          if (m.id !== targetReq.matchupId) return m;
          return {
            ...m,
            tribunal: {
              ...m.tribunal,
              [targetReq.seatPosition]: targetReq.invitedArbitratorId!,
            },
          };
        })
      );
    }

    setRecusalRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        return {
          ...req,
          status: accept ? 'Replacement Accepted' : 'Replacement Declined',
          replacementResponseNote:
            responseNote?.trim() ||
            (accept
              ? 'Confirmed — I accept this hearing assignment and have no conflicts.'
              : 'Unable to sit for this hearing slot — returning request to Admin.'),
          updatedAt: now,
          history: [
            ...req.history,
            {
              timestamp: now,
              actor: `${req.invitedArbitratorName || 'Invited Arbitrator'} (Replacement Arbitrator)`,
              action: accept ? 'Accepted Assignment' : 'Declined Assignment',
              note:
                responseNote?.trim() ||
                (accept
                  ? 'Confirmed and seated for this hearing.'
                  : 'Declined assignment; returned to Admin queue.'),
            },
          ],
        };
      })
    );
  };

  // 6. Admin approves Reinstatement
  const handleAdminApproveReinstatement = (requestId: string, adminNote?: string) => {
    const targetReq = recusalRequests.find((r) => r.id === requestId);
    if (!targetReq) return;
    const now = new Date().toLocaleString();

    setMatchups((prev) =>
      prev.map((m) => {
        if (m.id !== targetReq.matchupId) return m;
        return {
          ...m,
          tribunal: {
            ...m.tribunal,
            [targetReq.seatPosition]: targetReq.originalArbitratorId,
          },
        };
      })
    );

    setRecusalRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        const displacedNote = req.invitedArbitratorName
          ? ` (Replaced/withdrew ${req.invitedArbitratorName})`
          : '';
        return {
          ...req,
          status: 'Reinstated',
          adminDecisionNote:
            adminNote?.trim() ||
            `Reinstatement approved — ${req.originalArbitratorName} restored to ${req.seatLabel}${displacedNote}.`,
          adminDecidedBy: 'Organising Committee',
          updatedAt: now,
          history: [
            ...req.history,
            {
              timestamp: now,
              actor: 'Organising Committee',
              action: `Approved Reinstatement (${req.originalArbitratorName} Restored)`,
              note:
                adminNote?.trim() ||
                `Original arbitrator restored to ${req.seatLabel}${displacedNote}.`,
            },
          ],
        };
      })
    );
  };

  // 7. Admin declines Reinstatement
  const handleAdminDeclineReinstatement = (requestId: string, adminNote?: string) => {
    const targetReq = recusalRequests.find((r) => r.id === requestId);
    if (!targetReq) return;
    const now = new Date().toLocaleString();

    if (targetReq.previousStatusBeforeReinstatement === 'Recusal Requested') {
      setMatchups((prev) =>
        prev.map((m) => {
          if (m.id !== targetReq.matchupId) return m;
          if (m.tribunal[targetReq.seatPosition] === targetReq.originalArbitratorId) {
            return {
              ...m,
              tribunal: {
                ...m.tribunal,
                [targetReq.seatPosition]: '',
              },
            };
          }
          return m;
        })
      );
    }

    setRecusalRequests((prev) =>
      prev.map((req) => {
        if (req.id !== requestId) return req;
        const nextStatus =
          req.previousStatusBeforeReinstatement === 'Replacement Invited'
            ? 'Replacement Invited'
            : req.previousStatusBeforeReinstatement === 'Replacement Accepted'
            ? 'Replacement Accepted'
            : req.previousStatusBeforeReinstatement === 'Recusal Requested'
            ? 'Recused - Awaiting Replacement'
            : 'Reinstatement Declined';

        return {
          ...req,
          status: nextStatus,
          adminDecisionNote:
            adminNote?.trim() ||
            `Reinstatement declined — ${
              nextStatus === 'Replacement Accepted'
                ? `${req.invitedArbitratorName} remains seated.`
                : nextStatus === 'Replacement Invited'
                ? `pending invitation to ${req.invitedArbitratorName} remains active.`
                : 'original recusal stands.'
            }`,
          adminDecidedBy: 'Organising Committee',
          updatedAt: now,
          history: [
            ...req.history,
            {
              timestamp: now,
              actor: 'Organising Committee',
              action: 'Declined Reinstatement Request',
              note: adminNote?.trim() || `Kept recusal workflow in status: ${nextStatus}.`,
            },
          ],
        };
      })
    );
  };

  // 8. Admin Direct Recusal Override
  const handleAdminDirectRecusal = (
    matchupId: string,
    seatPosition: TribunalSeatPosition,
    originalArbitratorId: string,
    substituteArbitratorId: string,
    reason: string,
    seatImmediately: boolean
  ) => {
    const origArb = arbitrators.find((a) => a.id === originalArbitratorId);
    const subArb = arbitrators.find((a) => a.id === substituteArbitratorId);
    if (!origArb || !subArb) return;
    const now = new Date().toLocaleString();

    setMatchups((prev) =>
      prev.map((m) => {
        if (m.id !== matchupId) return m;
        return {
          ...m,
          tribunal: {
            ...m.tribunal,
            [seatPosition]: seatImmediately ? subArb.id : '',
          },
        };
      })
    );

    const newReq: RecusalWorkflowRequest = {
      id: `rec-${Date.now().toString().slice(-6)}`,
      matchupId,
      seatPosition,
      seatLabel: getSeatLabel(seatPosition),
      originalArbitratorId: origArb.id,
      originalArbitratorName: origArb.name,
      reason,
      status: seatImmediately ? 'Replacement Accepted' : 'Replacement Invited',
      invitedArbitratorId: subArb.id,
      invitedArbitratorName: subArb.name,
      adminDecisionNote: seatImmediately
        ? `Master Override: Immediately seated ${subArb.name}.`
        : `Admin-initiated recusal: Invitation dispatched to ${subArb.name}.`,
      adminDecidedBy: 'Organising Committee',
      createdAt: now,
      updatedAt: now,
      history: [
        {
          timestamp: now,
          actor: 'Organising Committee',
          action: seatImmediately
            ? `Master Override: Recused ${origArb.name} & Seated ${subArb.name}`
            : `Admin Recused ${origArb.name} & Invited ${subArb.name}`,
          note: reason,
        },
      ],
    };

    setRecusalRequests((prev) => [newReq, ...prev]);
  };

  const handleOpenScoresheet = (matchupId: string) => {
    const effectiveRole = currentUser?.portalRole;
    if (effectiveRole !== 'admin' && effectiveRole !== 'arbitrator') {
      setAccessNotice(
        'Please sign in with an Arbitrator or Admin account to open the Live Scoresheet.'
      );
      setTimeout(() => setAccessNotice(null), 5000);
      setActiveRole('arbitrator');
      setActiveScoresheetMatchId(matchupId);
      setCurrentTab('scoring');
      return;
    }
    setActiveScoresheetMatchId(matchupId);
    setCurrentTab('scoring');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRegisterTeam = (newTeam: Team) => {
    setTeams((prev) => [...prev, newTeam]);
    setSelectedTeamId(newTeam.id);
  };

  const handleRegistrationNavigate = (tab: string, teamId?: string) => {
    if (teamId) setSelectedTeamId(teamId);
    if (tab === 'team-portal') setActiveRole('team');
    setCurrentTab(tab);
  };

  const handleRegisterArbitrator = (newArb: Arbitrator) => {
    setArbitrators((prev) => [...prev, newArb]);
  };

  const handleSubmitScoresheet = (scoresheet: TribunalScoresheet) => {
    setMatchups((prev) =>
      prev.map((m) => {
        if (m.id === scoresheet.matchupId) {
          const submitted = m.scoresSubmittedBy.includes(scoresheet.arbitratorId)
            ? m.scoresSubmittedBy
            : [...m.scoresSubmittedBy, scoresheet.arbitratorId];
          const isClaimantWin =
            scoresheet.claimantTotalTeamScore >= scoresheet.respondentTotalTeamScore;
          return {
            ...m,
            status: 'Verified',
            scoresSubmittedBy: submitted,
            winnerTeamId: isClaimantWin ? m.claimantTeamId : m.respondentTeamId,
            margin: Math.abs(
              scoresheet.claimantTotalTeamScore - scoresheet.respondentTotalTeamScore
            ),
          };
        }
        return m;
      })
    );

    setArbitrators((prev) =>
      prev.map((a) =>
        a.id === scoresheet.arbitratorId
          ? { ...a, roundsJudgedCount: (a.roundsJudgedCount || 0) + 1 }
          : a
      )
    );

    const match = matchups.find((m) => m.id === scoresheet.matchupId);
    if (match) {
      const isClaimantWin =
        scoresheet.claimantTotalTeamScore >= scoresheet.respondentTotalTeamScore;

      setTeams((prev) =>
        prev.map((t) => {
          if (t.id === match.claimantTeamId) {
            const newMatches = t.matchesPlayed + 1;
            const newTotal = t.totalOralScore + scoresheet.claimantTotalTeamScore;
            return {
              ...t,
              wins: t.wins + (isClaimantWin ? 1 : 0),
              losses: t.losses + (isClaimantWin ? 0 : 1),
              matchesPlayed: newMatches,
              totalOralScore: newTotal,
              averageScorePerArbitrator: Number((newTotal / newMatches).toFixed(2)),
              averageOralScore: Number((newTotal / (newMatches * 2)).toFixed(2)),
            };
          }
          if (t.id === match.respondentTeamId) {
            const newMatches = t.matchesPlayed + 1;
            const newTotal = t.totalOralScore + scoresheet.respondentTotalTeamScore;
            return {
              ...t,
              wins: t.wins + (!isClaimantWin ? 1 : 0),
              losses: t.losses + (!isClaimantWin ? 0 : 1),
              matchesPlayed: newMatches,
              totalOralScore: newTotal,
              averageScorePerArbitrator: Number((newTotal / newMatches).toFixed(2)),
              averageOralScore: Number((newTotal / (newMatches * 2)).toFixed(2)),
            };
          }
          return t;
        })
      );
    }
  };

  const renderRestrictedNotice = (
    title: string,
    ruleDesc: string,
    allowedRolesText: string
  ) => (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
      <div className="w-14 h-14 border border-neutral-900 bg-neutral-50 text-neutral-900 mx-auto flex items-center justify-center">
        <Lock className="w-6 h-6" />
      </div>
      <div className="space-y-1">
        <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-neutral-500">
          Confidential Competition Boundary
        </span>
        <h2 className="text-2xl font-serif font-semibold text-neutral-900">{title}</h2>
      </div>
      <p className="text-xs text-neutral-600 max-w-md mx-auto leading-relaxed">
        {ruleDesc}
      </p>
      <div className="p-3.5 bg-neutral-50 border border-neutral-200 text-xs text-neutral-700 max-w-md mx-auto">
        <strong>Authorized Roles:</strong> {allowedRolesText}
        {currentUser && (
          <div className="mt-1 font-mono text-[11px] text-neutral-500">
            Currently signed in as: {currentUser.displayName} ({currentUser.email})
          </div>
        )}
      </div>
      <div className="pt-2 flex flex-wrap items-center justify-center gap-2">
        {currentUser && (
          <button
            onClick={() => setCurrentTab(portalTabForRole(currentUser.portalRole))}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-neutral-900 text-white text-xs font-medium hover:bg-neutral-800"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to My Portal</span>
          </button>
        )}
        <button
          onClick={async () => {
            await logoutSession();
            setCurrentUser(null);
            setCurrentTab('auth');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 border border-neutral-900 bg-white text-neutral-900 text-xs font-medium hover:bg-neutral-100"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out &amp; Switch Account</span>
        </button>
      </div>
    </div>
  );

  const teamSop = roleSops.find((s) => s.roleKey === 'team');
  const arbitratorSop = roleSops.find((s) => s.roleKey === 'arbitrator');
  const activeSeat = adminSeats.find((s) => s.id === activeAdminSeat) || adminSeats[0];

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col bg-white text-neutral-900 font-sans antialiased selection:bg-neutral-900 selection:text-white">
        {/* Global Navigation Bar */}
        <Navbar
          currentTab={currentTab}
          setCurrentTab={setCurrentTab}
          activeRole={currentUser?.portalRole || activeRole}
          setActiveRole={setActiveRole}
          liveMatchCount={liveMatchesCount}
          siteHeaderConfig={siteHeaderConfig}
          currentUser={currentUser}
          onSignOut={handleSignOut}
          onOpenSignIn={handleOpenSignIn}
          onSelectPortalRole={handleSelectPortalRole}
        />

        {accessNotice && (
          <div className="bg-neutral-900 text-white text-xs text-center py-2 px-4 font-mono">
            {accessNotice}
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 bg-white">
          {currentTab === 'home' && (
            <HomePage
              teams={teams}
              arbitrators={arbitrators}
              matchups={matchups}
              currentPhase={currentPhase}
              activeRole={activeRole}
              siteHeaderConfig={siteHeaderConfig}
              onNavigate={setCurrentTab}
              onOpenScoresheet={handleOpenScoresheet}
            />
          )}

          {currentTab === 'matchups' && (
            <Matchups
              matchups={matchups}
              teams={teams}
              arbitrators={arbitrators}
              zoomRooms={zoomRooms}
              onOpenScoresheet={handleOpenScoresheet}
              activeRole={activeRole}
              selectedTeamId={selectedTeamId}
              selectedArbitratorId={selectedArbitratorId}
              onSelectArbitrator={setSelectedArbitratorId}
              recusalRequests={recusalRequests}
              onSubmitRecusalRequest={handleSubmitRecusalRequest}
              onRequestReinstatement={handleRequestReinstatement}
              onReplacementRespond={handleReplacementRespond}
              onNavigate={setCurrentTab}
            />
          )}

          {currentTab === 'auth' && (
            <PortalAuthGate
              targetRole={activeRole}
              teams={teams}
              arbitrators={arbitrators}
              adminSeats={adminSeats}
              zoomManagers={zoomManagers}
              onAuthenticated={applyAuthenticatedUser}
              onDemoLogin={applyAuthenticatedUser}
              onNavigate={setCurrentTab}
            />
          )}

          {currentTab === 'scoring' &&
            (!currentUser ? (
              <PortalAuthGate
                targetRole="arbitrator"
                teams={teams}
                arbitrators={arbitrators}
                adminSeats={adminSeats}
                zoomManagers={zoomManagers}
                onAuthenticated={applyAuthenticatedUser}
                onDemoLogin={applyAuthenticatedUser}
                onNavigate={setCurrentTab}
              />
            ) : currentUser.portalRole === 'admin' || currentUser.portalRole === 'arbitrator' ? (
              <JudgeScoringSheet
                matchups={matchups}
                teams={teams}
                arbitrators={arbitrators}
                scoringEngine={scoringEngine}
                initialMatchupId={activeScoresheetMatchId}
                onBack={() =>
                  setCurrentTab(
                    currentUser.portalRole === 'admin' ? 'admin' : 'arbitrator-portal'
                  )
                }
                onSubmitScoresheet={handleSubmitScoresheet}
              />
            ) : (
              renderRestrictedNotice(
                'Scoring Module Restricted',
                'The scoring evaluation sheet is strictly restricted to the Organising Committee and Arbitrators.',
                'Admin & Arbitrators only'
              )
            ))}

          {currentTab === 'standings' &&
            (!currentUser ? (
              <PortalAuthGate
                targetRole="admin"
                teams={teams}
                arbitrators={arbitrators}
                adminSeats={adminSeats}
                zoomManagers={zoomManagers}
                onAuthenticated={applyAuthenticatedUser}
                onDemoLogin={applyAuthenticatedUser}
                onNavigate={setCurrentTab}
              />
            ) : currentUser.portalRole === 'admin' ? (
              <StandingsPage teams={teams} scoringEngine={scoringEngine} />
            ) : (
              renderRestrictedNotice(
                'Rule 39 Confidentiality: Standings & Oralist Scores',
                'Preliminary rankings and individual oralist scores remain confidential during the General Rounds and are restricted to the Organising Committee.',
                'Admin only'
              )
            ))}

          {currentTab === 'chat' && (
            <SecureMessaging
              activeRole={currentUser?.portalRole || activeRole}
              currentUserName={
                currentUser
                  ? currentUser.displayName
                  : 'Public Visitor'
              }
            />
          )}

          {currentTab === 'register' && (
            <RegistrationPage
              onRegisterTeam={handleRegisterTeam}
              onRegisterArbitrator={handleRegisterArbitrator}
              onNavigate={handleRegistrationNavigate}
            />
          )}

          {currentTab === 'case' && <CaseBrief casePdfSlots={casePdfSlots} />}

          {currentTab === 'announcements' && (
            <Announcements announcements={announcements} />
          )}

          {currentTab === 'contact' && <ContactPage />}

          {/* Dedicated Role Portals (Authenticated Access Required + Optional Demo Switch) */}
          {currentTab === 'admin' &&
            (!currentUser ? (
              <PortalAuthGate
                targetRole="admin"
                teams={teams}
                arbitrators={arbitrators}
                adminSeats={adminSeats}
                zoomManagers={zoomManagers}
                onAuthenticated={applyAuthenticatedUser}
                onDemoLogin={applyAuthenticatedUser}
                onNavigate={setCurrentTab}
              />
            ) : currentUser.portalRole !== 'admin' ? (
              renderRestrictedNotice(
                'Organising Committee Console Restricted',
                'You are currently signed in with a non-administrator account. Sign out and sign in with Primary Admin or Admin Assistant credentials to open the Admin Console.',
                'Primary Admin & Admin Assistants only'
              )
            ) : (
              <AdminPortal
                teams={teams}
                setTeams={setTeams}
                arbitrators={arbitrators}
                setArbitrators={setArbitrators}
                matchups={matchups}
                setMatchups={setMatchups}
                scoringSettings={scoringSettings}
                setScoringSettings={setScoringSettings}
                scoringEngine={scoringEngine}
                setScoringEngine={setScoringEngine}
                announcements={announcements}
                setAnnouncements={setAnnouncements}
                documents={documents}
                setDocuments={setDocuments}
                currentPhase={currentPhase}
                setCurrentPhase={setCurrentPhase}
                onOpenScoresheet={handleOpenScoresheet}
                recusalRequests={recusalRequests}
                onAdminAcceptRecusalAndInvite={handleAdminAcceptRecusalAndInvite}
                onAdminDeclineRecusal={handleAdminDeclineRecusal}
                onAdminApproveReinstatement={handleAdminApproveReinstatement}
                onAdminDeclineReinstatement={handleAdminDeclineReinstatement}
                onAdminDirectRecusal={handleAdminDirectRecusal}
                siteHeaderConfig={siteHeaderConfig}
                setSiteHeaderConfig={setSiteHeaderConfig}
                zoomRooms={zoomRooms}
                setZoomRooms={setZoomRooms}
                venues={venues}
                setVenues={setVenues}
                casePdfSlots={casePdfSlots}
                setCasePdfSlots={setCasePdfSlots}
                roleSops={roleSops}
                setRoleSops={setRoleSops}
                adminSeats={adminSeats}
                setAdminSeats={setAdminSeats}
                activeAdminSeat={activeAdminSeat}
                setActiveAdminSeat={setActiveAdminSeat}
                accessSettings={accessSettings}
                setAccessSettings={setAccessSettings}
                zoomManagers={zoomManagers}
                setZoomManagers={setZoomManagers}
                certificateRequests={certificateRequests}
                onReleaseCertificateMember={handleReleaseCertificateMember}
                onReleaseCertificateBatch={handleReleaseCertificateBatch}
                currentUser={currentUser}
                onRequestRealAdminLogin={handleRequestRealAdminLogin}
              />
            ))}

          {currentTab === 'arbitrator-portal' &&
            (!currentUser ? (
              <PortalAuthGate
                targetRole="arbitrator"
                teams={teams}
                arbitrators={arbitrators}
                adminSeats={adminSeats}
                zoomManagers={zoomManagers}
                onAuthenticated={applyAuthenticatedUser}
                onDemoLogin={applyAuthenticatedUser}
                onNavigate={setCurrentTab}
              />
            ) : currentUser.portalRole !== 'arbitrator' && currentUser.portalRole !== 'admin' ? (
              renderRestrictedNotice(
                'Arbitrator Portal Restricted',
                'This portal is restricted to confirmed Arbitrators and the Organising Committee.',
                'Confirmed Arbitrators & Admin'
              )
            ) : (
              <ArbitratorPortal
                arbitrators={arbitrators}
                matchups={matchups}
                teams={teams}
                zoomRooms={zoomRooms}
                arbitratorSop={arbitratorSop}
                onOpenScoresheet={handleOpenScoresheet}
                selectedArbitratorId={
                  !currentUser.isDemo && currentUser.linkedArbitratorId
                    ? currentUser.linkedArbitratorId
                    : selectedArbitratorId
                }
                onSelectArbitrator={setSelectedArbitratorId}
                recusalRequests={recusalRequests}
                onSubmitRecusalRequest={handleSubmitRecusalRequest}
                onRequestReinstatement={handleRequestReinstatement}
                onReplacementRespond={handleReplacementRespond}
                onNavigate={setCurrentTab}
              />
            ))}

          {currentTab === 'team-portal' &&
            (!currentUser ? (
              <PortalAuthGate
                targetRole="team"
                teams={teams}
                arbitrators={arbitrators}
                adminSeats={adminSeats}
                zoomManagers={zoomManagers}
                onAuthenticated={applyAuthenticatedUser}
                onDemoLogin={applyAuthenticatedUser}
                onNavigate={setCurrentTab}
              />
            ) : currentUser.portalRole !== 'team' && currentUser.portalRole !== 'admin' ? (
              renderRestrictedNotice(
                'University Team Portal Restricted',
                'This portal is restricted to registered University Primary Contacts, verified Individual Team Members, and the Organising Committee.',
                'University Teams & Admin'
              )
            ) : (
              <TeamPortal
                teams={teams}
                matchups={matchups}
                arbitrators={arbitrators}
                zoomRooms={zoomRooms}
                teamSop={teamSop}
                selectedTeamId={
                  currentUser.linkedTeamId ? currentUser.linkedTeamId : selectedTeamId
                }
                currentPhase={currentPhase}
                accessSettings={accessSettings}
                certificateRequests={certificateRequests}
                currentUser={currentUser}
                onRequestCertificates={handleRequestCertificates}
                onUpdateTeam={(updated) =>
                  setTeams((prev) => prev.map((t) => (t.id === updated.id ? updated : t)))
                }
                onNavigate={setCurrentTab}
              />
            ))}

          {currentTab === 'zoom-manager-portal' &&
            (!currentUser ? (
              <PortalAuthGate
                targetRole="zoom-manager"
                teams={teams}
                arbitrators={arbitrators}
                adminSeats={adminSeats}
                zoomManagers={zoomManagers}
                onAuthenticated={applyAuthenticatedUser}
                onDemoLogin={applyAuthenticatedUser}
                onNavigate={setCurrentTab}
              />
            ) : currentUser.portalRole !== 'zoom-manager' &&
              currentUser.portalRole !== 'admin' ? (
              renderRestrictedNotice(
                'Zoom Session Manager Portal Restricted',
                'This portal is restricted to authorised Zoom Session Managers and the Organising Committee.',
                'Zoom Session Managers & Admin'
              )
            ) : (
              <ZoomManagerPortal
                matchups={matchups}
                setMatchups={setMatchups}
                teams={teams}
                arbitrators={arbitrators}
                zoomRooms={zoomRooms}
                setZoomRooms={setZoomRooms}
                onNavigate={setCurrentTab}
              />
            ))}
        </main>

        {/* Crisp Pure White & Dark Ink Legal Footer */}
        <footer className="bg-white text-neutral-700 border-t-2 border-neutral-900 text-xs py-10">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="space-y-2 md:col-span-2">
              <div className="flex items-center gap-2">
                <span className="font-serif font-semibold text-base text-neutral-900 tracking-tight">
                  {siteHeaderConfig.competitionName}
                </span>
                <span className="px-2 py-0.5 border border-neutral-900 text-[10px] font-mono font-semibold text-neutral-900">
                  {siteHeaderConfig.editionTag}
                </span>
              </div>
              <p className="text-xs text-neutral-600 max-w-md leading-relaxed">
                Organised by the Asia Pacific Vis Pre-Moot Organising Committee in partnership with the Asian International Arbitration Centre (AIAC).
              </p>
              <div className="text-[11px] font-mono text-neutral-500 pt-1">
                {siteHeaderConfig.topBannerText}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-mono uppercase tracking-wider font-semibold text-neutral-900 block">
                Role Portals
              </span>
              <ul className="space-y-1.5 text-neutral-600">
                <li>
                  <button
                    onClick={() => handleSelectPortalRole('admin', 'admin')}
                    className="hover:text-neutral-900 hover:underline"
                  >
                    Admin Control Console
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleSelectPortalRole('arbitrator', 'arbitrator-portal')}
                    className="hover:text-neutral-900 hover:underline"
                  >
                    Arbitrator Portal
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => handleSelectPortalRole('team', 'team-portal')}
                    className="hover:text-neutral-900 hover:underline"
                  >
                    University Team Portal
                  </button>
                </li>
                <li>
                  <button
                    onClick={() =>
                      handleSelectPortalRole('zoom-manager', 'zoom-manager-portal')
                    }
                    className="hover:text-neutral-900 hover:underline"
                  >
                    Zoom Manager Portal
                  </button>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <span className="text-[11px] font-mono uppercase tracking-wider font-semibold text-neutral-900 block">
                Competition Resources
              </span>
              <ul className="space-y-1.5 text-neutral-600">
                <li>
                  <button
                    onClick={() => setCurrentTab('register')}
                    className="hover:text-neutral-900 hover:underline"
                  >
                    Registration
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setCurrentTab('case')}
                    className="hover:text-neutral-900 hover:underline"
                  >
                    Case Problem &amp; POs
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setCurrentTab('announcements')}
                    className="hover:text-neutral-900 hover:underline"
                  >
                    Official Bulletins
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setCurrentTab('chat')}
                    className="hover:text-neutral-900 hover:underline"
                  >
                    Comms &amp; Dispatch Desk
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => setCurrentTab('contact')}
                    className="hover:text-neutral-900 hover:underline"
                  >
                    {siteHeaderConfig.contactEmail}
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 pt-4 border-t border-neutral-200 flex flex-col sm:flex-row items-center justify-between text-[11px] text-neutral-500">
            <span>
              © {siteHeaderConfig.editionTag} {siteHeaderConfig.competitionName}. All rights reserved.
            </span>
            <span className="font-mono">{siteHeaderConfig.websiteUrl}</span>
          </div>
        </footer>

        {/* Monochrome Comms Button (No pulsing dot, no glow) */}
        {currentTab !== 'chat' && (
          <aside aria-label="Comms Desk" className="fixed bottom-5 right-5 z-40">
            <button
              onClick={() => setCurrentTab('chat')}
              className="flex items-center gap-2 px-4 py-2.5 bg-neutral-900 text-white hover:bg-neutral-800 border border-neutral-900 shadow-sm transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span className="text-xs font-mono uppercase tracking-wider">Comms Desk</span>
            </button>
          </aside>
        )}
      </div>
    </ErrorBoundary>
  );
}
