import React, { useState } from 'react';
import { Logo } from './Logo';
import { Role, SiteHeaderConfig, AuthSessionUser } from '../types';
import { DEFAULT_SITE_HEADER_CONFIG } from '../services/platformConfig';
import {
  ShieldCheck,
  Gavel,
  Users,
  Video,
  Menu,
  X,
  ChevronDown,
  LogIn,
  LogOut,
  UserCheck,
} from 'lucide-react';

interface NavbarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  activeRole: Role;
  setActiveRole: (role: Role) => void;
  liveMatchCount: number;
  siteHeaderConfig?: SiteHeaderConfig;
  currentUser?: AuthSessionUser | null;
  onSignOut?: () => void;
  onOpenSignIn?: (role?: Role) => void;
  onSelectPortalRole?: (role: Role, portalId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentTab,
  setCurrentTab,
  activeRole,
  setActiveRole,
  liveMatchCount,
  siteHeaderConfig = DEFAULT_SITE_HEADER_CONFIG,
  currentUser,
  onSignOut,
  onOpenSignIn,
  onSelectPortalRole,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [roleDropdownOpen, setRoleDropdownOpen] = useState(false);

  const roleConfigs: {
    role: Role;
    label: string;
    shortLabel: string;
    portalId: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      role: 'admin',
      label: 'Organising Committee (Admin)',
      shortLabel: 'Admin',
      portalId: 'admin',
      icon: ShieldCheck,
    },
    {
      role: 'arbitrator',
      label: 'Arbitrator',
      shortLabel: 'Arbitrator',
      portalId: 'arbitrator-portal',
      icon: Gavel,
    },
    {
      role: 'team',
      label: 'University Team',
      shortLabel: 'University Team',
      portalId: 'team-portal',
      icon: Users,
    },
    {
      role: 'zoom-manager',
      label: 'Zoom Manager',
      shortLabel: 'Zoom Manager',
      portalId: 'zoom-manager-portal',
      icon: Video,
    },
  ];

  const effectiveRole: Role = currentUser?.portalRole || activeRole;
  const currentRoleCfg = roleConfigs.find((r) => r.role === effectiveRole) || roleConfigs[0];

  const handleRoleSelect = (cfg: (typeof roleConfigs)[0]) => {
    setRoleDropdownOpen(false);
    if (onSelectPortalRole) {
      onSelectPortalRole(cfg.role, cfg.portalId);
      return;
    }
    setActiveRole(cfg.role);
    setCurrentTab(cfg.portalId);
  };

  const matchupsLabel =
    currentUser?.portalRole === 'team'
      ? 'My Schedule'
      : currentUser?.portalRole === 'arbitrator'
      ? 'My Schedule'
      : currentUser?.portalRole === 'zoom-manager'
      ? 'Master Schedule'
      : 'Schedule';

  const navItems: { id: string; label: string; count?: number }[] = [
    { id: 'home', label: 'Home' },
    { id: 'matchups', label: matchupsLabel, count: liveMatchCount > 0 ? liveMatchCount : undefined },
    ...(currentUser?.portalRole === 'admin' ? [{ id: 'standings', label: 'Standings' }] : []),
    { id: 'case', label: 'Case Problem & POs' },
    ...(currentUser?.portalRole === 'admin' || currentUser?.portalRole === 'arbitrator'
      ? [{ id: 'scoring', label: 'Scoresheet' }]
      : []),
    { id: 'chat', label: 'Comms & Chat' },
    { id: 'register', label: 'Registration' },
    { id: 'announcements', label: 'Bulletins' },
  ];

  const accountRoleLabel = (user: AuthSessionUser): string => {
    switch (user.role) {
      case 'admin':
        return 'Primary Admin';
      case 'admin_assistant':
        return 'Admin Assistant';
      case 'team_primary':
        return 'Primary Contact';
      case 'team_member':
        return 'Team Member';
      case 'arbitrator':
        return 'Arbitrator';
      case 'zoom_manager':
        return 'Zoom Manager';
      default:
        return 'Member';
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-neutral-200 text-neutral-950">
      {/* Configurable Top Utility Strip (Restrained Monochrome) */}
      <div className="bg-neutral-50 text-neutral-700 px-4 py-1.5 text-[11px] border-b border-neutral-200">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          <div className="truncate font-medium text-neutral-800">
            {siteHeaderConfig.topBannerText}
          </div>
          <div className="hidden md:flex items-center gap-2.5 text-neutral-600 font-mono shrink-0">
            <span>{siteHeaderConfig.feeDisplay}</span>
            <span aria-hidden="true">·</span>
            <span>{siteHeaderConfig.timezoneDisplay}</span>
          </div>
        </div>
      </div>

      {/* Main Navigation Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand Wordmark */}
          <button
            onClick={() => setCurrentTab('home')}
            className="flex items-center text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900 p-1 -ml-1 shrink-0"
          >
            <Logo size="md" config={siteHeaderConfig} />
          </button>

          {/* Desktop Navigation Links (Clean Typography) */}
          <nav className="hidden xl:flex items-center gap-5">
            {navItems.map((item) => {
              const isActive = currentTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentTab(item.id)}
                  className={`py-1.5 text-xs whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    isActive
                      ? 'border-neutral-950 text-neutral-950 font-semibold'
                      : 'border-transparent text-neutral-600 hover:text-neutral-950 hover:border-neutral-300 font-medium'
                  }`}
                >
                  <span>{item.label}</span>
                  {item.count ? (
                    <span className="ml-1.5 font-mono text-[10px] text-neutral-500">
                      ({item.count})
                    </span>
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Role Portals + Authenticated Identity / Sign In */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <div className="relative">
              <button
                onClick={() => setRoleDropdownOpen(!roleDropdownOpen)}
                className="flex items-center gap-2 px-3 py-2 text-xs font-medium bg-white hover:bg-neutral-50 text-neutral-900 border border-neutral-300 transition-colors whitespace-nowrap"
              >
                <currentRoleCfg.icon className="w-3.5 h-3.5 text-neutral-700" />
                <span>{currentUser ? currentRoleCfg.shortLabel : 'Portals'}</span>
                <ChevronDown className="w-3.5 h-3.5 text-neutral-500" />
              </button>

              {roleDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white border border-neutral-900 shadow-lg p-1.5 z-50 space-y-0.5">
                  <div className="px-2.5 py-1.5 text-[10px] font-mono uppercase tracking-wider text-neutral-500 border-b border-neutral-200">
                    Role Portals (Sign-In Required)
                  </div>
                  {roleConfigs.map((cfg) => {
                    const Icon = cfg.icon;
                    const isCurrent = currentUser?.portalRole === cfg.role;
                    return (
                      <button
                        key={cfg.role}
                        onClick={() => handleRoleSelect(cfg)}
                        className={`w-full flex items-center gap-2.5 px-2.5 py-2 text-left text-xs transition-colors ${
                          isCurrent
                            ? 'bg-neutral-950 text-white font-semibold'
                            : 'hover:bg-neutral-100 text-neutral-800'
                        }`}
                      >
                        <Icon className="w-4 h-4 shrink-0" />
                        <span className="truncate">{cfg.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {currentUser ? (
              <>
                <button
                  onClick={() => setCurrentTab(currentRoleCfg.portalId)}
                  className="inline-flex items-center gap-2 px-3 py-2 bg-neutral-950 hover:bg-neutral-800 text-white font-medium text-xs transition-colors whitespace-nowrap max-w-[210px]"
                  title={`${currentUser.displayName} (${accountRoleLabel(currentUser)})`}
                >
                  <UserCheck className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{currentUser.displayName}</span>
                  {currentUser.isDemo && (
                    <span className="px-1 py-0.5 border border-neutral-500 text-[9px] font-mono uppercase tracking-wider shrink-0">
                      DEMO
                    </span>
                  )}
                </button>
                <button
                  onClick={() => onSignOut?.()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-2 border border-neutral-300 bg-white hover:border-neutral-900 text-neutral-800 text-xs font-medium transition-colors whitespace-nowrap"
                  title="Sign Out"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <button
                onClick={() =>
                  onOpenSignIn ? onOpenSignIn() : setCurrentTab('auth')
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-neutral-950 hover:bg-neutral-800 text-white font-semibold text-xs transition-colors whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In</span>
              </button>
            )}
          </div>

          {/* Mobile Menu Trigger */}
          <div className="flex items-center lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-neutral-700 hover:bg-neutral-100"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-neutral-200 bg-white px-4 pt-3 pb-6 space-y-4">
          {currentUser ? (
            <div className="border border-neutral-900 bg-neutral-50 p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-neutral-900 truncate">
                  {currentUser.displayName}
                  {currentUser.isDemo ? ' (Demo)' : ''}
                </div>
                <div className="text-[11px] font-mono text-neutral-600 truncate">
                  {accountRoleLabel(currentUser)} · {currentUser.email}
                </div>
              </div>
              <button
                onClick={() => {
                  onSignOut?.();
                  setMobileMenuOpen(false);
                }}
                className="px-2.5 py-1.5 border border-neutral-900 bg-white text-xs font-medium text-neutral-900 shrink-0"
              >
                Sign Out
              </button>
            </div>
          ) : (
            <button
              onClick={() => {
                onOpenSignIn ? onOpenSignIn() : setCurrentTab('auth');
                setMobileMenuOpen(false);
              }}
              className="w-full py-2.5 bg-neutral-950 text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In / Activate Account</span>
            </button>
          )}

          <div className="text-[11px] font-mono uppercase tracking-wider text-neutral-500 px-1">
            Role Portals
          </div>
          <div className="grid grid-cols-2 gap-2">
            {roleConfigs.map((cfg) => {
              const Icon = cfg.icon;
              const isCurrent = currentUser?.portalRole === cfg.role;
              return (
                <button
                  key={cfg.role}
                  onClick={() => {
                    handleRoleSelect(cfg);
                    setMobileMenuOpen(false);
                  }}
                  className={`flex items-center gap-2 px-3 py-2 text-xs border ${
                    isCurrent
                      ? 'bg-neutral-950 text-white border-neutral-950 font-semibold'
                      : 'bg-white text-neutral-800 border-neutral-300'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{cfg.shortLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-neutral-200">
            <div className="text-[11px] font-mono uppercase tracking-wider text-neutral-500 px-1 mb-2">
              Navigation
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => {
                    setCurrentTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`text-left px-3 py-2 text-xs ${
                    currentTab === item.id
                      ? 'bg-neutral-950 text-white font-semibold'
                      : 'text-neutral-700 hover:bg-neutral-100'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
