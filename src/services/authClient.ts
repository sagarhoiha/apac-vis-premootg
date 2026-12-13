import {
  Team,
  Arbitrator,
  AdminAssistantProfile,
  ZoomManagerProfile,
  TeamMemberAccessPolicy,
  AuthSessionUser,
} from '../types';

// Bearer token held strictly in JS memory (never localStorage / sessionStorage)
let inMemoryAuthToken: string | null = null;

export function getAuthToken(): string | null {
  return inMemoryAuthToken;
}

export function setAuthToken(token: string | null): void {
  inMemoryAuthToken = token;
}

function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (inMemoryAuthToken) {
    headers['Authorization'] = `Bearer ${inMemoryAuthToken}`;
  }
  return headers;
}

export interface AuthEngineStatus {
  adminClaimed: boolean;
  envPasscodeActive: boolean;
  testingModeActive?: boolean;
  primaryAdminEmail: string;
  globalTeamMemberAccess: TeamMemberAccessPolicy;
  activatedAccountsCount: number;
}

export interface TestingCredentialProfile {
  key: string;
  label: string;
  sublabel: string;
  role: AuthSessionUser['role'];
  portalRole: AuthSessionUser['portalRole'];
  email: string;
  username: string;
  password: string;
}

export interface EligibilityCheckResponse {
  eligible: boolean;
  code:
    | 'eligible'
    | 'primary_admin_env'
    | 'primary_admin_unclaimed'
    | 'pending_review'
    | 'locked_unpaid'
    | 'restricted_primary_only'
    | 'arbitrator_pending'
    | 'zoom_inactive'
    | 'not_found';
  message: string;
  role?: AuthSessionUser['role'];
  portalRole?: AuthSessionUser['portalRole'];
  displayName?: string;
  email?: string;
  usernameSuggestion?: string;
  linkedTeamId?: string;
  linkedTeamName?: string;
  linkedMemberId?: string;
  linkedArbitratorId?: string;
  hasPassword?: boolean;
  accountStatus?: 'active' | 'suspended';
}

export interface AdminAccountDirectoryRow {
  email: string;
  username?: string;
  displayName: string;
  role: AuthSessionUser['role'];
  affiliation: string;
  eligibilityCode: string;
  activated: boolean;
  status: 'active' | 'suspended' | 'awaiting_activation' | 'locked';
  lastLoginAt?: string;
}

export async function fetchAuthStatus(): Promise<AuthEngineStatus> {
  const res = await fetch('/api/auth/status');
  if (!res.ok) throw new Error('Unable to reach authentication service.');
  return res.json();
}

export async function fetchTestingProfiles(): Promise<{
  testingModeActive: boolean;
  profiles: TestingCredentialProfile[];
}> {
  const res = await fetch('/api/auth/test-profiles');
  if (!res.ok) return { testingModeActive: false, profiles: [] };
  return res.json();
}

export async function syncAuthDirectory(payload: {
  teams: Team[];
  arbitrators: Arbitrator[];
  zoomManagers: ZoomManagerProfile[];
  adminSeats: AdminAssistantProfile[];
  globalTeamMemberAccess?: TeamMemberAccessPolicy;
}): Promise<void> {
  try {
    await fetch('/api/auth/sync-directory', {
      method: 'POST',
      headers: authHeaders(),
      body: JSON.stringify(payload),
    });
  } catch {
    // non-fatal during startup or hot reload
  }
}

export async function claimPrimaryAdmin(payload: {
  email: string;
  username?: string;
  displayName?: string;
  password: string;
}): Promise<{ token: string; user: AuthSessionUser }> {
  const res = await fetch('/api/auth/claim-admin', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Failed to claim Primary Admin credentials.');
  setAuthToken(data.token);
  return data;
}

export async function checkEmailEligibility(
  identifier: string
): Promise<EligibilityCheckResponse> {
  const res = await fetch('/api/auth/check-eligibility', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Eligibility check failed.');
  return data;
}

export async function activateIndividualAccount(payload: {
  email: string;
  username?: string;
  password: string;
}): Promise<{ token: string; user: AuthSessionUser }> {
  const res = await fetch('/api/auth/activate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Account activation failed.');
  setAuthToken(data.token);
  return data;
}

export async function loginWithCredentials(payload: {
  identifier: string;
  password: string;
}): Promise<{ token: string; user: AuthSessionUser }> {
  const res = await fetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Invalid credentials.');
  setAuthToken(data.token);
  return data;
}

export async function logoutSession(): Promise<void> {
  try {
    if (inMemoryAuthToken) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: authHeaders(),
      });
    }
  } finally {
    setAuthToken(null);
  }
}

export async function fetchAdminAccountsDirectory(): Promise<AdminAccountDirectoryRow[]> {
  const res = await fetch('/api/auth/accounts', {
    headers: authHeaders(),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Sign in as Administrator to load live credentials.');
  return data.accounts || [];
}

export async function adminSetUserPassword(payload: {
  email: string;
  username?: string;
  password: string;
}): Promise<void> {
  const res = await fetch('/api/auth/admin-set-password', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify(payload),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Unable to set user credentials.');
}

export async function adminToggleUserStatus(email: string): Promise<{ status: string }> {
  const res = await fetch('/api/auth/admin-toggle-status', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ email }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Unable to update account status.');
  return data;
}

export async function adminResetUserActivation(email: string): Promise<void> {
  const res = await fetch('/api/auth/admin-reset-activation', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ email }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Unable to reset user activation.');
}

export async function adminSetTestingMode(
  enabled: boolean
): Promise<{ testingModeActive: boolean }> {
  const res = await fetch('/api/auth/admin-testing-mode', {
    method: 'POST',
    headers: authHeaders(),
    body: JSON.stringify({ enabled }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Unable to update Testing Mode setting.');
  return data;
}
