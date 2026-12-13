import React, { useState, useEffect, useCallback } from 'react';
import {
  Team,
  Arbitrator,
  CompetitionAccessSettings,
  ZoomManagerProfile,
  TournamentPhase,
  AuthSessionUser,
  AdminAssistantProfile,
} from '../../types';
import {
  fetchAuthStatus,
  fetchAdminAccountsDirectory,
  adminSetUserPassword,
  adminToggleUserStatus,
  adminResetUserActivation,
  adminSetTestingMode,
  AdminAccountDirectoryRow,
} from '../../services/authClient';
import {
  ShieldCheck,
  Users,
  KeyRound,
  Lock,
  Unlock,
  RefreshCw,
  Plus,
  Search,
  Award,
  CheckCircle2,
  AlertCircle,
  Video,
  UserX,
  RotateCcw,
} from 'lucide-react';

interface AdminAccessAndCredentialsPanelProps {
  teams: Team[];
  setTeams: React.Dispatch<React.SetStateAction<Team[]>>;
  arbitrators: Arbitrator[];
  adminSeats: AdminAssistantProfile[];
  zoomManagers: ZoomManagerProfile[];
  setZoomManagers: React.Dispatch<React.SetStateAction<ZoomManagerProfile[]>>;
  accessSettings: CompetitionAccessSettings;
  setAccessSettings: React.Dispatch<React.SetStateAction<CompetitionAccessSettings>>;
  currentPhase: TournamentPhase;
  currentUser?: AuthSessionUser | null;
  onRequestRealAdminLogin?: () => void;
  onNotify?: (msg: string) => void;
}

export const AdminAccessAndCredentialsPanel: React.FC<
  AdminAccessAndCredentialsPanelProps
> = ({
  teams,
  setTeams,
  zoomManagers,
  setZoomManagers,
  accessSettings,
  setAccessSettings,
  currentPhase,
  currentUser,
  onRequestRealAdminLogin,
  onNotify,
}) => {
  const [accounts, setAccounts] = useState<AdminAccountDirectoryRow[]>([]);
  const [loadingAccounts, setLoadingAccounts] = useState(false);
  const [accountsError, setAccountsError] = useState<string | null>(null);
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Set password inline modal
  const [editingEmail, setEditingEmail] = useState<string | null>(null);
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [newUsernameInput, setNewUsernameInput] = useState('');
  const [actionBusy, setActionBusy] = useState(false);

  // Add Zoom Manager form
  const [zmName, setZmName] = useState('');
  const [zmEmail, setZmEmail] = useState('');
  const [zmUsername, setZmUsername] = useState('');
  const [zmRooms, setZmRooms] = useState('');
  const [testingModeActive, setTestingModeActive] = useState<boolean | null>(null);
  const [envPasscodeActive, setEnvPasscodeActive] = useState(false);
  const [togglingTestMode, setTogglingTestMode] = useState(false);

  const isRealAdminSession = Boolean(
    currentUser && !currentUser.isDemo && (currentUser.role === 'admin' || currentUser.role === 'admin_assistant')
  );

  const loadAccounts = useCallback(async () => {
    try {
      const st = await fetchAuthStatus();
      setTestingModeActive(Boolean(st.testingModeActive));
      setEnvPasscodeActive(Boolean(st.envPasscodeActive));
    } catch {
      // non-fatal
    }
    if (!isRealAdminSession) {
      setAccounts([]);
      setAccountsError(null);
      return;
    }
    setLoadingAccounts(true);
    setAccountsError(null);
    try {
      const rows = await fetchAdminAccountsDirectory();
      setAccounts(rows);
    } catch (err: any) {
      setAccountsError(err?.message || 'Unable to fetch credential directory.');
    } finally {
      setLoadingAccounts(false);
    }
  }, [isRealAdminSession]);

  const handleToggleTestingMode = async (nextEnabled: boolean) => {
    setTogglingTestMode(true);
    try {
      const res = await adminSetTestingMode(nextEnabled);
      setTestingModeActive(res.testingModeActive);
      onNotify?.(
        res.testingModeActive
          ? 'Testing Mode enabled: role credentials auto-populate on the Sign In screen.'
          : 'Testing Mode disabled: auto-filled test accounts cleared for live credential creation.'
      );
      await loadAccounts();
    } catch (err: any) {
      setAccountsError(err?.message || 'Unable to update Testing Mode.');
    } finally {
      setTogglingTestMode(false);
    }
  };

  useEffect(() => {
    loadAccounts();
  }, [loadAccounts, teams, zoomManagers, accessSettings]);

  const handleSetPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEmail || newPasswordInput.length < 8) return;
    setActionBusy(true);
    try {
      await adminSetUserPassword({
        email: editingEmail,
        username: newUsernameInput.trim() || undefined,
        password: newPasswordInput,
      });
      onNotify?.(`Updated login credentials for ${editingEmail}.`);
      setEditingEmail(null);
      setNewPasswordInput('');
      setNewUsernameInput('');
      await loadAccounts();
    } catch (err: any) {
      setAccountsError(err?.message || 'Failed to set password.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleToggleStatus = async (email: string) => {
    setActionBusy(true);
    try {
      const res = await adminToggleUserStatus(email);
      onNotify?.(`Account ${email} is now ${res.status}.`);
      await loadAccounts();
    } catch (err: any) {
      setAccountsError(err?.message || 'Unable to update status.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleResetActivation = async (email: string) => {
    setActionBusy(true);
    try {
      await adminResetUserActivation(email);
      onNotify?.(`Cleared password for ${email}; user may self-activate fresh credentials.`);
      await loadAccounts();
    } catch (err: any) {
      setAccountsError(err?.message || 'Unable to reset activation.');
    } finally {
      setActionBusy(false);
    }
  };

  const handleAddZoomManager = (e: React.FormEvent) => {
    e.preventDefault();
    if (!zmName.trim() || !zmEmail.trim()) return;
    const item: ZoomManagerProfile = {
      id: `zm-${Date.now()}`,
      name: zmName.trim(),
      email: zmEmail.trim().toLowerCase(),
      username:
        zmUsername.trim().toLowerCase() ||
        zmEmail.trim().split('@')[0].toLowerCase().replace(/[^a-z0-9._-]/g, ''),
      assignedRooms: zmRooms.trim() || 'All Online Hearing Rooms',
      status: 'Active',
    };
    setZoomManagers((prev) => [...prev, item]);
    setZmName('');
    setZmEmail('');
    setZmUsername('');
    setZmRooms('');
    onNotify?.(`Added Zoom Manager ${item.name} (${item.email}). They can now activate credentials.`);
  };

  const filteredAccounts = accounts.filter((a) => {
    const matchesRole = roleFilter === 'all' || a.role === roleFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      a.displayName.toLowerCase().includes(q) ||
      a.email.toLowerCase().includes(q) ||
      (a.username || '').toLowerCase().includes(q) ||
      a.affiliation.toLowerCase().includes(q);
    return matchesRole && matchesSearch;
  });

  const teamsOverriddenPrimary = teams.filter((t) => t.memberAccessOverride === 'primary_only').length;
  const teamsOverriddenAll = teams.filter((t) => t.memberAccessOverride === 'all_members').length;

  const certificatesUnlocked =
    currentPhase === 'Awards & Close-out' || accessSettings.certificateRequestsManualOverride;

  return (
    <div className="space-y-6">
      {/* Testing Mode Status Banner (Pre-Production Tester Auto-Fill Control) */}
      {testingModeActive !== null && (
        <div className="border border-neutral-950 bg-neutral-50 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1 text-xs">
            <div className="flex items-center gap-2 font-mono uppercase tracking-wider text-neutral-950 font-semibold">
              <KeyRound className="w-3.5 h-3.5" />
              <span>
                Tester Credential Auto-Populate:{' '}
                {testingModeActive ? 'ACTIVE (Testing Mode)' : 'OFF (Live Credential Mode)'}
              </span>
            </div>
            <p className="text-neutral-600 leading-relaxed">
              {testingModeActive
                ? 'Testers can select any role on the Sign In screen to auto-populate a temporary server-generated username and password. Turn this off (or set ADMIN_PASSCODE in Settings -> Secrets) before launching the live competition.'
                : envPasscodeActive
                ? 'Testing Mode is permanently disabled because ADMIN_PASSCODE is configured in server environment secrets.'
                : 'Testing Mode is disabled. All participants must activate or receive individual credentials to sign in.'}
            </p>
          </div>
          {!envPasscodeActive && isRealAdminSession && (
            <button
              type="button"
              disabled={togglingTestMode}
              onClick={() => handleToggleTestingMode(!testingModeActive)}
              className={`px-3.5 py-2 text-xs font-mono uppercase tracking-wider shrink-0 border transition-colors ${
                testingModeActive
                  ? 'bg-neutral-950 text-white border-neutral-950 hover:bg-neutral-800'
                  : 'bg-white text-neutral-950 border-neutral-950 hover:bg-neutral-950 hover:text-white'
              }`}
            >
              {togglingTestMode
                ? 'Updating...'
                : testingModeActive
                ? 'Disable Testing Mode'
                : 'Enable Testing Mode'}
            </button>
          )}
        </div>
      )}

      {/* Section 1: Global Team Portal Access Policy & Certificate Unlock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-neutral-200 bg-white p-6 space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-neutral-200 pb-3">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-500">
                Global Competition Default
              </p>
              <h3 className="text-lg font-serif font-semibold text-neutral-950 mt-0.5 flex items-center gap-2">
                <Users className="w-4 h-4" />
                University Team Member Access Policy
              </h3>
            </div>
            <span className="px-2 py-0.5 border border-neutral-900 text-[10px] font-mono uppercase text-neutral-950">
              {accessSettings.globalTeamMemberAccess === 'all_members'
                ? 'All Accepted Members'
                : 'Primary Member Only'}
            </span>
          </div>

          <p className="text-xs text-neutral-600 leading-relaxed">
            Control whether all registered members of an officially accepted (payment-verified) university team may activate individual credentials, or restrict portal access strictly to each team&apos;s designated Primary Member. Per-university overrides can also be set on individual teams below or in the Universities tab.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => {
                setAccessSettings((prev) => ({
                  ...prev,
                  globalTeamMemberAccess: 'all_members',
                }));
                onNotify?.('Global policy updated: All officially accepted team members may access the portal.');
              }}
              className={`p-3.5 border text-left transition-colors space-y-1 ${
                accessSettings.globalTeamMemberAccess === 'all_members'
                  ? 'border-neutral-950 bg-neutral-950 text-white'
                  : 'border-neutral-300 bg-white text-neutral-900 hover:border-neutral-950'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-semibold">
                <Unlock className="w-3.5 h-3.5" />
                <span>All Accepted Team Members</span>
              </div>
              <p
                className={`text-[11px] ${
                  accessSettings.globalTeamMemberAccess === 'all_members'
                    ? 'text-neutral-300'
                    : 'text-neutral-500'
                }`}
              >
                Every registered member email activates &amp; signs in after payment verification.
              </p>
            </button>

            <button
              type="button"
              onClick={() => {
                setAccessSettings((prev) => ({
                  ...prev,
                  globalTeamMemberAccess: 'primary_only',
                }));
                onNotify?.('Global policy updated: Team portal access restricted to Primary Member only.');
              }}
              className={`p-3.5 border text-left transition-colors space-y-1 ${
                accessSettings.globalTeamMemberAccess === 'primary_only'
                  ? 'border-neutral-950 bg-neutral-950 text-white'
                  : 'border-neutral-300 bg-white text-neutral-900 hover:border-neutral-950'
              }`}
            >
              <div className="flex items-center gap-2 text-xs font-semibold">
                <Lock className="w-3.5 h-3.5" />
                <span>Primary Member Only</span>
              </div>
              <p
                className={`text-[11px] ${
                  accessSettings.globalTeamMemberAccess === 'primary_only'
                    ? 'text-neutral-300'
                    : 'text-neutral-500'
                }`}
              >
                Restricts login strictly to the designated Primary Member on each university team.
              </p>
            </button>
          </div>

          <div className="pt-2 border-t border-neutral-100 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-neutral-600">
            <span>
              Overrides active: {teamsOverriddenAll} Allow-All · {teamsOverriddenPrimary} Primary-Only
            </span>
            {(teamsOverriddenAll > 0 || teamsOverriddenPrimary > 0) && (
              <button
                type="button"
                onClick={() => {
                  setTeams((prev) => prev.map((t) => ({ ...t, memberAccessOverride: 'inherit' })));
                  onNotify?.('Reset all university teams to follow the Global Team Access Policy.');
                }}
                className="underline text-neutral-900 hover:text-black"
              >
                Reset all teams to Global
              </button>
            )}
          </div>
        </div>

        {/* Post-Competition Certificates Unlock Control */}
        <div className="border border-neutral-200 bg-white p-6 space-y-4">
          <div className="flex items-start justify-between gap-3 border-b border-neutral-200 pb-3">
            <div>
              <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-500">
                Post-Competition Certification Gate
              </p>
              <h3 className="text-lg font-serif font-semibold text-neutral-950 mt-0.5 flex items-center gap-2">
                <Award className="w-4 h-4" />
                Certificates of Participation Unlock
              </h3>
            </div>
            <span
              className={`px-2 py-0.5 border text-[10px] font-mono uppercase ${
                certificatesUnlocked
                  ? 'border-neutral-950 bg-neutral-950 text-white'
                  : 'border-neutral-300 bg-neutral-50 text-neutral-600'
              }`}
            >
              {certificatesUnlocked ? 'Requests Open' : 'Locked Until Awards'}
            </span>
          </div>

          <p className="text-xs text-neutral-600 leading-relaxed">
            Individual Certificates of Participation automatically unlock for University Teams when the competition enters the <strong>Awards &amp; Close-out</strong> phase (Current phase: <strong className="text-neutral-950">{currentPhase}</strong>). You may also open requests immediately using the manual Admin override below.
          </p>

          <label className="flex items-start justify-between gap-3 p-3.5 border border-neutral-300 bg-neutral-50 cursor-pointer">
            <div className="space-y-0.5 text-xs">
              <div className="font-semibold text-neutral-950">
                Manual Override: Unlock Certificate Requests Now
              </div>
              <div className="text-[11px] text-neutral-600">
                Allows accepted teams to submit individual Certificate of Participation requests regardless of current phase.
              </div>
            </div>
            <input
              type="checkbox"
              checked={accessSettings.certificateRequestsManualOverride}
              onChange={(e) => {
                setAccessSettings((prev) => ({
                  ...prev,
                  certificateRequestsManualOverride: e.target.checked,
                }));
                onNotify?.(
                  e.target.checked
                    ? 'Certificate of Participation requests unlocked for all accepted teams.'
                    : 'Certificate requests returned to automatic Awards & Close-out phase gating.'
                );
              }}
              className="mt-1 accent-neutral-950 w-4 h-4"
            />
          </label>
        </div>
      </div>

      {/* Section 2: Zoom Session Managers Directory */}
      <div className="border border-neutral-200 bg-white p-6 space-y-4">
        <div className="border-b border-neutral-200 pb-3">
          <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-500">
            Session Operations Credentials
          </p>
          <h3 className="text-lg font-serif font-semibold text-neutral-950 mt-0.5 flex items-center gap-2">
            <Video className="w-4 h-4" />
            Authorized Zoom Session Managers ({zoomManagers.length})
          </h3>
        </div>

        <form onSubmit={handleAddZoomManager} className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
          <input
            type="text"
            required
            placeholder="Full Name"
            value={zmName}
            onChange={(e) => setZmName(e.target.value)}
            className="px-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-950"
          />
          <input
            type="email"
            required
            placeholder="Email Address"
            value={zmEmail}
            onChange={(e) => setZmEmail(e.target.value)}
            className="px-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-950"
          />
          <input
            type="text"
            placeholder="Username (optional)"
            value={zmUsername}
            onChange={(e) => setZmUsername(e.target.value)}
            className="px-3 py-2 text-xs font-mono border border-neutral-300 bg-white text-neutral-950"
          />
          <input
            type="text"
            placeholder="Assigned Zoom Rooms"
            value={zmRooms}
            onChange={(e) => setZmRooms(e.target.value)}
            className="px-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-950"
          />
          <button
            type="submit"
            className="px-3 py-2 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-mono uppercase tracking-wider inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Manager</span>
          </button>
        </form>

        <div className="divide-y divide-neutral-200 border border-neutral-200">
          {zoomManagers.map((zm) => (
            <div
              key={zm.id}
              className="p-3 flex flex-wrap items-center justify-between gap-3 text-xs"
            >
              <div>
                <div className="font-semibold text-neutral-950">
                  {zm.name}{' '}
                  <span className="font-mono text-[11px] font-normal text-neutral-500">
                    (@{zm.username})
                  </span>
                </div>
                <div className="text-[11px] font-mono text-neutral-600">
                  {zm.email} · {zm.assignedRooms || 'General Rooms'}
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  setZoomManagers((prev) =>
                    prev.map((item) =>
                      item.id === zm.id
                        ? { ...item, status: item.status === 'Active' ? 'Inactive' : 'Active' }
                        : item
                    )
                  )
                }
                className={`px-2.5 py-1 border text-[11px] font-mono uppercase ${
                  zm.status === 'Active'
                    ? 'border-neutral-950 bg-neutral-950 text-white'
                    : 'border-neutral-300 bg-neutral-50 text-neutral-600'
                }`}
              >
                {zm.status}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Section 3: Server-Verified Individual Credentials Directory (All Roles) */}
      <div className="border border-neutral-200 bg-white p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-neutral-200 pb-4">
          <div>
            <p className="text-[10px] font-mono uppercase tracking-[0.2em] text-neutral-500">
              Unified Identity &amp; Password Management
            </p>
            <h3 className="text-lg font-serif font-semibold text-neutral-950 mt-0.5 flex items-center gap-2">
              <KeyRound className="w-4 h-4" />
              Individual User Credentials Directory
            </h3>
            <p className="text-xs text-neutral-600 mt-0.5">
              Inspect activation status, assign or reset individual passwords, or suspend accounts across Admins, Zoom Managers, Arbitrators, and University Team Members.
            </p>
          </div>
          {isRealAdminSession && (
            <button
              type="button"
              onClick={loadAccounts}
              disabled={loadingAccounts}
              className="px-3 py-2 border border-neutral-300 hover:border-neutral-950 text-xs font-mono uppercase inline-flex items-center gap-1.5 self-start"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loadingAccounts ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
          )}
        </div>

        {!isRealAdminSession ? (
          <div className="p-6 border border-neutral-300 bg-neutral-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 text-xs">
              <div className="font-semibold text-neutral-950 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                <span>Authenticated Administrator Session Required for Live Credential Controls</span>
              </div>
              <p className="text-neutral-600 max-w-xl">
                You are currently viewing the Admin Console in <strong>Demo Preview</strong> mode. Sign in with (or claim) your real Primary Admin password to inspect server account statuses, provision passwords, or reset individual member credentials.
              </p>
            </div>
            {onRequestRealAdminLogin && (
              <button
                type="button"
                onClick={onRequestRealAdminLogin}
                className="px-4 py-2.5 bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-mono uppercase tracking-wider shrink-0"
              >
                Sign In as Real Admin
              </button>
            )}
          </div>
        ) : (
          <>
            {accountsError && (
              <div className="p-3 border border-red-300 bg-red-50 text-xs text-red-900 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{accountsError}</span>
              </div>
            )}

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 absolute left-3 top-2.5 text-neutral-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by name, email, username, or university..."
                  className="w-full pl-9 pr-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-950"
                />
              </div>
              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="px-3 py-2 text-xs border border-neutral-300 bg-white text-neutral-950"
              >
                <option value="all">All Roles ({accounts.length})</option>
                <option value="admin">Primary Admin</option>
                <option value="admin_assistant">Admin Assistants</option>
                <option value="zoom_manager">Zoom Managers</option>
                <option value="arbitrator">Arbitrators</option>
                <option value="team_primary">Team Primary Members</option>
                <option value="team_member">Team Individual Members</option>
              </select>
            </div>

            {editingEmail && (
              <form
                onSubmit={handleSetPasswordSubmit}
                className="p-4 border border-neutral-950 bg-neutral-50 space-y-3"
              >
                <div className="text-xs font-semibold text-neutral-950">
                  Assign / Reset Credentials for <span className="font-mono">{editingEmail}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <input
                    type="text"
                    placeholder="Username (optional)"
                    value={newUsernameInput}
                    onChange={(e) => setNewUsernameInput(e.target.value)}
                    className="px-3 py-2 text-xs font-mono border border-neutral-300 bg-white"
                  />
                  <input
                    type="password"
                    required
                    minLength={8}
                    placeholder="New Password (min. 8 chars)"
                    value={newPasswordInput}
                    onChange={(e) => setNewPasswordInput(e.target.value)}
                    className="px-3 py-2 text-xs border border-neutral-300 bg-white"
                  />
                  <div className="flex items-center gap-2">
                    <button
                      type="submit"
                      disabled={actionBusy}
                      className="flex-1 px-3 py-2 bg-neutral-950 text-white text-xs font-mono uppercase"
                    >
                      Save Password
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingEmail(null);
                        setNewPasswordInput('');
                      }}
                      className="px-3 py-2 border border-neutral-300 bg-white text-xs"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="border border-neutral-200 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-neutral-50 border-b border-neutral-200 font-mono text-[11px] uppercase tracking-wider text-neutral-600">
                  <tr>
                    <th className="py-2.5 px-3">User &amp; Email</th>
                    <th className="py-2.5 px-3">Role &amp; Affiliation</th>
                    <th className="py-2.5 px-3">Credential Status</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  {filteredAccounts.map((acct) => (
                    <tr key={acct.email} className="hover:bg-neutral-50/70">
                      <td className="py-2.5 px-3">
                        <div className="font-semibold text-neutral-950">{acct.displayName}</div>
                        <div className="text-[11px] font-mono text-neutral-500">
                          {acct.email}
                          {acct.username ? ` · @${acct.username}` : ''}
                        </div>
                      </td>
                      <td className="py-2.5 px-3">
                        <div className="font-mono text-[10px] uppercase text-neutral-700">
                          {acct.role.replace('_', ' ')}
                        </div>
                        <div className="text-[11px] text-neutral-600">{acct.affiliation}</div>
                      </td>
                      <td className="py-2.5 px-3">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 border text-[10px] font-mono uppercase ${
                            acct.status === 'active'
                              ? 'border-neutral-950 bg-neutral-950 text-white'
                              : acct.status === 'suspended'
                              ? 'border-red-400 bg-red-50 text-red-900'
                              : acct.status === 'locked'
                              ? 'border-neutral-300 bg-neutral-100 text-neutral-500'
                              : 'border-neutral-400 bg-white text-neutral-800'
                          }`}
                        >
                          {acct.status === 'active' && <CheckCircle2 className="w-3 h-3" />}
                          {acct.status === 'locked' && <Lock className="w-3 h-3" />}
                          <span>
                            {acct.status === 'active'
                              ? 'Active'
                              : acct.status === 'suspended'
                              ? 'Suspended'
                              : acct.status === 'locked'
                              ? acct.eligibilityCode === 'restricted_primary_only'
                                ? 'Restricted (Primary Only)'
                                : 'Locked (Unpaid / Pending)'
                              : 'Eligible — Awaiting Activation'}
                          </span>
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        {acct.role !== 'admin' && (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setEditingEmail(acct.email);
                                setNewUsernameInput(acct.username || '');
                                setNewPasswordInput('');
                              }}
                              className="px-2 py-1 border border-neutral-300 hover:border-neutral-950 text-[11px] font-mono"
                            >
                              Set Password
                            </button>
                            {acct.activated && (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleResetActivation(acct.email)}
                                  title="Clear password so user can self-activate"
                                  className="p-1 border border-neutral-300 hover:border-neutral-950 text-neutral-700"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleStatus(acct.email)}
                                  title={acct.status === 'suspended' ? 'Reactivate' : 'Suspend'}
                                  className="p-1 border border-neutral-300 hover:border-neutral-950 text-neutral-700"
                                >
                                  <UserX className="w-3.5 h-3.5" />
                                </button>
                              </>
                            )}
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                  {filteredAccounts.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-6 text-center text-neutral-500">
                        No accounts match the current filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
