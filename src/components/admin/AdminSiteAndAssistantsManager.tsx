import React, { useState } from 'react';
import {
  SiteHeaderConfig,
  AdminAssistantProfile,
  AdminPermissionKey,
  AdminSeatId,
} from '../../types';
import {
  DEFAULT_SITE_HEADER_CONFIG,
  ADMIN_PERMISSION_LABELS,
} from '../../services/platformConfig';
import {
  Save,
  RotateCcw,
  Upload,
  Shield,
  Globe,
  CheckCircle2,
  Lock,
} from 'lucide-react';

interface AdminSiteAndAssistantsManagerProps {
  siteHeaderConfig: SiteHeaderConfig;
  setSiteHeaderConfig: React.Dispatch<React.SetStateAction<SiteHeaderConfig>>;
  adminSeats: AdminAssistantProfile[];
  setAdminSeats: React.Dispatch<React.SetStateAction<AdminAssistantProfile[]>>;
  activeAdminSeat: AdminSeatId;
  canEditSiteSettings: boolean;
}

const PERMISSION_KEYS: AdminPermissionKey[] = [
  'scheduling',
  'registrations',
  'scoring',
  'documents',
  'caseAndSops',
  'zoomRooms',
  'recusals',
  'siteSettings',
];

export const AdminSiteAndAssistantsManager: React.FC<
  AdminSiteAndAssistantsManagerProps
> = ({
  siteHeaderConfig,
  setSiteHeaderConfig,
  adminSeats,
  setAdminSeats,
  activeAdminSeat,
  canEditSiteSettings,
}) => {
  const [headerDraft, setHeaderDraft] = useState<SiteHeaderConfig>(siteHeaderConfig);
  const [notice, setNotice] = useState<string | null>(null);

  const isPrimaryAdmin = activeAdminSeat === 'primary';

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 4000);
  };

  const handleSaveHeader = () => {
    if (!canEditSiteSettings) return;
    setSiteHeaderConfig(headerDraft);
    showNotice('Website header, dates, logo, and branding updated globally.');
  };

  const handleResetHeader = () => {
    if (!canEditSiteSettings) return;
    setHeaderDraft(DEFAULT_SITE_HEADER_CONFIG);
    setSiteHeaderConfig(DEFAULT_SITE_HEADER_CONFIG);
    showNotice('Website header restored to 2027 defaults.');
  };

  const handleUploadLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !canEditSiteSettings) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setHeaderDraft((prev) => ({ ...prev, logoUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const updateSeatField = (
    seatId: AdminSeatId,
    field: 'name' | 'email' | 'roleTitle',
    value: string
  ) => {
    if (!isPrimaryAdmin) return;
    setAdminSeats((prev) =>
      prev.map((s) => (s.id === seatId ? { ...s, [field]: value } : s))
    );
  };

  const toggleSeatPermission = (seatId: AdminSeatId, key: AdminPermissionKey) => {
    if (!isPrimaryAdmin || seatId === 'primary') return;
    setAdminSeats((prev) =>
      prev.map((s) =>
        s.id === seatId
          ? {
              ...s,
              permissions: {
                ...s.permissions,
                [key]: !s.permissions[key],
              },
            }
          : s
      )
    );
  };

  return (
    <div className="space-y-8">
      {notice && (
        <div className="px-4 py-3 border border-neutral-900 bg-neutral-50 text-xs font-medium text-neutral-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {notice}
        </div>
      )}

      {/* Section 1: Editable Website Header & Competition Details */}
      <div className="bg-white border border-neutral-200 p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-200 pb-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-neutral-500">
              Global Website Header &amp; Metadata
            </p>
            <h3 className="text-xl font-serif font-semibold text-neutral-900 mt-1 flex items-center gap-2">
              <Globe className="w-5 h-5" />
              Competition Title, Logo, Dates &amp; Fee Display
            </h3>
            <p className="text-sm text-neutral-600 mt-1">
              Update the top notice bar, competition name, edition year, logo, and registration fee shown across the public site and portals.
            </p>
          </div>
          {canEditSiteSettings && (
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleResetHeader}
                className="inline-flex items-center gap-1.5 px-3 py-2 border border-neutral-300 text-xs font-medium text-neutral-700 hover:border-neutral-900"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset
              </button>
              <button
                type="button"
                onClick={handleSaveHeader}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-neutral-900 text-white text-xs font-medium uppercase tracking-wider hover:bg-neutral-800"
              >
                <Save className="w-3.5 h-3.5" />
                Save Header Details
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
              Competition Name
            </label>
            <input
              type="text"
              disabled={!canEditSiteSettings}
              value={headerDraft.competitionName}
              onChange={(e) =>
                setHeaderDraft({ ...headerDraft, competitionName: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-neutral-300 bg-white text-neutral-900"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
              Edition Year / Tag
            </label>
            <input
              type="text"
              disabled={!canEditSiteSettings}
              value={headerDraft.editionTag}
              onChange={(e) =>
                setHeaderDraft({ ...headerDraft, editionTag: e.target.value })
              }
              className="w-full px-3 py-2 text-sm font-mono border border-neutral-300 bg-white text-neutral-900"
            />
          </div>

          <div className="md:col-span-3">
            <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
              Header Tagline / Subtitle
            </label>
            <input
              type="text"
              disabled={!canEditSiteSettings}
              value={headerDraft.tagline}
              onChange={(e) =>
                setHeaderDraft({ ...headerDraft, tagline: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-neutral-300 bg-white text-neutral-900"
            />
          </div>

          <div className="md:col-span-3">
            <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
              Top Notice Bar (Dates &amp; Venues)
            </label>
            <input
              type="text"
              disabled={!canEditSiteSettings}
              value={headerDraft.topBannerText}
              onChange={(e) =>
                setHeaderDraft({ ...headerDraft, topBannerText: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-neutral-300 bg-white text-neutral-900"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
              Fee Display
            </label>
            <input
              type="text"
              disabled={!canEditSiteSettings}
              value={headerDraft.feeDisplay}
              onChange={(e) =>
                setHeaderDraft({ ...headerDraft, feeDisplay: e.target.value })
              }
              className="w-full px-3 py-2 text-sm font-mono border border-neutral-300 bg-white text-neutral-900"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
              Primary Timezone Label
            </label>
            <input
              type="text"
              disabled={!canEditSiteSettings}
              value={headerDraft.timezoneDisplay}
              onChange={(e) =>
                setHeaderDraft({ ...headerDraft, timezoneDisplay: e.target.value })
              }
              className="w-full px-3 py-2 text-sm font-mono border border-neutral-300 bg-white text-neutral-900"
            />
          </div>

          <div>
            <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
              Organising Committee Email
            </label>
            <input
              type="email"
              disabled={!canEditSiteSettings}
              value={headerDraft.contactEmail}
              onChange={(e) =>
                setHeaderDraft({ ...headerDraft, contactEmail: e.target.value })
              }
              className="w-full px-3 py-2 text-sm border border-neutral-300 bg-white text-neutral-900"
            />
          </div>

          {/* Logo URL / Upload */}
          <div className="md:col-span-3 flex flex-col sm:flex-row sm:items-end gap-4 pt-2 border-t border-neutral-100">
            <div className="flex-1">
              <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
                Logo Image URL or Data URI
              </label>
              <input
                type="text"
                disabled={!canEditSiteSettings}
                value={headerDraft.logoUrl}
                onChange={(e) =>
                  setHeaderDraft({ ...headerDraft, logoUrl: e.target.value })
                }
                className="w-full px-3 py-2 text-xs font-mono border border-neutral-300 bg-white text-neutral-900"
              />
            </div>
            {canEditSiteSettings && (
              <label className="inline-flex items-center justify-center gap-1.5 px-4 py-2 border border-neutral-900 text-xs font-medium text-neutral-900 hover:bg-neutral-900 hover:text-white cursor-pointer transition-colors">
                <Upload className="w-3.5 h-3.5" />
                Upload Logo Image
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleUploadLogo}
                />
              </label>
            )}
          </div>
        </div>
      </div>

      {/* Section 2: Primary Admin + 2 Admin Assistants Access Matrix */}
      <div className="bg-white border border-neutral-200 p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-200 pb-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-neutral-500">
              Admin Governance · 3 Seats Total
            </p>
            <h3 className="text-xl font-serif font-semibold text-neutral-900 mt-1 flex items-center gap-2">
              <Shield className="w-5 h-5" />
              Primary Admin &amp; Two Admin Assistants
            </h3>
            <p className="text-sm text-neutral-600 mt-1">
              The Primary Admin holds unrestricted access and configures custom permission toggles for Admin Assistant 1 and Admin Assistant 2.
            </p>
          </div>
          {!isPrimaryAdmin && (
            <div className="inline-flex items-center gap-2 px-3 py-2 border border-neutral-300 bg-neutral-50 text-xs text-neutral-700">
              <Lock className="w-3.5 h-3.5" />
              Switch to Primary Admin seat to modify assistant permissions.
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {adminSeats.map((seat) => {
            const isSeatPrimary = seat.id === 'primary';
            const isActiveSeat = seat.id === activeAdminSeat;

            return (
              <div
                key={seat.id}
                className={`border p-5 space-y-4 ${
                  isActiveSeat ? 'border-neutral-900 bg-neutral-50/40' : 'border-neutral-200 bg-white'
                }`}
              >
                <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-neutral-600">
                    {isSeatPrimary ? 'Seat 1 · Primary' : seat.id === 'assistant-1' ? 'Seat 2 · Assistant 1' : 'Seat 3 · Assistant 2'}
                  </span>
                  {isActiveSeat && (
                    <span className="px-2 py-0.5 bg-neutral-900 text-white text-[10px] font-mono uppercase">
                      Active Seat
                    </span>
                  )}
                </div>

                <div className="space-y-2.5">
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-neutral-500 mb-0.5">
                      Display Name
                    </label>
                    <input
                      type="text"
                      disabled={!isPrimaryAdmin}
                      value={seat.name}
                      onChange={(e) => updateSeatField(seat.id, 'name', e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs font-medium border border-neutral-300 bg-white text-neutral-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-neutral-500 mb-0.5">
                      Email
                    </label>
                    <input
                      type="email"
                      disabled={!isPrimaryAdmin}
                      value={seat.email}
                      onChange={(e) => updateSeatField(seat.id, 'email', e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 bg-white text-neutral-800"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-mono uppercase tracking-wider text-neutral-500 mb-0.5">
                      Role Title
                    </label>
                    <input
                      type="text"
                      disabled={!isPrimaryAdmin}
                      value={seat.roleTitle}
                      onChange={(e) => updateSeatField(seat.id, 'roleTitle', e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs border border-neutral-300 bg-white text-neutral-700"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-neutral-200 space-y-2">
                  <p className="text-[10px] font-mono uppercase tracking-widest text-neutral-500">
                    Module Permissions
                  </p>
                  {PERMISSION_KEYS.map((key) => {
                    const meta = ADMIN_PERMISSION_LABELS[key];
                    const enabled = isSeatPrimary ? true : Boolean(seat.permissions[key]);
                    return (
                      <label
                        key={key}
                        className={`flex items-start justify-between gap-2 p-2 border text-xs ${
                          enabled
                            ? 'border-neutral-300 bg-white text-neutral-900'
                            : 'border-neutral-200 bg-neutral-50 text-neutral-500'
                        } ${isPrimaryAdmin && !isSeatPrimary ? 'cursor-pointer' : ''}`}
                      >
                        <div>
                          <p className="font-medium leading-tight">{meta.label}</p>
                        </div>
                        <input
                          type="checkbox"
                          checked={enabled}
                          disabled={!isPrimaryAdmin || isSeatPrimary}
                          onChange={() => toggleSeatPermission(seat.id, key)}
                          className="mt-0.5 accent-neutral-900"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
