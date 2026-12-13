import React, { useState, useEffect, useMemo } from 'react';
import { Team, Arbitrator, CertificateRequest } from '../../types';
import {
  DocumentMeta,
  DocumentEngineConfig,
  getDocumentEngineConfig,
  saveDocumentEngineConfig,
  resetDocumentEngineConfig,
  generateConfirmationLetter,
  generateOfficialInvoice,
  generatePaymentReceipt,
  generateMalaysiaVisaLetter,
  generateConfigurableParticipationCertificate,
  printDocumentHtml,
} from '../../services/documentGenerator';
import {
  FileText,
  Receipt,
  CreditCard,
  Globe,
  Award,
  Printer,
  Download,
  Copy,
  Check,
  RefreshCw,
  Eye,
  Save,
  RotateCcw,
  Sliders,
  PenTool,
  Building2,
  Maximize2,
  FolderCheck,
  Send,
  CheckCircle2,
} from 'lucide-react';

export type DocumentCategory = 'letter' | 'invoice' | 'receipt' | 'visa' | 'certificate';

export interface DocumentSaveMetadata {
  category: DocumentCategory;
  docRef: string;
  amountReceivedHKD?: number;
}

interface DocumentSuiteConfiguratorProps {
  teams: Team[];
  arbitrators: Arbitrator[];
  layout?: 'split' | 'compact';
  certificateRequests?: CertificateRequest[];
  onReleaseCertificateMember?: (
    requestId: string,
    memberId: string,
    configOverride: DocumentEngineConfig
  ) => void;
  onReleaseCertificateBatch?: (
    requestId: string,
    configOverride: DocumentEngineConfig
  ) => void;
  onUpdateTeamDocument?: (
    teamId: string,
    docMeta: DocumentMeta,
    metadata?: DocumentSaveMetadata
  ) => void;
  onPreviewDoc?: (doc: DocumentMeta) => void;
}

type EditorSubTab = 'recipient' | 'copy' | 'letterhead';

const TEMPLATE_TOKENS = [
  '{{institution}}',
  '{{teamCode}}',
  '{{recipientName}}',
  '{{country}}',
  '{{feeHKD}}',
  '{{feeUSD}}',
  '{{dueDate}}',
  '{{visaDates}}',
];

function buildDefaultDelegatesText(team?: Team): string {
  if (!team || !team.oralists?.length) {
    return 'Delegate Name | Claimant Counsel | PASSPORT-ON-FILE';
  }
  return team.oralists
    .map(
      (o) =>
        `${o.name} | ${o.assignedSide} Counsel | ${o.passportNumber || 'PASSPORT-ON-FILE'}`
    )
    .join('\n');
}

export const DocumentSuiteConfigurator: React.FC<DocumentSuiteConfiguratorProps> = ({
  teams,
  layout = 'compact',
  certificateRequests = [],
  onReleaseCertificateMember,
  onReleaseCertificateBatch,
  onUpdateTeamDocument,
  onPreviewDoc,
}) => {
  const [activeCategory, setActiveCategory] = useState<DocumentCategory>('letter');
  const [editorSubTab, setEditorSubTab] = useState<EditorSubTab>('recipient');
  const [compactViewMode, setCompactViewMode] = useState<'edit' | 'preview'>('edit');
  const [selectedTeamId, setSelectedTeamId] = useState<string>(teams[0]?.id || '');

  // Persistent Global Document Engine Config (letterhead, signatories, body templates, fees, thresholds, certificates)
  const [config, setConfig] = useState<DocumentEngineConfig>(() => getDocumentEngineConfig());

  // Per-Document Recipient & Instance Fields
  const [docRef, setDocRef] = useState('');
  const [issueDate, setIssueDate] = useState(new Date().toLocaleDateString('en-GB'));
  const [recipientName, setRecipientName] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('');
  const [coachName, setCoachName] = useState('');
  const [teamCode, setTeamCode] = useState('');
  const [institution, setInstitution] = useState('');
  const [country, setCountry] = useState('');
  const [amountReceivedHKD, setAmountReceivedHKD] = useState<number>(780);
  const [transactionRef, setTransactionRef] = useState('BANK-LEDGER');
  const [delegatesList, setDelegatesList] = useState('');
  const [customClause, setCustomClause] = useState('');

  // Certificate-specific instance fields
  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [certMemberName, setCertMemberName] = useState('');
  const [certMemberRole, setCertMemberRole] = useState('Claimant Counsel');
  const [certStageLabel, setCertStageLabel] = useState('General Rounds Participant');

  // Transient button states
  const [copiedHtml, setCopiedHtml] = useState(false);
  const [defaultsSavedToast, setDefaultsSavedToast] = useState(false);
  const [vaultSavedToast, setVaultSavedToast] = useState(false);

  const selectedTeam = useMemo(
    () => teams.find((t) => t.id === selectedTeamId) || teams[0],
    [teams, selectedTeamId]
  );

  // Sync recipient fields whenever team changes
  const syncFromTeam = (team: Team | undefined, category: DocumentCategory) => {
    if (!team) return;
    setRecipientName(team.contactPersonName || team.coachName || 'Team Representative');
    setRecipientEmail(team.contactPersonEmail || team.coachEmail || '');
    setCoachName(team.coachName || '');
    setTeamCode(team.teamCode || 'AP-000');
    setInstitution(team.institution || '');
    setCountry(team.country || '');
    setAmountReceivedHKD(
      typeof team.amountReceivedHKD === 'number'
        ? team.amountReceivedHKD
        : team.paymentProof?.amountHKD
        ? Number(team.paymentProof.amountHKD)
        : config.invoiceFeeHKD
    );
    setTransactionRef(team.paymentProof?.transactionRef || 'BANK-LEDGER');
    setDelegatesList(buildDefaultDelegatesText(team));

    const firstMember = team.oralists?.[0];
    setSelectedMemberId(firstMember?.id || '');
    setCertMemberName(firstMember?.name || team.contactPersonName || 'Team Member');
    setCertMemberRole(
      firstMember?.assignedSide && firstMember.assignedSide !== 'Non-Arguing Member'
        ? `${firstMember.assignedSide} Counsel`
        : 'Team Member'
    );
    setCertStageLabel(team.highestStageReached || 'General Rounds Participant');

    if (category === 'letter') {
      setDocRef(team.confirmationLetterNumber || `CONF-2027-${team.teamCode}`);
    } else if (category === 'invoice') {
      setDocRef(team.invoiceNumber || `INV-2027-${team.teamCode}`);
    } else if (category === 'receipt') {
      setDocRef(team.paymentReceiptNumber || `REC-2027-${team.teamCode}`);
    } else if (category === 'visa') {
      setDocRef(`VISA-KL-2027-${team.teamCode}`);
    } else {
      const mSlug = firstMember?.id?.replace(/[^a-zA-Z0-9]/g, '').slice(-5).toUpperCase() || '001';
      setDocRef(`${config.certSerialPrefix || 'AIAC-APAC-2027-CERT'}-${team.teamCode}-${mSlug}`);
    }
  };

  useEffect(() => {
    if (!selectedTeamId && teams.length > 0) {
      setSelectedTeamId(teams[0].id);
    }
  }, [teams, selectedTeamId]);

  useEffect(() => {
    syncFromTeam(selectedTeam, activeCategory);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTeamId]);

  // Update reference prefix cleanly when switching document category
  useEffect(() => {
    if (!selectedTeam) return;
    const code = teamCode || selectedTeam.teamCode;
    if (activeCategory === 'letter') {
      setDocRef(selectedTeam.confirmationLetterNumber || `CONF-2027-${code}`);
    } else if (activeCategory === 'invoice') {
      setDocRef(selectedTeam.invoiceNumber || `INV-2027-${code}`);
    } else if (activeCategory === 'receipt') {
      setDocRef(selectedTeam.paymentReceiptNumber || `REC-2027-${code}`);
    } else if (activeCategory === 'visa') {
      setDocRef(`VISA-KL-2027-${code}`);
    } else {
      const mSlug = (selectedMemberId || '001').replace(/[^a-zA-Z0-9]/g, '').slice(-5).toUpperCase();
      setDocRef(`${config.certSerialPrefix || 'AIAC-APAC-2027-CERT'}-${code}-${mSlug}`);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeCategory, selectedMemberId]);

  const updateConfigField = <K extends keyof DocumentEngineConfig>(
    key: K,
    value: DocumentEngineConfig[K]
  ) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  // Build live DocumentMeta using the exact canonical documentGenerator engine
  const liveDocument: DocumentMeta = useMemo(() => {
    const baseTeam: Team = selectedTeam || {
      id: 'custom-team',
      teamCode: teamCode || 'AP-101',
      institution: institution || 'Participating University',
      country: country || 'International',
      coachName: coachName || 'Faculty Coach',
      contactPersonName: recipientName || 'Team Representative',
      contactPersonEmail: recipientEmail || 'delegate@university.edu',
      oralists: [],
      status: 'Confirmed',
      matchesPlayed: 0,
      wins: 0,
      losses: 0,
      totalOralScore: 0,
      averageOralScore: 0,
      averageScorePerArbitrator: 0,
    };

    const effectiveTeam: Team = {
      ...baseTeam,
      teamCode: teamCode || baseTeam.teamCode,
      institution: institution || baseTeam.institution,
      country: country || baseTeam.country,
      coachName: coachName || baseTeam.coachName,
      contactPersonName: recipientName || baseTeam.contactPersonName,
      contactPersonEmail: recipientEmail || baseTeam.contactPersonEmail,
      confirmationLetterNumber:
        activeCategory === 'letter' ? docRef || baseTeam.confirmationLetterNumber : baseTeam.confirmationLetterNumber,
      invoiceNumber:
        activeCategory === 'invoice' ? docRef || baseTeam.invoiceNumber : baseTeam.invoiceNumber,
      paymentReceiptNumber:
        activeCategory === 'receipt' ? docRef || baseTeam.paymentReceiptNumber : baseTeam.paymentReceiptNumber,
      amountReceivedHKD,
      paymentProof: {
        transactionRef: transactionRef || 'BANK-LEDGER',
        paymentMethod: baseTeam.paymentProof?.paymentMethod || 'Bank Wire / Telegraphic Transfer',
        amountHKD: amountReceivedHKD,
        paymentDate: baseTeam.paymentProof?.paymentDate || issueDate,
        payerName: baseTeam.paymentProof?.payerName || institution || baseTeam.institution,
        submittedAt: baseTeam.paymentProof?.submittedAt || issueDate,
      },
    };

    const effectiveConfig: DocumentEngineConfig = {
      ...config,
      defaultSpecialClause: customClause.trim() || config.defaultSpecialClause,
    };

    if (activeCategory === 'letter') {
      return generateConfirmationLetter(effectiveTeam, issueDate, effectiveConfig);
    }
    if (activeCategory === 'invoice') {
      return generateOfficialInvoice(effectiveTeam, issueDate, effectiveConfig);
    }
    if (activeCategory === 'receipt') {
      return generatePaymentReceipt(effectiveTeam, amountReceivedHKD, issueDate, effectiveConfig);
    }
    if (activeCategory === 'visa') {
      return generateMalaysiaVisaLetter(
        effectiveTeam,
        delegatesList,
        effectiveConfig,
        issueDate,
        docRef
      );
    }
    return generateConfigurableParticipationCertificate(
      effectiveTeam,
      {
        id: selectedMemberId || 'member-1',
        name: certMemberName || recipientName || 'Team Member',
        roleTitle: certMemberRole,
      },
      {
        memberRole: certMemberRole,
        stageLabel: certStageLabel,
        serialNumber: docRef,
        issueDate,
        configOverride: effectiveConfig,
      }
    );
  }, [
    selectedTeam,
    teamCode,
    institution,
    country,
    coachName,
    recipientName,
    recipientEmail,
    docRef,
    issueDate,
    amountReceivedHKD,
    transactionRef,
    delegatesList,
    customClause,
    config,
    activeCategory,
    selectedMemberId,
    certMemberName,
    certMemberRole,
    certStageLabel,
  ]);

  // Step B3 Receipt Tier helper
  const receiptTierStatus = useMemo(() => {
    const fullFee = config.invoiceFeeHKD || 780;
    const minShortfall = config.receiptShortfallMinHKD || 720;
    const shortfall = Math.max(0, fullFee - amountReceivedHKD);
    if (amountReceivedHKD >= fullFee) {
      return {
        tier: 1,
        label: `Tier 1: Paid in Full (HK$${amountReceivedHKD.toFixed(2)})`,
        classes: 'bg-emerald-50 text-emerald-900 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800',
      };
    }
    if (amountReceivedHKD >= minShortfall) {
      return {
        tier: 2,
        label: `Tier 2: Bank/PayPal Shortfall — HK$${shortfall.toFixed(2)} waived`,
        classes: 'bg-sky-50 text-sky-900 border-sky-300 dark:bg-sky-950/40 dark:text-sky-300 dark:border-sky-800',
      };
    }
    return {
      tier: 3,
      label: `Tier 3: Partial Payment — Balance Due HK$${shortfall.toFixed(2)}`,
      classes: 'bg-rose-50 text-rose-900 border-rose-300 dark:bg-rose-950/40 dark:text-rose-300 dark:border-rose-800',
    };
  }, [amountReceivedHKD, config.invoiceFeeHKD, config.receiptShortfallMinHKD]);

  const handleSaveDefaults = () => {
    saveDocumentEngineConfig(config);
    setDefaultsSavedToast(true);
    setTimeout(() => setDefaultsSavedToast(false), 2200);
  };

  const handleResetDefaults = () => {
    const fresh = resetDocumentEngineConfig();
    setConfig(fresh);
    setCustomClause('');
  };

  const handleApplyToTeamVault = () => {
    if (!selectedTeam) return;
    // Also persist current template config so team portal & future generations stay in sync
    saveDocumentEngineConfig(config);
    if (onUpdateTeamDocument) {
      onUpdateTeamDocument(selectedTeam.id, liveDocument, {
        category: activeCategory,
        docRef: liveDocument.docNumber || docRef,
        amountReceivedHKD: activeCategory === 'receipt' ? amountReceivedHKD : undefined,
      });
    }
    setVaultSavedToast(true);
    setTimeout(() => setVaultSavedToast(false), 2200);
  };

  const handlePrint = () => {
    printDocumentHtml(liveDocument.title, liveDocument.htmlContent);
  };

  const handleDownloadHtml = () => {
    const blob = new Blob(
      [
        `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>${liveDocument.title}</title></head><body style="margin:24px;background:#fff;color:#000;">${liveDocument.htmlContent}</body></html>`,
      ],
      { type: 'text/html' }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${liveDocument.docNumber || 'APVPM_2027_Document'}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyHtml = () => {
    navigator.clipboard.writeText(liveDocument.htmlContent);
    setCopiedHtml(true);
    setTimeout(() => setCopiedHtml(false), 2000);
  };

  const inputCls =
    'w-full px-2.5 py-1.5 text-xs border border-neutral-300 dark:border-neutral-700 rounded bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-black dark:focus:ring-white';
  const labelCls =
    'block text-[10px] font-mono uppercase tracking-wider text-neutral-500 dark:text-neutral-400 mb-1';

  const editorPanel = (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Sub-Tabs for Configuration Sections */}
      <div className="px-3 py-2 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/60 flex items-center gap-1">
        {(
          [
            { id: 'recipient', label: 'Recipient & Fields', icon: Sliders },
            { id: 'copy', label: 'Template Copy', icon: PenTool },
            { id: 'letterhead', label: 'Letterhead & Signatories', icon: Building2 },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const isActive = editorSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setEditorSubTab(tab.id)}
              className={`px-2.5 py-1.5 rounded text-[11px] font-mono transition-colors flex items-center gap-1.5 ${
                isActive
                  ? 'bg-black text-white dark:bg-white dark:text-black font-bold'
                  : 'text-neutral-600 dark:text-neutral-400 hover:bg-neutral-200 dark:hover:bg-neutral-800'
              }`}
            >
              <Icon className="w-3 h-3" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Scrollable Editor Form */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 text-xs">
        {editorSubTab === 'recipient' && (
          <>
            {/* Target Team Selector */}
            <div className="p-2.5 rounded-lg border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 space-y-2">
              <div className="flex items-center justify-between">
                <label className={labelCls + ' mb-0'}>Target Team Record</label>
                <button
                  onClick={() => syncFromTeam(selectedTeam, activeCategory)}
                  className="text-[10px] font-mono text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white flex items-center gap-1"
                  title="Reload fields from team record"
                >
                  <RefreshCw className="w-2.5 h-2.5" />
                  Sync Team
                </button>
              </div>
              <select
                value={selectedTeamId}
                onChange={(e) => setSelectedTeamId(e.target.value)}
                className={inputCls}
              >
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.teamCode} — {t.institution} ({t.country})
                  </option>
                ))}
              </select>
            </div>

            {/* Ref & Issue Date */}
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className={labelCls}>Document Ref No.</label>
                <input
                  type="text"
                  value={docRef}
                  onChange={(e) => setDocRef(e.target.value)}
                  className={inputCls + ' font-mono'}
                />
              </div>
              <div>
                <label className={labelCls}>Issue Date</label>
                <input
                  type="text"
                  value={issueDate}
                  onChange={(e) => setIssueDate(e.target.value)}
                  className={inputCls + ' font-mono'}
                />
              </div>
            </div>

            {/* Recipient Name & Team Code */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="col-span-2">
                <label className={labelCls}>Recipient / Contact Name</label>
                <input
                  type="text"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Team Code</label>
                <input
                  type="text"
                  value={teamCode}
                  onChange={(e) => setTeamCode(e.target.value)}
                  className={inputCls + ' font-mono'}
                />
              </div>
            </div>

            {/* Separate Institution & Country */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="col-span-2">
                <label className={labelCls}>University / Institution</label>
                <input
                  type="text"
                  value={institution}
                  onChange={(e) => setInstitution(e.target.value)}
                  className={inputCls}
                />
              </div>
              <div>
                <label className={labelCls}>Country</label>
                <input
                  type="text"
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            {/* Letter-specific fields */}
            {activeCategory === 'letter' && (
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className={labelCls}>Faculty Coach Name</label>
                  <input
                    type="text"
                    value={coachName}
                    onChange={(e) => setCoachName(e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Contact Email</label>
                  <input
                    type="text"
                    value={recipientEmail}
                    onChange={(e) => setRecipientEmail(e.target.value)}
                    className={inputCls + ' font-mono'}
                  />
                </div>
              </div>
            )}

            {/* Invoice-specific fields */}
            {activeCategory === 'invoice' && (
              <div className="space-y-2.5 pt-1 border-t border-neutral-200 dark:border-neutral-800">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className={labelCls}>Registration Fee (HKD)</label>
                    <input
                      type="number"
                      value={config.invoiceFeeHKD}
                      onChange={(e) => updateConfigField('invoiceFeeHKD', Number(e.target.value) || 0)}
                      className={inputCls + ' font-mono'}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>USD Equivalent</label>
                    <input
                      type="number"
                      value={config.invoiceFeeUSD}
                      onChange={(e) => updateConfigField('invoiceFeeUSD', Number(e.target.value) || 0)}
                      className={inputCls + ' font-mono'}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Payment Due Date / Deadline</label>
                  <input
                    type="text"
                    value={config.invoiceDueDateText}
                    onChange={(e) => updateConfigField('invoiceDueDateText', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Bank Wire / Telegraphic Transfer Details</label>
                  <textarea
                    rows={2}
                    value={config.bankWireDetails}
                    onChange={(e) => updateConfigField('bankWireDetails', e.target.value)}
                    className={inputCls + ' font-mono'}
                  />
                </div>
                <div>
                  <label className={labelCls}>PayPal Instructions</label>
                  <textarea
                    rows={2}
                    value={config.paypalInstructions}
                    onChange={(e) => updateConfigField('paypalInstructions', e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
            )}

            {/* Receipt-specific fields (Step B3 3-Tier Engine) */}
            {activeCategory === 'receipt' && (
              <div className="space-y-2.5 pt-1 border-t border-neutral-200 dark:border-neutral-800">
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className={labelCls}>Amount Received (HKD)</label>
                    <input
                      type="number"
                      value={amountReceivedHKD}
                      onChange={(e) => setAmountReceivedHKD(Number(e.target.value) || 0)}
                      className={inputCls + ' font-mono font-bold'}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Transaction / Wire Ref</label>
                    <input
                      type="text"
                      value={transactionRef}
                      onChange={(e) => setTransactionRef(e.target.value)}
                      className={inputCls + ' font-mono'}
                    />
                  </div>
                </div>

                {/* Quick 3-Tier Test Presets */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-mono text-neutral-500 uppercase">Quick Tier:</span>
                  <button
                    type="button"
                    onClick={() => setAmountReceivedHKD(config.invoiceFeeHKD)}
                    className="px-2 py-0.5 text-[10px] font-mono border border-neutral-300 dark:border-neutral-700 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  >
                    Full (HK${config.invoiceFeeHKD})
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAmountReceivedHKD(
                        Math.max(config.receiptShortfallMinHKD, config.invoiceFeeHKD - 35)
                      )
                    }
                    className="px-2 py-0.5 text-[10px] font-mono border border-neutral-300 dark:border-neutral-700 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  >
                    Bank Fee Shortfall
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setAmountReceivedHKD(Math.max(100, config.receiptShortfallMinHKD - 220))
                    }
                    className="px-2 py-0.5 text-[10px] font-mono border border-neutral-300 dark:border-neutral-700 rounded hover:bg-neutral-100 dark:hover:bg-neutral-800"
                  >
                    Partial Balance
                  </button>
                </div>

                {/* Live Step B3 Classification Banner */}
                <div className={`px-2.5 py-2 rounded border text-[11px] font-mono font-semibold ${receiptTierStatus.classes}`}>
                  {receiptTierStatus.label}
                </div>
              </div>
            )}

            {/* Visa-specific fields */}
            {activeCategory === 'visa' && (
              <div className="space-y-2.5 pt-1 border-t border-neutral-200 dark:border-neutral-800">
                <div>
                  <label className={labelCls}>Consular / Immigration Addressee</label>
                  <input
                    type="text"
                    value={config.visaAddressee}
                    onChange={(e) => updateConfigField('visaAddressee', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className={labelCls}>Elimination Event Dates</label>
                    <input
                      type="text"
                      value={config.visaEventDates}
                      onChange={(e) => updateConfigField('visaEventDates', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Host Venue Address</label>
                    <input
                      type="text"
                      value={config.visaVenueAddress}
                      onChange={(e) => updateConfigField('visaVenueAddress', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>
                    Accredited Delegates (Format: Full Name | Role | Passport No.)
                  </label>
                  <textarea
                    rows={4}
                    value={delegatesList}
                    onChange={(e) => setDelegatesList(e.target.value)}
                    className={inputCls + ' font-mono'}
                    placeholder="Full Name | Claimant Counsel | E1234567"
                  />
                </div>
              </div>
            )}

            {/* Certificate of Participation fields & Requests Release Queue */}
            {activeCategory === 'certificate' && (
              <div className="space-y-3 pt-1 border-t border-neutral-200 dark:border-neutral-800">
                <div>
                  <label className={labelCls}>Select Individual Team Member</label>
                  <select
                    value={selectedMemberId}
                    onChange={(e) => {
                      const mId = e.target.value;
                      setSelectedMemberId(mId);
                      const found = selectedTeam?.oralists?.find((o) => o.id === mId);
                      if (found) {
                        setCertMemberName(found.name);
                        setCertMemberRole(
                          found.assignedSide && found.assignedSide !== 'Non-Arguing Member'
                            ? `${found.assignedSide} Counsel`
                            : 'Team Member'
                        );
                      }
                    }}
                    className={inputCls}
                  >
                    {(selectedTeam?.oralists || []).map((o) => (
                      <option key={o.id} value={o.id}>
                        {o.name} ({o.assignedSide}) {o.email ? `· ${o.email}` : ''}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className={labelCls}>Member Full Name (On Certificate)</label>
                    <input
                      type="text"
                      value={certMemberName}
                      onChange={(e) => setCertMemberName(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Role / Title</label>
                    <input
                      type="text"
                      value={certMemberRole}
                      onChange={(e) => setCertMemberRole(e.target.value)}
                      className={inputCls}
                    />
                  </div>
                </div>

                <div>
                  <label className={labelCls}>Competition Stage / Distinction</label>
                  <input
                    type="text"
                    value={certStageLabel}
                    onChange={(e) => setCertStageLabel(e.target.value)}
                    placeholder="e.g., General Rounds Participant / Quarter-Finalist / Semi-Finalist"
                    className={inputCls}
                  />
                </div>

                {/* Integrated Post-Competition Certificate Requests Queue */}
                <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                      Team Certificate Requests Queue ({certificateRequests.length})
                    </span>
                  </div>

                  {certificateRequests.length === 0 ? (
                    <div className="p-3 border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/40 text-[11px] text-neutral-600">
                      No universities have submitted post-competition Certificate of Participation requests yet. Once unlocked in Awards &amp; Close-out (or via Admin override), team requests appear here for Batch or Per-Member release.
                    </div>
                  ) : (
                    <div className="space-y-2.5">
                      {certificateRequests.map((req) => {
                        const pendingCount = req.items.filter((i) => i.releaseStatus === 'Pending').length;
                        return (
                          <div
                            key={req.id}
                            className="p-2.5 border border-neutral-300 dark:border-neutral-700 bg-neutral-50 dark:bg-neutral-900/40 space-y-2"
                          >
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div>
                                <div className="font-semibold text-neutral-950 dark:text-white text-xs">
                                  {req.universityName}
                                </div>
                                <div className="text-[10px] font-mono text-neutral-500">
                                  Requested {req.requestedAt} · {req.status}
                                </div>
                              </div>
                              {pendingCount > 0 && onReleaseCertificateBatch && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    saveDocumentEngineConfig(config);
                                    onReleaseCertificateBatch(req.id, config);
                                  }}
                                  className="px-2.5 py-1 bg-neutral-950 text-white text-[10px] font-mono uppercase inline-flex items-center gap-1 hover:bg-neutral-800"
                                >
                                  <Send className="w-3 h-3" />
                                  <span>Batch Release ({pendingCount})</span>
                                </button>
                              )}
                            </div>

                            <div className="divide-y divide-neutral-200 dark:divide-neutral-800 border-t border-neutral-200 dark:border-neutral-800">
                              {req.items.map((item) => (
                                <div
                                  key={item.memberId}
                                  className="py-1.5 flex items-center justify-between gap-2 text-[11px]"
                                >
                                  <div className="min-w-0">
                                    <div className="font-medium text-neutral-900 dark:text-white truncate">
                                      {item.memberName}
                                    </div>
                                    <div className="text-[10px] font-mono text-neutral-500 truncate">
                                      {item.memberEmail} · {item.memberRole}
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    {item.releaseStatus === 'Released' ? (
                                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 border border-neutral-900 text-[10px] font-mono">
                                        <CheckCircle2 className="w-2.5 h-2.5" />
                                        Released
                                      </span>
                                    ) : (
                                      onReleaseCertificateMember && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            saveDocumentEngineConfig(config);
                                            onReleaseCertificateMember(req.id, item.memberId, config);
                                          }}
                                          className="px-2 py-0.5 border border-neutral-900 bg-white text-neutral-950 hover:bg-neutral-950 hover:text-white text-[10px] font-mono uppercase transition-colors"
                                        >
                                          Release
                                        </button>
                                      )
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Special Administrative Clause */}
            <div className="pt-1 border-t border-neutral-200 dark:border-neutral-800">
              <label className={labelCls}>Special Administrative Note / Addendum (Optional)</label>
              <textarea
                rows={2}
                value={customClause}
                onChange={(e) => setCustomClause(e.target.value)}
                placeholder="Add a waiver notice, special seating directive, or custom administrative remark..."
                className={inputCls}
              />
            </div>
          </>
        )}

        {editorSubTab === 'copy' && (
          <div className="space-y-3">
            {/* Variable tokens reference */}
            {activeCategory === 'letter' && (
              <div className="p-2.5 rounded border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50">
                <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 mb-1.5">
                  Supported Dynamic Merge Fields
                </div>
                <div className="flex flex-wrap gap-1">
                  {TEMPLATE_TOKENS.map((tok) => (
                    <code
                      key={tok}
                      className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-white dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200"
                    >
                      {tok}
                    </code>
                  ))}
                </div>
              </div>
            )}

            {activeCategory === 'letter' && (
              <>
                <div>
                  <label className={labelCls}>Subject Line</label>
                  <input
                    type="text"
                    value={config.letterSubject}
                    onChange={(e) => updateConfigField('letterSubject', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Opening Confirmation Paragraph</label>
                  <textarea
                    rows={3}
                    value={config.letterIntroParagraph}
                    onChange={(e) => updateConfigField('letterIntroParagraph', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>General Rounds & Rules Paragraph</label>
                  <textarea
                    rows={3}
                    value={config.letterRoundsParagraph}
                    onChange={(e) => updateConfigField('letterRoundsParagraph', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Procedural Milestones (One bullet per line)</label>
                  <textarea
                    rows={4}
                    value={config.letterMilestonesText}
                    onChange={(e) => updateConfigField('letterMilestonesText', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Closing Paragraph</label>
                  <textarea
                    rows={2}
                    value={config.letterClosingParagraph}
                    onChange={(e) => updateConfigField('letterClosingParagraph', e.target.value)}
                    className={inputCls}
                  />
                </div>
              </>
            )}

            {activeCategory === 'invoice' && (
              <>
                <div>
                  <label className={labelCls}>Invoice Heading</label>
                  <input
                    type="text"
                    value={config.invoiceHeading}
                    onChange={(e) => updateConfigField('invoiceHeading', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Line Item Title</label>
                  <input
                    type="text"
                    value={config.invoiceLineItemTitle}
                    onChange={(e) => updateConfigField('invoiceLineItemTitle', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Line Item Description</label>
                  <textarea
                    rows={3}
                    value={config.invoiceLineItemDescription}
                    onChange={(e) => updateConfigField('invoiceLineItemDescription', e.target.value)}
                    className={inputCls}
                  />
                </div>
              </>
            )}

            {activeCategory === 'receipt' && (
              <>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className={labelCls}>Tier 1 Full Fee Threshold (HKD)</label>
                    <input
                      type="number"
                      value={config.receiptFullThresholdHKD}
                      onChange={(e) =>
                        updateConfigField('receiptFullThresholdHKD', Number(e.target.value) || 0)
                      }
                      className={inputCls + ' font-mono'}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Tier 2 Min Bank-Shortfall (HKD)</label>
                    <input
                      type="number"
                      value={config.receiptShortfallMinHKD}
                      onChange={(e) =>
                        updateConfigField('receiptShortfallMinHKD', Number(e.target.value) || 0)
                      }
                      className={inputCls + ' font-mono'}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Tier 1 Copy (Paid in Full)</label>
                  <textarea
                    rows={3}
                    value={config.receiptTier1Message}
                    onChange={(e) => updateConfigField('receiptTier1Message', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Tier 2 Copy (Bank/PayPal Shortfall Waived)</label>
                  <textarea
                    rows={3}
                    value={config.receiptTier2Message}
                    onChange={(e) => updateConfigField('receiptTier2Message', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Tier 3 Copy (Partial Payment — Balance Due)</label>
                  <textarea
                    rows={3}
                    value={config.receiptTier3Message}
                    onChange={(e) => updateConfigField('receiptTier3Message', e.target.value)}
                    className={inputCls}
                  />
                </div>
              </>
            )}

            {activeCategory === 'visa' && (
              <>
                <div>
                  <label className={labelCls}>Visa Letter Subject Line</label>
                  <input
                    type="text"
                    value={config.visaSubject}
                    onChange={(e) => updateConfigField('visaSubject', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Visa Closing &amp; Request Paragraph</label>
                  <textarea
                    rows={4}
                    value={config.visaClosingParagraph}
                    onChange={(e) => updateConfigField('visaClosingParagraph', e.target.value)}
                    className={inputCls}
                  />
                </div>
              </>
            )}

            {activeCategory === 'certificate' && (
              <>
                <div className="p-2.5 rounded border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900/50">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-500 mb-1.5">
                    Certificate Merge Fields
                  </div>
                  <div className="flex flex-wrap gap-1">
                    {[
                      '{{memberName}}',
                      '{{institution}}',
                      '{{country}}',
                      '{{memberRole}}',
                      '{{stageReached}}',
                      '{{eventDates}}',
                    ].map((tok) => (
                      <code
                        key={tok}
                        className="px-1.5 py-0.5 text-[10px] font-mono rounded bg-white dark:bg-neutral-950 border border-neutral-300 dark:border-neutral-700 text-neutral-800 dark:text-neutral-200"
                      >
                        {tok}
                      </code>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className={labelCls}>Certificate Heading</label>
                    <input
                      type="text"
                      value={config.certHeading}
                      onChange={(e) => updateConfigField('certHeading', e.target.value)}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className={labelCls}>Serial Number Prefix</label>
                    <input
                      type="text"
                      value={config.certSerialPrefix}
                      onChange={(e) => updateConfigField('certSerialPrefix', e.target.value)}
                      className={inputCls + ' font-mono'}
                    />
                  </div>
                </div>
                <div>
                  <label className={labelCls}>Subheading</label>
                  <input
                    type="text"
                    value={config.certSubheading}
                    onChange={(e) => updateConfigField('certSubheading', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Opening Preamble</label>
                  <input
                    type="text"
                    value={config.certPreamble}
                    onChange={(e) => updateConfigField('certPreamble', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Citation Body Text</label>
                  <textarea
                    rows={4}
                    value={config.certBodyText}
                    onChange={(e) => updateConfigField('certBodyText', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Competition Event Dates Line</label>
                  <input
                    type="text"
                    value={config.certEventDates}
                    onChange={(e) => updateConfigField('certEventDates', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Certificate Footer Citation</label>
                  <input
                    type="text"
                    value={config.certFooterNote}
                    onChange={(e) => updateConfigField('certFooterNote', e.target.value)}
                    className={inputCls}
                  />
                </div>
              </>
            )}
          </div>
        )}

        {editorSubTab === 'letterhead' && (
          <div className="space-y-3">
            <div>
              <label className={labelCls}>Organization / Competition Title</label>
              <input
                type="text"
                value={config.organizationTitle}
                onChange={(e) => updateConfigField('organizationTitle', e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className={labelCls}>Letterhead Subtitle & Co-Organiser</label>
              <input
                type="text"
                value={config.organizationSubtitle}
                onChange={(e) => updateConfigField('organizationSubtitle', e.target.value)}
                className={inputCls}
              />
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className={labelCls}>Official Website</label>
                <input
                  type="text"
                  value={config.websiteUrl}
                  onChange={(e) => updateConfigField('websiteUrl', e.target.value)}
                  className={inputCls + ' font-mono'}
                />
              </div>
              <div>
                <label className={labelCls}>Secretariat Email</label>
                <input
                  type="text"
                  value={config.contactEmail}
                  onChange={(e) => updateConfigField('contactEmail', e.target.value)}
                  className={inputCls + ' font-mono'}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className={labelCls}>Timezone & Rules Tag</label>
                <input
                  type="text"
                  value={config.timezoneAndRules}
                  onChange={(e) => updateConfigField('timezoneAndRules', e.target.value)}
                  className={inputCls + ' font-mono'}
                />
              </div>
              <div>
                <label className={labelCls}>Footer Motto</label>
                <input
                  type="text"
                  value={config.motto}
                  onChange={(e) => updateConfigField('motto', e.target.value)}
                  className={inputCls}
                />
              </div>
            </div>

            {/* 3 Signatories */}
            <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800 space-y-2.5">
              <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-neutral-700 dark:text-neutral-300">
                Authorised Signatories Block
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelCls}>Signatory 1 Name</label>
                  <input
                    type="text"
                    value={config.signatory1Name}
                    onChange={(e) => updateConfigField('signatory1Name', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Signatory 1 Title</label>
                  <input
                    type="text"
                    value={config.signatory1Title}
                    onChange={(e) => updateConfigField('signatory1Title', e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelCls}>Signatory 2 Name</label>
                  <input
                    type="text"
                    value={config.signatory2Name}
                    onChange={(e) => updateConfigField('signatory2Name', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Signatory 2 Title</label>
                  <input
                    type="text"
                    value={config.signatory2Title}
                    onChange={(e) => updateConfigField('signatory2Title', e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className={labelCls}>Signatory 3 Name</label>
                  <input
                    type="text"
                    value={config.signatory3Name}
                    onChange={(e) => updateConfigField('signatory3Name', e.target.value)}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className={labelCls}>Signatory 3 Title</label>
                  <input
                    type="text"
                    value={config.signatory3Title}
                    onChange={(e) => updateConfigField('signatory3Title', e.target.value)}
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            <div className="pt-2 border-t border-neutral-200 dark:border-neutral-800">
              <label className={labelCls}>Default Global Addendum Clause</label>
              <textarea
                rows={2}
                value={config.defaultSpecialClause}
                onChange={(e) => updateConfigField('defaultSpecialClause', e.target.value)}
                placeholder="Appears automatically on all generated documents unless overridden..."
                className={inputCls}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const livePreviewPanel = (
    <div className="flex flex-col h-full bg-neutral-100 dark:bg-neutral-900 overflow-hidden">
      <div className="px-3.5 py-2 border-b border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[10px] font-mono uppercase tracking-wider text-neutral-500">
            Live Document Preview
          </div>
          <div className="text-xs font-bold text-neutral-900 dark:text-white truncate">
            {liveDocument.title} · <span className="font-mono font-normal">{liveDocument.docNumber}</span>
          </div>
        </div>
        {onPreviewDoc && (
          <button
            onClick={() => onPreviewDoc(liveDocument)}
            className="px-2 py-1 rounded border border-neutral-300 dark:border-neutral-700 text-[11px] font-mono hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-1 shrink-0"
            title="Open Full Screen Preview Modal"
          >
            <Maximize2 className="w-3 h-3" />
            <span>Expand</span>
          </button>
        )}
      </div>
      <div className="flex-1 overflow-y-auto p-4 sm:p-5">
        <div
          className="bg-white text-black shadow-md border border-neutral-300 mx-auto max-w-[820px] rounded-xs overflow-hidden"
          dangerouslySetInnerHTML={{ __html: liveDocument.htmlContent }}
        />
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-full bg-white dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100">
      {/* Top Engine Header */}
      <div className="px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2 bg-neutral-50 dark:bg-neutral-900/60">
        <div className="flex items-center gap-2">
          <FileText className="w-4 h-4 text-black dark:text-white" />
          <span className="font-bold text-xs uppercase tracking-wider font-mono">
            Document Suite Engine
          </span>
          <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-black text-white dark:bg-white dark:text-black font-semibold">
            APVPM 2027
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handleSaveDefaults}
            className="px-2.5 py-1 rounded text-[11px] font-mono font-semibold border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-1 transition-colors"
            title="Persist letterhead, signatories, fees, and copy as global defaults"
          >
            {defaultsSavedToast ? (
              <Check className="w-3 h-3 text-emerald-600" />
            ) : (
              <Save className="w-3 h-3" />
            )}
            <span>{defaultsSavedToast ? 'Defaults Saved' : 'Save Defaults'}</span>
          </button>
          <button
            onClick={handleResetDefaults}
            className="px-2 py-1 rounded text-[11px] font-mono text-neutral-600 dark:text-neutral-400 hover:text-black dark:hover:text-white hover:bg-neutral-200 dark:hover:bg-neutral-800 flex items-center gap-1 transition-colors"
            title="Restore official 2027 APVPM handbook defaults"
          >
            <RotateCcw className="w-3 h-3" />
            <span className="hidden sm:inline">Reset</span>
          </button>
        </div>
      </div>

      {/* 5 Document Category Switcher */}
      <div className="px-3 py-2 border-b border-neutral-200 dark:border-neutral-800 flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-neutral-950">
        <div className="grid grid-cols-5 gap-1 flex-1 max-w-2xl">
          {(
            [
              { id: 'letter', label: 'Letter', icon: FileText },
              { id: 'invoice', label: 'Invoice', icon: CreditCard },
              { id: 'receipt', label: 'Receipt', icon: Receipt },
              { id: 'visa', label: 'Visa Letter', icon: Globe },
              { id: 'certificate', label: 'Certificate', icon: Award },
            ] as const
          ).map((cat) => {
            const Icon = cat.icon;
            const active = activeCategory === cat.id;
            const pendingCertCount =
              cat.id === 'certificate'
                ? certificateRequests.reduce(
                    (sum, r) =>
                      sum + r.items.filter((item) => item.releaseStatus === 'Pending').length,
                    0
                  )
                : 0;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`py-1.5 px-2 text-[11px] font-mono rounded border transition-colors flex items-center justify-center gap-1 ${
                  active
                    ? 'bg-black text-white dark:bg-white dark:text-black border-black dark:border-white font-bold'
                    : 'bg-neutral-50 dark:bg-neutral-900 border-neutral-200 dark:border-neutral-800 text-neutral-600 dark:text-neutral-400 hover:border-neutral-400'
                }`}
              >
                <Icon className="w-3 h-3 shrink-0" />
                <span className="truncate">{cat.label}</span>
                {pendingCertCount > 0 && (
                  <span
                    className={`px-1 text-[9px] font-bold ${
                      active ? 'bg-white text-black' : 'bg-black text-white'
                    }`}
                  >
                    {pendingCertCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Compact Rail View Switcher */}
        {layout === 'compact' && (
          <div className="flex items-center rounded border border-neutral-300 dark:border-neutral-700 overflow-hidden text-[11px] font-mono">
            <button
              onClick={() => setCompactViewMode('edit')}
              className={`px-2.5 py-1 transition-colors ${
                compactViewMode === 'edit'
                  ? 'bg-black text-white dark:bg-white dark:text-black font-bold'
                  : 'bg-white dark:bg-neutral-950 text-neutral-600 dark:text-neutral-400'
              }`}
            >
              Edit
            </button>
            <button
              onClick={() => setCompactViewMode('preview')}
              className={`px-2.5 py-1 transition-colors flex items-center gap-1 ${
                compactViewMode === 'preview'
                  ? 'bg-black text-white dark:bg-white dark:text-black font-bold'
                  : 'bg-white dark:bg-neutral-950 text-neutral-600 dark:text-neutral-400'
              }`}
            >
              <Eye className="w-3 h-3" />
              Preview
            </button>
          </div>
        )}
      </div>

      {/* Main Content Area: Split View (Full Tab) or Toggle View (Right Rail) */}
      <div className="flex-1 min-h-0 overflow-hidden">
        {layout === 'split' ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 h-full">
            <div className="lg:col-span-5 h-full border-b lg:border-b-0 lg:border-r border-neutral-200 dark:border-neutral-800 overflow-hidden">
              {editorPanel}
            </div>
            <div className="lg:col-span-7 h-full overflow-hidden">{livePreviewPanel}</div>
          </div>
        ) : compactViewMode === 'edit' ? (
          editorPanel
        ) : (
          livePreviewPanel
        )}
      </div>

      {/* Persistent Action Footer */}
      <div className="px-3.5 py-2.5 border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-neutral-900 flex flex-wrap items-center justify-between gap-2">
        <button
          onClick={handleApplyToTeamVault}
          disabled={!selectedTeam}
          className="px-3.5 py-2 rounded-lg text-xs font-bold bg-black hover:bg-neutral-800 text-white dark:bg-white dark:text-black dark:hover:bg-neutral-200 disabled:opacity-50 transition-colors flex items-center gap-1.5"
        >
          {vaultSavedToast ? (
            <Check className="w-3.5 h-3.5 text-emerald-400 dark:text-emerald-600" />
          ) : (
            <FolderCheck className="w-3.5 h-3.5" />
          )}
          <span>{vaultSavedToast ? 'Saved to Team Vault' : 'Apply & Save to Team Vault'}</span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            onClick={handlePrint}
            className="px-2.5 py-1.5 rounded-lg text-xs font-mono font-semibold border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-1.5 transition-colors"
            title="Print or Save as PDF"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / PDF</span>
          </button>

          <button
            onClick={handleDownloadHtml}
            className="px-2.5 py-1.5 rounded-lg text-xs font-mono border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-1.5 transition-colors"
            title="Download Standalone HTML"
          >
            <Download className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">HTML</span>
          </button>

          <button
            onClick={handleCopyHtml}
            className="px-2.5 py-1.5 rounded-lg text-xs font-mono border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-950 hover:bg-neutral-100 dark:hover:bg-neutral-800 flex items-center gap-1 transition-colors"
            title="Copy Generated HTML"
          >
            {copiedHtml ? (
              <Check className="w-3.5 h-3.5 text-emerald-600" />
            ) : (
              <Copy className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">{copiedHtml ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
