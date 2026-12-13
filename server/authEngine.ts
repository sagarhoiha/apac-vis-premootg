import express, { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';

export type AccountRole =
  | 'admin'
  | 'admin_assistant'
  | 'team_primary'
  | 'team_member'
  | 'arbitrator'
  | 'zoom_manager';

export type PortalRole = 'admin' | 'arbitrator' | 'team' | 'zoom-manager';

export type TeamMemberAccessPolicy = 'all_members' | 'primary_only';
export type TeamAccessOverride = 'inherit' | 'all_members' | 'primary_only';

export interface AuthSessionUser {
  id: string;
  email: string;
  username: string;
  displayName: string;
  role: AccountRole;
  portalRole: PortalRole;
  adminSeatId?: 'primary' | 'assistant-1' | 'assistant-2';
  linkedTeamId?: string;
  linkedTeamName?: string;
  linkedMemberId?: string;
  linkedArbitratorId?: string;
  isDemo?: boolean;
}

interface StoredCredentialRecord {
  id: string;
  email: string; // lowercased unique key
  username: string; // lowercased unique username
  displayName: string;
  role: AccountRole;
  adminSeatId?: 'primary' | 'assistant-1' | 'assistant-2';
  linkedTeamId?: string;
  linkedMemberId?: string;
  linkedArbitratorId?: string;
  passwordHash: string; // format: scrypt$<saltHex>$<derivedKeyHex>
  status: 'active' | 'suspended';
  createdAt: string;
  lastLoginAt?: string;
}

interface DirectoryTeamMember {
  id: string;
  name: string;
  email?: string;
  assignedSide?: string;
  isPrimaryMember?: boolean;
}

interface DirectoryTeam {
  id: string;
  institution: string;
  contactPersonName: string;
  contactPersonEmail: string;
  status: string;
  paymentStatus?: string;
  memberAccessOverride?: TeamAccessOverride;
  oralists: DirectoryTeamMember[];
}

interface DirectoryArbitrator {
  id: string;
  name: string;
  email: string;
  status?: string;
}

interface DirectoryZoomManager {
  id: string;
  name: string;
  email: string;
  username?: string;
  status?: 'Active' | 'Inactive';
}

interface DirectoryAdminSeat {
  id: 'primary' | 'assistant-1' | 'assistant-2';
  name: string;
  email: string;
  roleTitle: string;
  isPrimary?: boolean;
}

interface DirectorySnapshot {
  teams: DirectoryTeam[];
  arbitrators: DirectoryArbitrator[];
  zoomManagers: DirectoryZoomManager[];
  adminSeats: DirectoryAdminSeat[];
  globalTeamMemberAccess: TeamMemberAccessPolicy;
}

interface EligibilityResult {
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
  role?: AccountRole;
  portalRole?: PortalRole;
  displayName?: string;
  email?: string;
  usernameSuggestion?: string;
  adminSeatId?: 'primary' | 'assistant-1' | 'assistant-2';
  linkedTeamId?: string;
  linkedTeamName?: string;
  linkedMemberId?: string;
  linkedArbitratorId?: string;
  hasPassword?: boolean;
  accountStatus?: 'active' | 'suspended';
}

// Ephemeral HMAC signing key (in-memory fallback if env var not provided)
const SESSION_SECRET =
  process.env.AUTH_SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

// Ephemeral per-boot testing password (NEVER hardcoded; automatically disabled when ADMIN_PASSCODE env var is set)
const EPHEMERAL_TEST_PASS = `VisTest-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
let manualTestingModeEnabled = true;
let directoryBootstrapped = false;

// In-memory authoritative credential & session state (no plaintext files on disk)
const credentialsByEmail = new Map<string, StoredCredentialRecord>();
const testSeededEmails = new Set<string>();
const revokedTokenIds = new Set<string>();
let claimedPrimaryAdminEmail: string | null = null;

// Authoritative directory synced from competition state
let directory: DirectorySnapshot = {
  teams: [],
  arbitrators: [],
  zoomManagers: [
    {
      id: 'zm-1',
      name: 'Zoom Example One',
      email: 'zoom.one@example.com',
      username: 'zoom.one',
      status: 'Active',
    },
    {
      id: 'zm-2',
      name: 'Zoom Example Two',
      email: 'zoom.two@example.com',
      username: 'zoom.two',
      status: 'Active',
    },
    {
      id: 'zm-3',
      name: 'Zoom Example Three',
      email: 'zoom.three@example.com',
      username: 'zoom.three',
      status: 'Active',
    },
  ],
  adminSeats: [
    {
      id: 'primary',
      name: 'Primary Administrator',
      email: (process.env.ADMIN_EMAIL || 'admin@apacvispremoot.com').toLowerCase(),
      roleTitle: 'Organising Committee — Primary Admin',
      isPrimary: true,
    },
    {
      id: 'assistant-1',
      name: 'Admin Assistant 1',
      email: 'assistant1@apacvispremoot.com',
      roleTitle: 'Operations & Scheduling Assistant',
      isPrimary: false,
    },
    {
      id: 'assistant-2',
      name: 'Admin Assistant 2',
      email: 'assistant2@apacvispremoot.com',
      roleTitle: 'Registry & Communications Assistant',
      isPrimary: false,
    },
  ],
  globalTeamMemberAccess: 'all_members',
};

function normalizeIdentifier(raw: unknown): string {
  return typeof raw === 'string' ? raw.trim().toLowerCase() : '';
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(keyHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function constantTimeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function toPortalRole(role: AccountRole): PortalRole {
  if (role === 'admin' || role === 'admin_assistant') return 'admin';
  if (role === 'team_primary' || role === 'team_member') return 'team';
  if (role === 'arbitrator') return 'arbitrator';
  return 'zoom-manager';
}

function signToken(payload: AuthSessionUser): string {
  const tokenPayload = {
    ...payload,
    jti: crypto.randomUUID(),
    iat: Date.now(),
    exp: Date.now() + TOKEN_TTL_MS,
  };
  const encoded = Buffer.from(JSON.stringify(tokenPayload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): (AuthSessionUser & { jti: string; exp: number }) | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encoded)
    .digest('base64url');
  if (!constantTimeStringEqual(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) return null;
    if (typeof parsed.jti !== 'string' || revokedTokenIds.has(parsed.jti)) return null;
    return parsed;
  } catch {
    return null;
  }
}

function isTeamOfficiallyAccepted(team: DirectoryTeam): boolean {
  const acceptedStatus =
    team.status === 'Active' ||
    team.status === 'Confirmed' ||
    team.status === 'Winner' ||
    team.status === 'Eliminated';
  const settledPayment =
    team.paymentStatus === 'Paid in Full' ||
    team.paymentStatus === 'Paid (Bank/PayPal Fee Shortfall)' ||
    team.paymentStatus === 'Fee Shortfall (Bank/PayPal)' ||
    team.paymentStatus === 'Fee Waiver / Supported';
  return acceptedStatus && settledPayment;
}

function isTeamPrimaryPortalAllowed(team: DirectoryTeam): boolean {
  if (isTeamOfficiallyAccepted(team)) return true;
  // Primary contact may log in once Admin has approved & issued Confirmation/Invoice so they can upload payment proof
  return (
    team.status === 'Approved - Awaiting Payment' ||
    team.status === 'Approved Awaiting Payment' ||
    team.status === 'Payment Proof Submitted'
  );
}

function getEffectiveTeamAccessPolicy(team: DirectoryTeam): TeamMemberAccessPolicy {
  if (team.memberAccessOverride === 'all_members' || team.memberAccessOverride === 'primary_only') {
    return team.memberAccessOverride;
  }
  return directory.globalTeamMemberAccess;
}

function getPrimaryAdminEmail(): string {
  const envEmail = normalizeIdentifier(process.env.ADMIN_EMAIL);
  if (envEmail) return envEmail;
  if (claimedPrimaryAdminEmail) return claimedPrimaryAdminEmail;
  const primarySeat = directory.adminSeats.find((s) => s.id === 'primary' || s.isPrimary);
  return normalizeIdentifier(primarySeat?.email) || 'admin@apacvispremoot.com';
}

function isEnvAdminPasscodeConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
}

function isTestingModeActive(): boolean {
  if (isEnvAdminPasscodeConfigured()) return false;
  return manualTestingModeEnabled;
}

function isPrimaryAdminClaimed(): boolean {
  if (isEnvAdminPasscodeConfigured()) return true;
  if (!claimedPrimaryAdminEmail) return false;
  return credentialsByEmail.has(claimedPrimaryAdminEmail);
}

export interface TestingCredentialProfile {
  key: string;
  label: string;
  sublabel: string;
  role: AccountRole;
  portalRole: PortalRole;
  email: string;
  username: string;
  password: string;
}

function ensureTestAccount(
  emailRaw: string,
  usernameRaw: string,
  displayName: string,
  role: AccountRole,
  meta: {
    adminSeatId?: 'primary' | 'assistant-1' | 'assistant-2';
    linkedTeamId?: string;
    linkedMemberId?: string;
    linkedArbitratorId?: string;
  }
): { email: string; username: string; password: string } | null {
  const email = normalizeIdentifier(emailRaw);
  if (!email || !email.includes('@')) return null;

  const existing = credentialsByEmail.get(email);
  if (existing) {
    // Only return password if this account is still using the ephemeral test seed
    if (testSeededEmails.has(email)) {
      return { email: existing.email, username: existing.username, password: EPHEMERAL_TEST_PASS };
    }
    return null;
  }

  let username = normalizeIdentifier(usernameRaw).replace(/[^a-z0-9._-]/g, '');
  if (!username || username.length < 3) {
    username = suggestUsername(email, displayName);
  }
  // Ensure username uniqueness
  for (const rec of credentialsByEmail.values()) {
    if (rec.username === username) {
      username = `${username}.${crypto.randomBytes(2).toString('hex')}`;
      break;
    }
  }

  const record: StoredCredentialRecord = {
    id: `acct-test-${role}-${crypto.randomBytes(3).toString('hex')}`,
    email,
    username,
    displayName,
    role,
    adminSeatId: meta.adminSeatId,
    linkedTeamId: meta.linkedTeamId,
    linkedMemberId: meta.linkedMemberId,
    linkedArbitratorId: meta.linkedArbitratorId,
    passwordHash: hashPassword(EPHEMERAL_TEST_PASS),
    status: 'active',
    createdAt: new Date().toISOString(),
  };

  credentialsByEmail.set(email, record);
  testSeededEmails.add(email);
  if (role === 'admin' && !claimedPrimaryAdminEmail) {
    claimedPrimaryAdminEmail = email;
  }

  return { email, username, password: EPHEMERAL_TEST_PASS };
}

function buildTestingCredentialProfiles(): TestingCredentialProfile[] {
  if (!isTestingModeActive()) return [];
  const profiles: TestingCredentialProfile[] = [];

  // 1. Primary Admin
  const primarySeat = directory.adminSeats.find((s) => s.id === 'primary' || s.isPrimary);
  const primaryEmail = getPrimaryAdminEmail();
  const primarySeed = ensureTestAccount(
    primaryEmail,
    'admin',
    primarySeat?.name || 'Primary Administrator',
    'admin',
    { adminSeatId: 'primary' }
  );
  if (primarySeed) {
    profiles.push({
      key: 'primary_admin',
      label: 'Primary Admin',
      sublabel: primarySeat?.name || 'Organising Committee',
      role: 'admin',
      portalRole: 'admin',
      ...primarySeed,
    });
  }

  // 2. Admin Assistants 1 & 2
  for (const seat of directory.adminSeats.filter((s) => !s.isPrimary && s.id !== 'primary')) {
    const uname = seat.id === 'assistant-1' ? 'assistant1' : 'assistant2';
    const seed = ensureTestAccount(seat.email, uname, seat.name, 'admin_assistant', {
      adminSeatId: seat.id,
    });
    if (seed) {
      profiles.push({
        key: seat.id,
        label: seat.name,
        sublabel: seat.roleTitle || 'Admin Assistant',
        role: 'admin_assistant',
        portalRole: 'admin',
        ...seed,
      });
    }
  }

  // 3. University Team — Primary Member & Individual Team Member (from first accepted team)
  const acceptedTeam =
    directory.teams.find((t) => isTeamOfficiallyAccepted(t)) ||
    directory.teams.find((t) => isTeamPrimaryPortalAllowed(t)) ||
    directory.teams[0];

  if (acceptedTeam) {
    const primaryEmail =
      acceptedTeam.contactPersonEmail && acceptedTeam.contactPersonEmail.includes('@')
        ? acceptedTeam.contactPersonEmail
        : `primary.${acceptedTeam.id}@university.edu`;

    const primaryOralist =
      acceptedTeam.oralists.find(
        (o) =>
          o.isPrimaryMember ||
          normalizeIdentifier(o.email) === normalizeIdentifier(primaryEmail)
      ) || acceptedTeam.oralists[0];

    const primaryTeamSeed = ensureTestAccount(
      primaryEmail,
      suggestUsername(primaryEmail, acceptedTeam.contactPersonName || 'team.primary'),
      acceptedTeam.contactPersonName || primaryOralist?.name || 'Team Primary Contact',
      'team_primary',
      { linkedTeamId: acceptedTeam.id, linkedMemberId: primaryOralist?.id }
    );
    if (primaryTeamSeed) {
      profiles.push({
        key: 'team_primary',
        label: 'Team Primary Member',
        sublabel: `${acceptedTeam.contactPersonName} · ${acceptedTeam.institution}`,
        role: 'team_primary',
        portalRole: 'team',
        ...primaryTeamSeed,
      });
    }

    const nonPrimaryOralist = acceptedTeam.oralists.find(
      (o) =>
        o.email &&
        o.email.includes('@') &&
        normalizeIdentifier(o.email) !== normalizeIdentifier(primaryEmail) &&
        !o.isPrimaryMember
    ) || acceptedTeam.oralists.find(
      (o) =>
        o.email &&
        o.email.includes('@') &&
        normalizeIdentifier(o.email) !== normalizeIdentifier(primaryEmail)
    );

    if (nonPrimaryOralist?.email) {
      const memberSeed = ensureTestAccount(
        nonPrimaryOralist.email,
        suggestUsername(nonPrimaryOralist.email, nonPrimaryOralist.name),
        nonPrimaryOralist.name,
        'team_member',
        { linkedTeamId: acceptedTeam.id, linkedMemberId: nonPrimaryOralist.id }
      );
      if (memberSeed) {
        profiles.push({
          key: 'team_member',
          label: 'Team Individual Member',
          sublabel: `${nonPrimaryOralist.name} · ${acceptedTeam.institution}`,
          role: 'team_member',
          portalRole: 'team',
          ...memberSeed,
        });
      }
    }
  }

  // 4. Arbitrator
  const confirmedArb =
    directory.arbitrators.find((a) => !a.status || a.status === 'Confirmed' || a.status === 'Standby') ||
    directory.arbitrators[0];
  if (confirmedArb?.email) {
    const arbSeed = ensureTestAccount(
      confirmedArb.email,
      suggestUsername(confirmedArb.email, confirmedArb.name),
      confirmedArb.name,
      'arbitrator',
      { linkedArbitratorId: confirmedArb.id }
    );
    if (arbSeed) {
      profiles.push({
        key: 'arbitrator',
        label: 'Arbitrator',
        sublabel: confirmedArb.name,
        role: 'arbitrator',
        portalRole: 'arbitrator',
        ...arbSeed,
      });
    }
  }

  // 5. Zoom Session Manager
  const activeZm =
    directory.zoomManagers.find((z) => z.status !== 'Inactive') || directory.zoomManagers[0];
  if (activeZm?.email) {
    const zmSeed = ensureTestAccount(
      activeZm.email,
      activeZm.username || suggestUsername(activeZm.email, activeZm.name),
      activeZm.name,
      'zoom_manager',
      {}
    );
    if (zmSeed) {
      profiles.push({
        key: 'zoom_manager',
        label: 'Zoom Manager',
        sublabel: activeZm.name,
        role: 'zoom_manager',
        portalRole: 'zoom-manager',
        ...zmSeed,
      });
    }
  }

  return profiles;
}

function findCredentialByIdentifier(identifier: string): StoredCredentialRecord | undefined {
  const norm = normalizeIdentifier(identifier);
  if (!norm) return undefined;
  const direct = credentialsByEmail.get(norm);
  if (direct) return direct;
  for (const rec of credentialsByEmail.values()) {
    if (rec.username === norm) return rec;
  }
  return undefined;
}

function suggestUsername(email: string, fallbackName: string): string {
  const localPart = email.split('@')[0]?.replace(/[^a-z0-9._-]/gi, '').toLowerCase();
  if (localPart && localPart.length >= 3) return localPart;
  return fallbackName.replace(/[^a-z0-9]/gi, '').toLowerCase().slice(0, 16) || 'user';
}

function evaluateDirectoryEligibility(identifierRaw: string): EligibilityResult {
  const identifier = normalizeIdentifier(identifierRaw);
  if (!identifier) {
    return {
      eligible: false,
      code: 'not_found',
      message: 'Please enter a valid registered email address or username.',
    };
  }

  // Resolve username to email if already stored
  const existingCred = findCredentialByIdentifier(identifier);
  const email = existingCred?.email || identifier;

  // 1. Check Primary Admin
  const primaryEmail = getPrimaryAdminEmail();
  const primarySeat = directory.adminSeats.find((s) => s.id === 'primary' || s.isPrimary);
  if (email === primaryEmail || identifier === 'admin') {
    if (isEnvAdminPasscodeConfigured()) {
      return {
        eligible: true,
        code: 'primary_admin_env',
        message: 'Primary Administrator account is active (configured via server environment).',
        role: 'admin',
        portalRole: 'admin',
        adminSeatId: 'primary',
        displayName: primarySeat?.name || 'Primary Administrator',
        email: primaryEmail,
        usernameSuggestion: 'admin',
        hasPassword: true,
        accountStatus: 'active',
      };
    }
    if (!isPrimaryAdminClaimed()) {
      return {
        eligible: false,
        code: 'primary_admin_unclaimed',
        message:
          'Primary Administrator password has not been claimed yet. Use the First-Run Admin Setup below to establish your credentials.',
        role: 'admin',
        portalRole: 'admin',
        adminSeatId: 'primary',
        displayName: primarySeat?.name || 'Primary Administrator',
        email: primaryEmail,
        usernameSuggestion: 'admin',
        hasPassword: false,
      };
    }
    return {
      eligible: true,
      code: 'eligible',
      message: 'Primary Administrator account is active.',
      role: 'admin',
      portalRole: 'admin',
      adminSeatId: 'primary',
      displayName: existingCred?.displayName || primarySeat?.name || 'Primary Administrator',
      email: primaryEmail,
      usernameSuggestion: existingCred?.username || 'admin',
      hasPassword: true,
      accountStatus: existingCred?.status || 'active',
    };
  }

  // 2. Check Admin Assistants
  const assistantSeat = directory.adminSeats.find(
    (s) => !s.isPrimary && s.id !== 'primary' && normalizeIdentifier(s.email) === email
  );
  if (assistantSeat) {
    return {
      eligible: true,
      code: 'eligible',
      message: `Authorized ${assistantSeat.roleTitle} account.`,
      role: 'admin_assistant',
      portalRole: 'admin',
      adminSeatId: assistantSeat.id,
      displayName: assistantSeat.name,
      email: normalizeIdentifier(assistantSeat.email),
      usernameSuggestion: suggestUsername(assistantSeat.email, assistantSeat.name),
      hasPassword: Boolean(existingCred),
      accountStatus: existingCred?.status || 'active',
    };
  }

  // 3. Check Zoom Session Managers
  const zm = directory.zoomManagers.find(
    (z) =>
      normalizeIdentifier(z.email) === email ||
      (z.username && normalizeIdentifier(z.username) === identifier)
  );
  if (zm) {
    if (zm.status === 'Inactive') {
      return {
        eligible: false,
        code: 'zoom_inactive',
        message: 'This Zoom Manager account is currently inactive. Contact the Organising Committee.',
        role: 'zoom_manager',
        portalRole: 'zoom-manager',
        displayName: zm.name,
        email: normalizeIdentifier(zm.email),
      };
    }
    return {
      eligible: true,
      code: 'eligible',
      message: 'Authorized Zoom Session Manager account.',
      role: 'zoom_manager',
      portalRole: 'zoom-manager',
      displayName: zm.name,
      email: normalizeIdentifier(zm.email),
      usernameSuggestion: zm.username || suggestUsername(zm.email, zm.name),
      hasPassword: Boolean(existingCred),
      accountStatus: existingCred?.status || 'active',
    };
  }

  // 4. Check Arbitrators
  const arb = directory.arbitrators.find((a) => normalizeIdentifier(a.email) === email);
  if (arb) {
    if (arb.status === 'Pending Confirmation') {
      return {
        eligible: false,
        code: 'arbitrator_pending',
        message:
          'Your Arbitrator registration is pending Organising Committee confirmation. Portal credentials unlock once confirmed.',
        role: 'arbitrator',
        portalRole: 'arbitrator',
        displayName: arb.name,
        email: normalizeIdentifier(arb.email),
        linkedArbitratorId: arb.id,
      };
    }
    return {
      eligible: true,
      code: 'eligible',
      message: `Confirmed Arbitrator (${arb.name}).`,
      role: 'arbitrator',
      portalRole: 'arbitrator',
      displayName: arb.name,
      email: normalizeIdentifier(arb.email),
      usernameSuggestion: suggestUsername(arb.email, arb.name),
      linkedArbitratorId: arb.id,
      hasPassword: Boolean(existingCred),
      accountStatus: existingCred?.status || 'active',
    };
  }

  // 5. Check University Teams (Primary Contact & Individual Team Members)
  for (const team of directory.teams) {
    const contactEmail = normalizeIdentifier(team.contactPersonEmail);
    const matchedMember = (team.oralists || []).find(
      (m) => normalizeIdentifier(m.email) === email
    );
    const isPrimary =
      contactEmail === email || Boolean(matchedMember && matchedMember.isPrimaryMember);

    if (isPrimary) {
      if (!isTeamPrimaryPortalAllowed(team)) {
        return {
          eligible: false,
          code: 'pending_review',
          message: `Registration for ${team.institution} is currently Pending Review. Once the Organising Committee sends your Confirmation Letter & Invoice, you may activate your account and upload payment proof.`,
          role: 'team_primary',
          portalRole: 'team',
          displayName: matchedMember?.name || team.contactPersonName,
          email,
          linkedTeamId: team.id,
          linkedTeamName: team.institution,
          linkedMemberId: matchedMember?.id,
        };
      }
      return {
        eligible: true,
        code: 'eligible',
        message: isTeamOfficiallyAccepted(team)
          ? `Officially accepted Primary Team Contact for ${team.institution}.`
          : `Primary Team Contact for ${team.institution} (Approved — ready to upload payment proof).`,
        role: 'team_primary',
        portalRole: 'team',
        displayName: matchedMember?.name || team.contactPersonName,
        email,
        usernameSuggestion: suggestUsername(email, matchedMember?.name || team.contactPersonName),
        linkedTeamId: team.id,
        linkedTeamName: team.institution,
        linkedMemberId: matchedMember?.id,
        hasPassword: Boolean(existingCred),
        accountStatus: existingCred?.status || 'active',
      };
    }

    if (matchedMember) {
      // Strictly gate individual team members until Admin verifies payment & officially accepts the team
      if (!isTeamOfficiallyAccepted(team)) {
        return {
          eligible: false,
          code: 'locked_unpaid',
          message: `Individual member portal access for ${team.institution} unlocks only after the Primary Contact uploads payment proof and the Organising Committee officially accepts the team registration (Current status: ${team.status}).`,
          role: 'team_member',
          portalRole: 'team',
          displayName: matchedMember.name,
          email,
          linkedTeamId: team.id,
          linkedTeamName: team.institution,
          linkedMemberId: matchedMember.id,
        };
      }

      const policy = getEffectiveTeamAccessPolicy(team);
      if (policy === 'primary_only') {
        return {
          eligible: false,
          code: 'restricted_primary_only',
          message: `The Organising Committee has currently restricted portal access for ${team.institution} to the designated Primary Member (${team.contactPersonName}). Please contact your Primary Member or the Organising Committee.`,
          role: 'team_member',
          portalRole: 'team',
          displayName: matchedMember.name,
          email,
          linkedTeamId: team.id,
          linkedTeamName: team.institution,
          linkedMemberId: matchedMember.id,
        };
      }

      return {
        eligible: true,
        code: 'eligible',
        message: `Officially accepted team member of ${team.institution}. Eligible for individual portal access.`,
        role: 'team_member',
        portalRole: 'team',
        displayName: matchedMember.name,
        email,
        usernameSuggestion: suggestUsername(email, matchedMember.name),
        linkedTeamId: team.id,
        linkedTeamName: team.institution,
        linkedMemberId: matchedMember.id,
        hasPassword: Boolean(existingCred),
        accountStatus: existingCred?.status || 'active',
      };
    }
  }

  return {
    eligible: false,
    code: 'not_found',
    message:
      'No matching registration record was found for that email address. Please ensure your university or arbitrator registration has been submitted using this exact email.',
  };
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim();
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Authentication required.' });
  }
  const payload = verifyToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
  }
  (req as any).authUser = payload;
  next();
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  requireAuth(req, res, () => {
    const user: AuthSessionUser | undefined = (req as any).authUser;
    if (!user || (user.role !== 'admin' && user.role !== 'admin_assistant')) {
      return res.status(403).json({ error: 'Administrator privileges required.' });
    }
    next();
  });
}

export function createAuthRouter() {
  const router = express.Router();

  // 1. Public Auth Engine Status (used to show first-run Primary Admin claim or Testing Mode)
  router.get('/status', (_req, res) => {
    return res.json({
      adminClaimed: isPrimaryAdminClaimed(),
      envPasscodeActive: isEnvAdminPasscodeConfigured(),
      testingModeActive: isTestingModeActive(),
      primaryAdminEmail: getPrimaryAdminEmail(),
      globalTeamMemberAccess: directory.globalTeamMemberAccess,
      activatedAccountsCount: credentialsByEmail.size,
    });
  });

  // 1b. Ephemeral Testing Credentials (ONLY available when ADMIN_PASSCODE is unset and Testing Mode is enabled)
  router.get('/test-profiles', (_req, res) => {
    if (!isTestingModeActive()) {
      return res.json({
        testingModeActive: false,
        profiles: [],
      });
    }
    const profiles = buildTestingCredentialProfiles();
    return res.json({
      testingModeActive: true,
      profiles,
    });
  });

  // 2. Sync Competition Directory Metadata (NEVER overwrites password hashes; privileged changes require Admin Bearer auth after initial bootstrap)
  router.post('/sync-directory', (req, res) => {
    try {
      const { teams, arbitrators, zoomManagers, adminSeats, globalTeamMemberAccess } = req.body || {};
      const token = extractBearerToken(req);
      const authUser = token ? verifyToken(token) : null;
      const isAuthenticatedAdmin = Boolean(
        authUser && (authUser.role === 'admin' || authUser.role === 'admin_assistant')
      );
      const isInitialBootstrap = !directoryBootstrapped;

      const canApplyPrivilegedUpdates = isAuthenticatedAdmin || isInitialBootstrap;

      if (Array.isArray(teams)) {
        if (canApplyPrivilegedUpdates) {
          directory.teams = teams.map((t: any) => ({
            id: String(t.id || ''),
            institution: String(t.institution || ''),
            contactPersonName: String(t.contactPersonName || ''),
            contactPersonEmail: String(t.contactPersonEmail || ''),
            status: String(t.status || 'Pending Review'),
            paymentStatus: t.paymentStatus ? String(t.paymentStatus) : undefined,
            memberAccessOverride:
              t.memberAccessOverride === 'all_members' || t.memberAccessOverride === 'primary_only'
                ? t.memberAccessOverride
                : 'inherit',
            oralists: Array.isArray(t.oralists)
              ? t.oralists.map((o: any) => ({
                  id: String(o.id || ''),
                  name: String(o.name || ''),
                  email: o.email ? String(o.email) : undefined,
                  assignedSide: o.assignedSide ? String(o.assignedSide) : undefined,
                  isPrimaryMember: Boolean(o.isPrimaryMember),
                }))
              : [],
          }));
        } else {
          // Unauthenticated public visitor may only append brand-new Pending Review university registrations
          const existingIds = new Set(directory.teams.map((t) => t.id));
          for (const t of teams) {
            const id = String(t?.id || '');
            if (id && !existingIds.has(id)) {
              directory.teams.push({
                id,
                institution: String(t.institution || ''),
                contactPersonName: String(t.contactPersonName || ''),
                contactPersonEmail: String(t.contactPersonEmail || ''),
                status: 'Pending Review',
                paymentStatus: 'Awaiting Invoice',
                memberAccessOverride: 'inherit',
                oralists: Array.isArray(t.oralists)
                  ? t.oralists.map((o: any) => ({
                      id: String(o.id || ''),
                      name: String(o.name || ''),
                      email: o.email ? String(o.email) : undefined,
                      assignedSide: o.assignedSide ? String(o.assignedSide) : undefined,
                      isPrimaryMember: Boolean(o.isPrimaryMember),
                    }))
                  : [],
              });
              existingIds.add(id);
            }
          }
        }
      }

      if (Array.isArray(arbitrators)) {
        if (canApplyPrivilegedUpdates) {
          directory.arbitrators = arbitrators.map((a: any) => ({
            id: String(a.id || ''),
            name: String(a.name || ''),
            email: String(a.email || ''),
            status: a.status ? String(a.status) : 'Confirmed',
          }));
        } else {
          const existingArbIds = new Set(directory.arbitrators.map((a) => a.id));
          for (const a of arbitrators) {
            const id = String(a?.id || '');
            if (id && !existingArbIds.has(id)) {
              directory.arbitrators.push({
                id,
                name: String(a.name || ''),
                email: String(a.email || ''),
                status: 'Pending Confirmation',
              });
              existingArbIds.add(id);
            }
          }
        }
      }

      if (canApplyPrivilegedUpdates && Array.isArray(zoomManagers)) {
        directory.zoomManagers = zoomManagers.map((z: any) => ({
          id: String(z.id || ''),
          name: String(z.name || ''),
          email: String(z.email || ''),
          username: z.username ? String(z.username) : undefined,
          status: z.status === 'Inactive' ? 'Inactive' : 'Active',
        }));
      }

      if (canApplyPrivilegedUpdates && Array.isArray(adminSeats)) {
        directory.adminSeats = adminSeats.map((s: any) => ({
          id:
            s.id === 'assistant-1' || s.id === 'assistant-2' ? s.id : 'primary',
          name: String(s.name || 'Administrator'),
          email: String(s.email || ''),
          roleTitle: String(s.roleTitle || 'Administrator'),
          isPrimary: Boolean(s.isPrimary || s.id === 'primary'),
        }));
      }

      if (
        canApplyPrivilegedUpdates &&
        (globalTeamMemberAccess === 'all_members' || globalTeamMemberAccess === 'primary_only')
      ) {
        directory.globalTeamMemberAccess = globalTeamMemberAccess;
      }

      if (directory.teams.length > 0 || directory.arbitrators.length > 0) {
        directoryBootstrapped = true;
      }
      if (isTestingModeActive()) {
        buildTestingCredentialProfiles();
      }

      return res.json({
        ok: true,
        privilegedSyncApplied: canApplyPrivilegedUpdates,
        testingModeActive: isTestingModeActive(),
        synced: {
          teams: directory.teams.length,
          arbitrators: directory.arbitrators.length,
          zoomManagers: directory.zoomManagers.length,
          globalTeamMemberAccess: directory.globalTeamMemberAccess,
        },
      });
    } catch (err: any) {
      return res.status(400).json({ error: err?.message || 'Invalid directory payload.' });
    }
  });

  // 3. One-Time First-Run Primary Admin Setup / Claim
  router.post('/claim-admin', (req, res) => {
    if (isEnvAdminPasscodeConfigured()) {
      return res.status(409).json({
        error: 'Primary Administrator credentials are managed by server environment configuration.',
      });
    }
    if (isPrimaryAdminClaimed()) {
      return res.status(409).json({
        error: 'Primary Administrator password has already been claimed. Please sign in.',
      });
    }

    const email = normalizeIdentifier(req.body?.email) || getPrimaryAdminEmail();
    const username = normalizeIdentifier(req.body?.username) || 'admin';
    const displayName =
      typeof req.body?.displayName === 'string' && req.body.displayName.trim()
        ? req.body.displayName.trim()
        : 'Primary Administrator';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email.includes('@')) {
      return res.status(400).json({ error: 'Please provide a valid Primary Admin email address.' });
    }
    if (password.length < 8) {
      return res
        .status(400)
        .json({ error: 'Primary Admin password must be at least 8 characters long.' });
    }

    const record: StoredCredentialRecord = {
      id: `acct-admin-primary`,
      email,
      username,
      displayName,
      role: 'admin',
      adminSeatId: 'primary',
      passwordHash: hashPassword(password),
      status: 'active',
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };

    claimedPrimaryAdminEmail = email;
    credentialsByEmail.set(email, record);
    testSeededEmails.delete(email);

    const sessionUser: AuthSessionUser = {
      id: record.id,
      email: record.email,
      username: record.username,
      displayName: record.displayName,
      role: 'admin',
      portalRole: 'admin',
      adminSeatId: 'primary',
    };
    const token = signToken(sessionUser);
    return res.json({ token, user: sessionUser });
  });

  // 4. Check Email / Username Eligibility before Activation
  router.post('/check-eligibility', (req, res) => {
    const identifier = normalizeIdentifier(req.body?.identifier);
    const result = evaluateDirectoryEligibility(identifier);
    return res.json(result);
  });

  // 5. Self-Activate Individual Credentials (for officially accepted team members, arbitrators, zoom managers, admin assistants)
  router.post('/activate', (req, res) => {
    const emailInput = normalizeIdentifier(req.body?.email);
    const usernameInput = normalizeIdentifier(req.body?.username);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!emailInput || !emailInput.includes('@')) {
      return res.status(400).json({ error: 'A valid registered email address is required.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    }

    const elig = evaluateDirectoryEligibility(emailInput);
    if (!elig.eligible || !elig.role || !elig.portalRole) {
      return res.status(403).json({
        error: elig.message,
        code: elig.code,
      });
    }

    if (elig.role === 'admin') {
      return res.status(403).json({
        error: 'Primary Administrator accounts must use First-Run Setup or Sign In.',
      });
    }

    if (credentialsByEmail.has(emailInput)) {
      return res.status(409).json({
        error:
          'Credentials for this email have already been activated. Please use the Sign In tab (or ask the Organising Committee to reset your activation).',
      });
    }

    const chosenUsername =
      usernameInput && usernameInput.length >= 3
        ? usernameInput.replace(/[^a-z0-9._-]/g, '')
        : elig.usernameSuggestion || suggestUsername(emailInput, elig.displayName || 'member');

    // Check username uniqueness
    for (const rec of credentialsByEmail.values()) {
      if (rec.username === chosenUsername) {
        return res.status(409).json({
          error: `Username "${chosenUsername}" is already taken. Please choose another username.`,
        });
      }
    }

    const record: StoredCredentialRecord = {
      id: `acct-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      email: emailInput,
      username: chosenUsername,
      displayName: elig.displayName || emailInput,
      role: elig.role,
      adminSeatId: elig.adminSeatId,
      linkedTeamId: elig.linkedTeamId,
      linkedMemberId: elig.linkedMemberId,
      linkedArbitratorId: elig.linkedArbitratorId,
      passwordHash: hashPassword(password),
      status: 'active',
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
    };

    credentialsByEmail.set(emailInput, record);

    const sessionUser: AuthSessionUser = {
      id: record.id,
      email: record.email,
      username: record.username,
      displayName: record.displayName,
      role: record.role,
      portalRole: toPortalRole(record.role),
      adminSeatId: record.adminSeatId,
      linkedTeamId: record.linkedTeamId,
      linkedTeamName: elig.linkedTeamName,
      linkedMemberId: record.linkedMemberId,
      linkedArbitratorId: record.linkedArbitratorId,
    };

    const token = signToken(sessionUser);
    return res.json({ token, user: sessionUser });
  });

  // 6. Login (Email or Username + Password) with Live Eligibility & Access Policy Enforcement
  router.post('/login', (req, res) => {
    const identifier = normalizeIdentifier(req.body?.identifier);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!identifier || !password) {
      return res.status(400).json({ error: 'Email/username and password are required.' });
    }

    // Check environment ADMIN_PASSCODE override first for Primary Admin
    const primaryEmail = getPrimaryAdminEmail();
    if (
      isEnvAdminPasscodeConfigured() &&
      (identifier === primaryEmail || identifier === 'admin')
    ) {
      const envPass = process.env.ADMIN_PASSCODE!.trim();
      if (!constantTimeStringEqual(password, envPass)) {
        return res.status(401).json({ error: 'Invalid credentials. Please check your password.' });
      }
      const primarySeat = directory.adminSeats.find((s) => s.id === 'primary' || s.isPrimary);
      const sessionUser: AuthSessionUser = {
        id: 'acct-admin-primary',
        email: primaryEmail,
        username: 'admin',
        displayName: primarySeat?.name || 'Primary Administrator',
        role: 'admin',
        portalRole: 'admin',
        adminSeatId: 'primary',
      };
      return res.json({ token: signToken(sessionUser), user: sessionUser });
    }

    const record = findCredentialByIdentifier(identifier);
    if (!record) {
      // Provide helpful guidance if they are eligible but haven't activated yet
      const elig = evaluateDirectoryEligibility(identifier);
      if (elig.code === 'primary_admin_unclaimed') {
        return res.status(401).json({ error: elig.message, code: elig.code });
      }
      if (elig.eligible && !elig.hasPassword) {
        return res.status(401).json({
          error:
            'Your registration is approved, but you have not created your password yet. Switch to the "Activate Account" tab to create your credentials.',
          code: 'needs_activation',
        });
      }
      if (!elig.eligible && elig.code !== 'not_found') {
        return res.status(403).json({ error: elig.message, code: elig.code });
      }
      return res.status(401).json({ error: 'Invalid email/username or password.' });
    }

    if (record.status === 'suspended') {
      return res.status(403).json({
        error: 'This account has been suspended by the Organising Committee.',
      });
    }

    if (!verifyPassword(password, record.passwordHash)) {
      return res.status(401).json({ error: 'Invalid email/username or password.' });
    }

    // Re-evaluate live directory eligibility on every login (catches Global/Per-Team Primary-Only restrictions!)
    const elig = evaluateDirectoryEligibility(record.email);
    if (record.role !== 'admin' && !elig.eligible) {
      return res.status(403).json({
        error: elig.message,
        code: elig.code,
      });
    }

    record.lastLoginAt = new Date().toISOString();

    const sessionUser: AuthSessionUser = {
      id: record.id,
      email: record.email,
      username: record.username,
      displayName: elig.displayName || record.displayName,
      role: elig.role || record.role,
      portalRole: toPortalRole(elig.role || record.role),
      adminSeatId: elig.adminSeatId || record.adminSeatId,
      linkedTeamId: elig.linkedTeamId || record.linkedTeamId,
      linkedTeamName: elig.linkedTeamName,
      linkedMemberId: elig.linkedMemberId || record.linkedMemberId,
      linkedArbitratorId: elig.linkedArbitratorId || record.linkedArbitratorId,
    };

    const token = signToken(sessionUser);
    return res.json({ token, user: sessionUser });
  });

  // 7. Current Authenticated Session Check
  router.get('/me', requireAuth, (req, res) => {
    const authUser = (req as any).authUser as AuthSessionUser;
    if (authUser.role !== 'admin') {
      const elig = evaluateDirectoryEligibility(authUser.email);
      if (!elig.eligible) {
        return res.status(403).json({ error: elig.message, code: elig.code });
      }
    }
    return res.json({ user: authUser });
  });

  // 8. Logout (Revoke Token)
  router.post('/logout', (req, res) => {
    const token = extractBearerToken(req);
    if (token) {
      const payload = verifyToken(token);
      if (payload?.jti) {
        revokedTokenIds.add(payload.jti);
      }
    }
    return res.json({ ok: true });
  });

  // 9. Admin Directory Overview (shows activation & eligibility status across all roles)
  router.get('/accounts', requireAdminAuth, (_req, res) => {
    const rows: {
      email: string;
      username?: string;
      displayName: string;
      role: AccountRole;
      affiliation: string;
      eligibilityCode: string;
      activated: boolean;
      status: 'active' | 'suspended' | 'awaiting_activation' | 'locked';
      lastLoginAt?: string;
    }[] = [];

    const seenEmails = new Set<string>();
    const pushEntry = (
      rawEmail: string,
      displayName: string,
      role: AccountRole,
      affiliation: string
    ) => {
      const email = normalizeIdentifier(rawEmail);
      if (!email || seenEmails.has(email)) return;
      seenEmails.add(email);
      const cred = credentialsByEmail.get(email);
      const elig = evaluateDirectoryEligibility(email);
      const isPrimaryEnv = role === 'admin' && isEnvAdminPasscodeConfigured();
      const activated = Boolean(cred) || isPrimaryEnv;
      let status: 'active' | 'suspended' | 'awaiting_activation' | 'locked' = 'awaiting_activation';
      if (cred?.status === 'suspended') status = 'suspended';
      else if (!elig.eligible && role !== 'admin') status = 'locked';
      else if (activated) status = 'active';

      rows.push({
        email,
        username: cred?.username || (role === 'admin' ? 'admin' : undefined),
        displayName,
        role,
        affiliation,
        eligibilityCode: elig.code,
        activated,
        status,
        lastLoginAt: cred?.lastLoginAt,
      });
    };

    for (const seat of directory.adminSeats) {
      pushEntry(
        seat.id === 'primary' ? getPrimaryAdminEmail() : seat.email,
        seat.name,
        seat.id === 'primary' ? 'admin' : 'admin_assistant',
        seat.roleTitle
      );
    }
    for (const zm of directory.zoomManagers) {
      pushEntry(zm.email, zm.name, 'zoom_manager', 'Zoom Session Operations');
    }
    for (const arb of directory.arbitrators) {
      pushEntry(arb.email, arb.name, 'arbitrator', `Arbitrator (${arb.status || 'Confirmed'})`);
    }
    for (const team of directory.teams) {
      pushEntry(
        team.contactPersonEmail,
        team.contactPersonName,
        'team_primary',
        `${team.institution} (Primary Contact)`
      );
      for (const m of team.oralists || []) {
        if (m.email) {
          pushEntry(
            m.email,
            m.name,
            m.isPrimaryMember ? 'team_primary' : 'team_member',
            `${team.institution} (${m.assignedSide || 'Member'})`
          );
        }
      }
    }

    return res.json({ accounts: rows });
  });

  // 10. Admin Set / Provision Password for any eligible user (Arbitrator, Zoom Manager, Assistant, Team Member)
  router.post('/admin-set-password', requireAdminAuth, (req, res) => {
    const email = normalizeIdentifier(req.body?.email);
    const usernameInput = normalizeIdentifier(req.body?.username);
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Valid email address is required.' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters long.' });
    }

    const elig = evaluateDirectoryEligibility(email);
    if (!elig.role || elig.code === 'not_found') {
      return res.status(404).json({
        error: 'Email not found in competition directory. Add the user to Teams, Arbitrators, Zoom Managers, or Admin Seats first.',
      });
    }

    const existing = credentialsByEmail.get(email);
    const username =
      usernameInput || existing?.username || elig.usernameSuggestion || suggestUsername(email, elig.displayName || 'user');

    const record: StoredCredentialRecord = {
      id: existing?.id || `acct-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      email,
      username,
      displayName: elig.displayName || existing?.displayName || email,
      role: elig.role,
      adminSeatId: elig.adminSeatId,
      linkedTeamId: elig.linkedTeamId,
      linkedMemberId: elig.linkedMemberId,
      linkedArbitratorId: elig.linkedArbitratorId,
      passwordHash: hashPassword(password),
      status: 'active',
      createdAt: existing?.createdAt || new Date().toISOString(),
      lastLoginAt: existing?.lastLoginAt,
    };

    credentialsByEmail.set(email, record);
    testSeededEmails.delete(email);
    return res.json({
      ok: true,
      email: record.email,
      username: record.username,
      role: record.role,
    });
  });

  // 11. Admin Toggle Suspend / Reactivate Account
  router.post('/admin-toggle-status', requireAdminAuth, (req, res) => {
    const email = normalizeIdentifier(req.body?.email);
    const cred = credentialsByEmail.get(email);
    if (!cred) {
      return res.status(404).json({ error: 'Account has not been activated yet.' });
    }
    if (cred.role === 'admin') {
      return res.status(400).json({ error: 'Primary Administrator cannot be suspended.' });
    }
    cred.status = cred.status === 'suspended' ? 'active' : 'suspended';
    return res.json({ ok: true, email: cred.email, status: cred.status });
  });

  // 12. Admin Reset Activation (clears password so user can self-activate fresh credentials)
  router.post('/admin-reset-activation', requireAdminAuth, (req, res) => {
    const email = normalizeIdentifier(req.body?.email);
    const cred = credentialsByEmail.get(email);
    if (!cred) {
      return res.status(404).json({ error: 'No active credentials exist for this email.' });
    }
    if (cred.role === 'admin') {
      return res.status(400).json({ error: 'Primary Administrator credentials cannot be cleared here.' });
    }
    credentialsByEmail.delete(email);
    testSeededEmails.delete(email);
    return res.json({ ok: true, email });
  });

  // 13. Admin Toggle Sandbox Testing Mode (disabling clears auto-seeded non-admin test accounts)
  router.post('/admin-testing-mode', requireAdminAuth, (req, res) => {
    if (isEnvAdminPasscodeConfigured()) {
      return res.status(400).json({
        error: 'Testing Mode is permanently disabled while ADMIN_PASSCODE is configured in server environment.',
      });
    }
    const enabled = Boolean(req.body?.enabled);
    manualTestingModeEnabled = enabled;
    if (!enabled) {
      const currentAdminEmail = normalizeIdentifier((req as any).authUser?.email);
      for (const seededEmail of Array.from(testSeededEmails)) {
        if (seededEmail !== currentAdminEmail) {
          credentialsByEmail.delete(seededEmail);
          testSeededEmails.delete(seededEmail);
        }
      }
    } else {
      buildTestingCredentialProfiles();
    }
    return res.json({
      ok: true,
      testingModeActive: isTestingModeActive(),
    });
  });

  return router;
}
