import React, { useState, useEffect } from 'react';
import {
  Role,
  AuthSessionUser,
  Team,
  Arbitrator,
  AdminAssistantProfile,
  ZoomManagerProfile,
} from '../types';
import {
  fetchAuthStatus,
  fetchTestingProfiles,
  syncAuthDirectory,
  claimPrimaryAdmin,
  checkEmailEligibility,
  activateIndividualAccount,
  loginWithCredentials,
  AuthEngineStatus,
  EligibilityCheckResponse,
  TestingCredentialProfile,
} from '../services/authClient';
import {
  ShieldCheck,
  KeyRound,
  UserCheck,
  Lock,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Users,
  Gavel,
  Video,
  Eye,
  EyeOff,
} from 'lucide-react';

interface PortalAuthGateProps {
  targetRole?: Role;
  teams: Team[];
  arbitrators: Arbitrator[];
  adminSeats: AdminAssistantProfile[];
  zoomManagers: ZoomManagerProfile[];
  onAuthenticated: (user: AuthSessionUser) => void;
  onDemoLogin: (user: AuthSessionUser) => void;
  onNavigate?: (tab: string) => void;
}

const ROLE_LABELS: Record<Role, { title: string; subtitle: string }> = {
  admin: {
    title: 'Organising Committee Console',
    subtitle: 'Sign in with Primary Admin or Admin Assistant credentials.',
  },
  team: {
    title: 'University Team Portal',
    subtitle:
      'Primary Contacts may sign in once Confirmation & Invoice are issued. Individual Team Members may activate credentials once payment proof is verified and the team is officially accepted.',
  },
  arbitrator: {
    title: 'Arbitrator Portal',
    subtitle:
      'Confirmed Arbitrators may sign in or activate individual credentials using their registered email.',
  },
  'zoom-manager': {
    title: 'Zoom Session Manager Portal',
    subtitle: 'Authorized Session Managers sign in with their individual credentials.',
  },
};

export const PortalAuthGate: React.FC<PortalAuthGateProps> = ({
  targetRole,
  teams,
  arbitrators,
  adminSeats,
  zoomManagers,
  onAuthenticated,
  onDemoLogin,
  onNavigate,
}) => {
  const [mode, setMode] = useState<'login' | 'activate' | 'claim-admin'>('login');
  const [authStatus, setAuthStatus] = useState<AuthEngineStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Login Form
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Ephemeral Testing Mode Auto-Fill Profiles (server-provided only while ADMIN_PASSCODE is unset)
  const [testingModeActive, setTestingModeActive] = useState(false);
  const [testingProfiles, setTestingProfiles] = useState<TestingCredentialProfile[]>([]);
  const [selectedTestProfileKey, setSelectedTestProfileKey] = useState<string>('');

  // Activate Account Form
  const [activateEmail, setActivateEmail] = useState('');
  const [eligibility, setEligibility] = useState<EligibilityCheckResponse | null>(null);
  const [activateUsername, setActivateUsername] = useState('');
  const [activatePassword, setActivatePassword] = useState('');
  const [activateConfirmPassword, setActivateConfirmPassword] = useState('');

  // First-Run Primary Admin Claim Form
  const [claimEmail, setClaimEmail] = useState('admin@apacvispremoot.com');
  const [claimName, setClaimName] = useState('Primary Administrator');
  const [claimPassword, setClaimPassword] = useState('');
  const [claimConfirmPassword, setClaimConfirmPassword] = useState('');

  const applyTestingProfile = (profile: TestingCredentialProfile) => {
    setSelectedTestProfileKey(profile.key);
    setIdentifier(profile.email);
    setPassword(profile.password);
    setMode('login');
    setErrorMsg(null);
  };

  useEffect(() => {
    let mounted = true;
    const loadAuthAndTestProfiles = async () => {
      try {
        // Ensure server auth directory is hydrated before requesting role-specific test credentials
        await syncAuthDirectory({
          teams,
          arbitrators,
          zoomManagers,
          adminSeats,
        });

        const [st, testData] = await Promise.all([
          fetchAuthStatus(),
          fetchTestingProfiles(),
        ]);
        if (!mounted) return;
        setAuthStatus(st);
        if (st.primaryAdminEmail) setClaimEmail(st.primaryAdminEmail);

        if (testData.testingModeActive && testData.profiles.length > 0) {
          setTestingModeActive(true);
          setTestingProfiles(testData.profiles);

          // Strictly match the requested portal role — NEVER silently fall back to Admin on Team/Arbitrator/Zoom portals
          const matchedForTarget = targetRole
            ? testData.profiles.find((p) => p.portalRole === targetRole)
            : testData.profiles[0];

          if (matchedForTarget) {
            setSelectedTestProfileKey(matchedForTarget.key);
            setIdentifier(matchedForTarget.email);
            setPassword(matchedForTarget.password);
          } else {
            setSelectedTestProfileKey('');
            setIdentifier('');
            setPassword('');
          }
          setMode('login');
        } else {
          setTestingModeActive(false);
          setTestingProfiles([]);
          if (!st.adminClaimed && !st.envPasscodeActive && targetRole === 'admin') {
            setMode('claim-admin');
          }
        }
      } catch {
        // ignore while server restarts
      }
    };

    loadAuthAndTestProfiles();
    return () => {
      mounted = false;
    };
  }, [targetRole, teams, arbitrators, zoomManagers, adminSeats]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setLoading(true);
    try {
      const { user } = await loginWithCredentials({ identifier, password });
      onAuthenticated(user);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Sign in failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckEligibility = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    setEligibility(null);
    if (!activateEmail.trim()) return;
    setLoading(true);
    try {
      const res = await checkEmailEligibility(activateEmail.trim());
      setEligibility(res);
      if (res.usernameSuggestion) {
        setActivateUsername(res.usernameSuggestion);
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to verify registration email.');
    } finally {
      setLoading(false);
    }
  };

  const handleActivateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);
    if (activatePassword.length < 8) {
      setErrorMsg('Password must be at least 8 characters long.');
      return;
    }
    if (activatePassword !== activateConfirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const { user } = await activateIndividualAccount({
        email: activateEmail.trim(),
        username: activateUsername.trim() || undefined,
        password: activatePassword,
      });
      onAuthenticated(user);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Account activation failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleClaimAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    if (claimPassword.length < 8) {
      setErrorMsg('Primary Admin password must be at least 8 characters long.');
      return;
    }
    if (claimPassword !== claimConfirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }
    setLoading(true);
    try {
      const { user } = await claimPrimaryAdmin({
        email: claimEmail.trim(),
        displayName: claimName.trim() || 'Primary Administrator',
        password: claimPassword,
      });
      onAuthenticated(user);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to claim Primary Admin credentials.');
    } finally {
      setLoading(false);
    }
  };

  // Sample Demo Preview profiles (for instant UI walkthrough without touching real credentials)
  const acceptedTeam =
    teams.find((t) => t.status === 'Active' || t.status === 'Confirmed') || teams[0];
  const primaryMember =
    acceptedTeam?.oralists.find((m) => m.isPrimaryMember) || acceptedTeam?.oralists[0];
  const individualMember =
    acceptedTeam?.oralists.find((m) => !m.isPrimaryMember) || acceptedTeam?.oralists[1] || primaryMember;
  const sampleArb = arbitrators[0];
  const sampleZm = zoomManagers[0];
  const primaryAdminSeat = adminSeats.find((s) => s.id === 'primary') || adminSeats[0];
  const assistantSeat = adminSeats.find((s) => s.id === 'assistant-1') || adminSeats[1];

  const demoProfiles: {
    label: string;
    detail: string;
    icon: React.ComponentType<{ className?: string }>;
    user: AuthSessionUser;
  }[] = [
    {
      label: 'Primary Admin',
      detail: primaryAdminSeat?.name || 'Organising Committee',
      icon: ShieldCheck,
      user: {
        id: 'demo-admin-primary',
        email: primaryAdminSeat?.email || 'admin@apacvispremoot.com',
        username: 'demo.admin',
        displayName: primaryAdminSeat?.name || 'Primary Administrator',
        role: 'admin',
        portalRole: 'admin',
        adminSeatId: 'primary',
        isDemo: true,
      },
    },
    ...(assistantSeat
      ? [
          {
            label: 'Admin Assistant 1',
            detail: assistantSeat.name,
            icon: ShieldCheck,
            user: {
              id: 'demo-admin-a1',
              email: assistantSeat.email,
              username: 'demo.assistant1',
              displayName: assistantSeat.name,
              role: 'admin_assistant' as const,
              portalRole: 'admin' as const,
              adminSeatId: 'assistant-1' as const,
              isDemo: true,
            },
          },
        ]
      : []),
    ...(acceptedTeam
      ? [
          {
            label: 'Team Primary Member',
            detail: `${primaryMember?.name || acceptedTeam.contactPersonName} · ${acceptedTeam.institution}`,
            icon: Users,
            user: {
              id: 'demo-team-primary',
              email: acceptedTeam.contactPersonEmail,
              username: 'demo.primary',
              displayName: primaryMember?.name || acceptedTeam.contactPersonName,
              role: 'team_primary' as const,
              portalRole: 'team' as const,
              linkedTeamId: acceptedTeam.id,
              linkedTeamName: acceptedTeam.institution,
              linkedMemberId: primaryMember?.id,
              isDemo: true,
            },
          },
          {
            label: 'Team Individual Member',
            detail: `${individualMember?.name || 'Team Member'} · ${acceptedTeam.institution}`,
            icon: UserCheck,
            user: {
              id: 'demo-team-member',
              email: individualMember?.email || 'member@university.edu',
              username: 'demo.member',
              displayName: individualMember?.name || 'Team Member',
              role: 'team_member' as const,
              portalRole: 'team' as const,
              linkedTeamId: acceptedTeam.id,
              linkedTeamName: acceptedTeam.institution,
              linkedMemberId: individualMember?.id,
              isDemo: true,
            },
          },
        ]
      : []),
    ...(sampleArb
      ? [
          {
            label: 'Arbitrator',
            detail: sampleArb.name,
            icon: Gavel,
            user: {
              id: 'demo-arb',
              email: sampleArb.email,
              username: 'demo.arbitrator',
              displayName: sampleArb.name,
              role: 'arbitrator' as const,
              portalRole: 'arbitrator' as const,
              linkedArbitratorId: sampleArb.id,
              isDemo: true,
            },
          },
        ]
      : []),
    ...(sampleZm
      ? [
          {
            label: 'Zoom Manager',
            detail: sampleZm.name,
            icon: Video,
            user: {
              id: 'demo-zm',
              email: sampleZm.email,
              username: sampleZm.username,
              displayName: sampleZm.name,
              role: 'zoom_manager' as const,
              portalRole: 'zoom-manager' as const,
              isDemo: true,
            },
          },
        ]
      : []),
  ];

  const headerInfo = targetRole
    ? ROLE_LABELS[targetRole]
    : {
        title: 'Competition Portal Sign In',
        subtitle:
          'Sign in with your individual email/username and password, or activate your account once your registration has been officially accepted.',
      };

  const inputCls =
    'w-full px-3 py-2.5 text-sm border border-neutral-300 bg-white text-neutral-950 focus:outline-none focus:border-neutral-950';
  const labelCls =
    'block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1';

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8 bg-white text-neutral-950">
      {/* Header */}
      <div className="border-b-2 border-neutral-950 pb-5 space-y-2">
        <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.2em] text-neutral-500">
          <Lock className="w-3.5 h-3.5 text-neutral-900" />
          <span>Individual Credential Gateway</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-neutral-950">
          {headerInfo.title}
        </h1>
        <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
          {headerInfo.subtitle}
        </p>
      </div>

      {/* First-Run Primary Admin Banner (shown only when Testing Mode is OFF and ADMIN_PASSCODE unset) */}
      {authStatus &&
        !testingModeActive &&
        !authStatus.adminClaimed &&
        !authStatus.envPasscodeActive &&
        mode !== 'claim-admin' && (
          <div className="p-4 border border-neutral-950 bg-neutral-50 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5 text-xs">
              <div className="font-semibold text-neutral-950">
                First-Run Setup: Primary Administrator Password Not Yet Claimed
              </div>
              <p className="text-neutral-600">
                Establish your Primary Admin email and password once to secure the Organising Committee console.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setMode('claim-admin');
                setErrorMsg(null);
              }}
              className="px-3.5 py-2 bg-neutral-950 text-white text-xs font-mono uppercase tracking-wider hover:bg-neutral-800 shrink-0"
            >
              Set Admin Password
            </button>
          </div>
        )}

      {/* Main Auth Card */}
      <div className="border border-neutral-300 bg-white">
        {/* Tabs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 border-b border-neutral-200 bg-neutral-50">
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setErrorMsg(null);
            }}
            className={`px-4 py-3 text-xs font-mono uppercase tracking-wider inline-flex items-center justify-center gap-2 border-b-2 transition-colors ${
              mode === 'login'
                ? 'border-neutral-950 bg-white text-neutral-950 font-semibold'
                : 'border-transparent text-neutral-500 hover:text-neutral-900'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('activate');
              setErrorMsg(null);
            }}
            className={`px-4 py-3 text-xs font-mono uppercase tracking-wider inline-flex items-center justify-center gap-2 border-b-2 transition-colors ${
              mode === 'activate'
                ? 'border-neutral-950 bg-white text-neutral-950 font-semibold'
                : 'border-transparent text-neutral-500 hover:text-neutral-900'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>Activate Account</span>
          </button>
          {authStatus && !authStatus.adminClaimed && !authStatus.envPasscodeActive && (
            <button
              type="button"
              onClick={() => {
                setMode('claim-admin');
                setErrorMsg(null);
              }}
              className={`col-span-2 sm:col-span-1 px-4 py-3 text-xs font-mono uppercase tracking-wider inline-flex items-center justify-center gap-2 border-b-2 transition-colors ${
                mode === 'claim-admin'
                  ? 'border-neutral-950 bg-white text-neutral-950 font-semibold'
                  : 'border-transparent text-neutral-500 hover:text-neutral-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Admin Setup</span>
            </button>
          )}
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          {errorMsg && (
            <div className="p-3.5 border border-red-300 bg-red-50 text-xs text-red-900 flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 border border-neutral-900 bg-neutral-50 text-xs text-neutral-950 flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* TAB 1: SIGN IN */}
          {mode === 'login' && (
            <div className="space-y-5">
              {/* Auto-Populated Role Test Credentials Selector (Active only in Pre-Production Testing Mode) */}
              {testingModeActive && testingProfiles.length > 0 && (
                <div className="border border-neutral-950 bg-neutral-50 p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-200 pb-2">
                    <div className="inline-flex items-center gap-2 text-[11px] font-mono uppercase tracking-wider text-neutral-950 font-semibold">
                      <KeyRound className="w-3.5 h-3.5" />
                      <span>Testing Mode — Select Role to Auto-Fill Credentials</span>
                    </div>
                    <span className="text-[10px] font-mono text-neutral-500">
                      Real server login · Turn off before live event
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {testingProfiles.map((prof) => {
                      const isSelected = selectedTestProfileKey === prof.key;
                      const RoleIcon =
                        prof.portalRole === 'admin'
                          ? ShieldCheck
                          : prof.portalRole === 'arbitrator'
                          ? Gavel
                          : prof.portalRole === 'zoom-manager'
                          ? Video
                          : prof.role === 'team_primary'
                          ? Users
                          : UserCheck;
                      return (
                        <button
                          key={prof.key}
                          type="button"
                          onClick={() => applyTestingProfile(prof)}
                          className={`p-2.5 border text-left transition-colors space-y-0.5 ${
                            isSelected
                              ? 'border-neutral-950 bg-neutral-950 text-white'
                              : 'border-neutral-300 bg-white text-neutral-900 hover:border-neutral-950'
                          }`}
                        >
                          <div className="flex items-center gap-1.5 text-xs font-semibold">
                            <RoleIcon className="w-3.5 h-3.5 shrink-0" />
                            <span className="truncate">{prof.label}</span>
                          </div>
                          <div
                            className={`text-[10px] truncate ${
                              isSelected ? 'text-neutral-300' : 'text-neutral-500'
                            }`}
                          >
                            {prof.sublabel}
                          </div>
                          <div
                            className={`text-[10px] font-mono truncate ${
                              isSelected ? 'text-neutral-200' : 'text-neutral-600'
                            }`}
                          >
                            {prof.email}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                {testingModeActive && selectedTestProfileKey && (
                  (() => {
                    const activeProf = testingProfiles.find(
                      (p) => p.key === selectedTestProfileKey
                    );
                    if (!activeProf) return null;
                    return (
                      <div className="px-3.5 py-2.5 border border-neutral-900 bg-neutral-100 text-xs text-neutral-900 flex flex-wrap items-center justify-between gap-2">
                        <span>
                          Auto-filled for <strong>{activeProf.label}</strong> ({activeProf.sublabel})
                        </span>
                        <span className="font-mono text-[11px] text-neutral-600">
                          {activeProf.email}
                        </span>
                      </div>
                    );
                  })()
                )}

                <div>
                  <label className={labelCls}>Email Address or Username</label>
                  <input
                    type="text"
                    required
                    autoComplete="username"
                    placeholder="e.g., alex.example@example.com or admin"
                    value={identifier}
                    onChange={(e) => {
                      setIdentifier(e.target.value);
                      setSelectedTestProfileKey('');
                    }}
                    className={inputCls}
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-[11px] font-mono uppercase tracking-wider text-neutral-600">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="inline-flex items-center gap-1 text-[11px] font-mono text-neutral-600 hover:text-neutral-950"
                    >
                      {showPassword ? (
                        <>
                          <EyeOff className="w-3 h-3" />
                          <span>Hide</span>
                        </>
                      ) : (
                        <>
                          <Eye className="w-3 h-3" />
                          <span>Show</span>
                        </>
                      )}
                    </button>
                  </div>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoComplete="current-password"
                    placeholder="Enter your individual password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={inputCls}
                  />
                </div>

                <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMode('activate');
                      setErrorMsg(null);
                    }}
                    className="text-xs text-neutral-600 hover:text-neutral-950 underline underline-offset-4"
                  >
                    First time logging in? Activate your registered email
                  </button>

                  <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-2.5 bg-neutral-950 hover:bg-neutral-800 disabled:opacity-50 text-white text-xs font-mono uppercase tracking-wider inline-flex items-center gap-2"
                  >
                    <span>
                      {loading
                        ? 'Signing In...'
                        : testingModeActive && selectedTestProfileKey
                        ? `Sign In as ${
                            testingProfiles.find((p) => p.key === selectedTestProfileKey)?.label ||
                            'Selected Role'
                          }`
                        : 'Sign In to Portal'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: ACTIVATE INDIVIDUAL ACCOUNT */}
          {mode === 'activate' && (
            <div className="space-y-5">
              <div className="p-3.5 border border-neutral-200 bg-neutral-50 text-xs text-neutral-700 leading-relaxed">
                <strong>How Account Activation Works:</strong> Enter the exact email address submitted during University Registration, Arbitrator Registration, or assigned by the Organising Committee. Individual University Team Members may activate credentials immediately after their university&apos;s payment proof is verified and officially accepted (unless access is set to Primary Member Only).
              </div>

              <form onSubmit={handleCheckEligibility} className="flex flex-col sm:flex-row gap-2.5">
                <div className="flex-1">
                  <label className={labelCls}>Registered Email Address</label>
                  <input
                    type="email"
                    required
                    placeholder="member@university.edu"
                    value={activateEmail}
                    onChange={(e) => {
                      setActivateEmail(e.target.value);
                      setEligibility(null);
                    }}
                    className={inputCls}
                  />
                </div>
                <div className="sm:self-end">
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full sm:w-auto px-5 py-2.5 border border-neutral-950 bg-white hover:bg-neutral-950 hover:text-white text-neutral-950 text-xs font-mono uppercase tracking-wider transition-colors"
                  >
                    {loading ? 'Checking...' : 'Verify Eligibility'}
                  </button>
                </div>
              </form>

              {eligibility && (
                <div
                  className={`p-4 border space-y-3 ${
                    eligibility.eligible
                      ? 'border-neutral-950 bg-neutral-50'
                      : 'border-red-300 bg-red-50'
                  }`}
                >
                  <div className="flex items-start gap-2.5 text-xs">
                    {eligibility.eligible ? (
                      <CheckCircle2 className="w-4 h-4 text-neutral-950 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-red-800 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-1">
                      <div className="font-semibold text-neutral-950">
                        {eligibility.displayName ? `${eligibility.displayName}` : 'Eligibility Check'}
                        {eligibility.linkedTeamName ? ` · ${eligibility.linkedTeamName}` : ''}
                      </div>
                      <p className={eligibility.eligible ? 'text-neutral-700' : 'text-red-900'}>
                        {eligibility.message}
                      </p>
                    </div>
                  </div>

                  {eligibility.eligible && eligibility.hasPassword && (
                    <div className="pt-2 border-t border-neutral-200 flex items-center justify-between gap-2 text-xs">
                      <span className="text-neutral-700">
                        Your credentials are already active. Please sign in with your password.
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          setIdentifier(activateEmail.trim());
                          setMode('login');
                        }}
                        className="px-3 py-1.5 bg-neutral-950 text-white text-xs font-mono uppercase"
                      >
                        Go to Sign In
                      </button>
                    </div>
                  )}

                  {eligibility.eligible && !eligibility.hasPassword && (
                    <form
                      onSubmit={handleActivateSubmit}
                      className="pt-3 border-t border-neutral-300 space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div className="sm:col-span-2">
                          <label className={labelCls}>Choose Username (Optional)</label>
                          <input
                            type="text"
                            value={activateUsername}
                            onChange={(e) => setActivateUsername(e.target.value)}
                            placeholder="e.g., eleanor.lim"
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Create Password (min. 8 chars) *</label>
                          <input
                            type="password"
                            required
                            minLength={8}
                            value={activatePassword}
                            onChange={(e) => setActivatePassword(e.target.value)}
                            className={inputCls}
                          />
                        </div>
                        <div>
                          <label className={labelCls}>Confirm Password *</label>
                          <input
                            type="password"
                            required
                            minLength={8}
                            value={activateConfirmPassword}
                            onChange={(e) => setActivateConfirmPassword(e.target.value)}
                            className={inputCls}
                          />
                        </div>
                      </div>
                      <div className="flex justify-end">
                        <button
                          type="submit"
                          disabled={loading}
                          className="px-5 py-2.5 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-mono uppercase tracking-wider inline-flex items-center gap-2"
                        >
                          <span>{loading ? 'Activating...' : 'Create Credentials & Enter Portal'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {onNavigate && (
                <div className="text-xs text-neutral-500 pt-1">
                  Haven&apos;t registered your university or arbitrator profile yet?{' '}
                  <button
                    type="button"
                    onClick={() => onNavigate('register')}
                    className="text-neutral-950 font-semibold underline underline-offset-4"
                  >
                    Submit Registration
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 3: FIRST-RUN PRIMARY ADMIN CLAIM */}
          {mode === 'claim-admin' && (
            <form onSubmit={handleClaimAdminSubmit} className="space-y-4">
              <div className="p-3.5 border border-neutral-900 bg-neutral-50 text-xs text-neutral-800">
                <strong>One-Time Primary Administrator Setup:</strong> Choose your Primary Admin email and password below. Once claimed, this setup screen locks automatically and all credential management routes require your authenticated session.
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Primary Admin Display Name</label>
                  <input
                    type="text"
                    required
                    value={claimName}
                    onChange={(e) => setClaimName(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Primary Admin Email *</label>
                  <input
                    type="email"
                    required
                    value={claimEmail}
                    onChange={(e) => setClaimEmail(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Create Admin Password (min. 8 chars) *</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={claimPassword}
                    onChange={(e) => setClaimPassword(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Confirm Admin Password *</label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={claimConfirmPassword}
                    onChange={(e) => setClaimConfirmPassword(e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2.5 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-mono uppercase tracking-wider inline-flex items-center gap-2"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{loading ? 'Securing Console...' : 'Claim Primary Admin & Sign In'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* Optional Demo Preview Switch (for testing/reviewing portals immediately) */}
      <div className="border border-neutral-200 bg-neutral-50 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-neutral-800 font-semibold">
            <Eye className="w-3.5 h-3.5" />
            <span>Demo Preview Switch</span>
          </div>
          <span className="text-[11px] text-neutral-500">
            Preview any portal role immediately without modifying real user credentials
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {demoProfiles.map((dp) => {
            const Icon = dp.icon;
            return (
              <button
                key={dp.user.id}
                type="button"
                onClick={() => onDemoLogin(dp.user)}
                className="p-3 border border-neutral-300 bg-white hover:border-neutral-950 text-left transition-colors space-y-1"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-neutral-950">
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{dp.label}</span>
                </div>
                <div className="text-[11px] text-neutral-500 truncate">{dp.detail}</div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
