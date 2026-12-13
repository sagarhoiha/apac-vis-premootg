/**
 * Asia Pacific Vis Pre-Moot Official Document Generation Engine
 * 10 Official Handbook Document Templates & Step B3 3-Tier Receipt Engine
 * Aligned with 2027 APAC Vis Pre-Moot Handbook (Chairs: Director Example One & Director Example Two)
 */

import { Team, Oralist, ArbitratorProfile, Arbitrator } from '../types';

export interface DocumentMeta {
  title: string;
  documentType?:
    | 'Confirmation Letter'
    | 'Invoice'
    | 'Receipt (Paid in Full)'
    | 'Receipt (Bank/PayPal Fee Shortfall)'
    | 'Partial Receipt & Balance Due'
    | 'Payment Receipt'
    | 'Visa Support Letter'
    | 'Arbitrator KL Attendance Letter'
    | 'Team Stage & Participation Certificate'
    | 'Confidential Team Score Report'
    | 'Certificate of Appreciation'
    | 'Certificate'
    | 'Individual Attendance Letter';
  docNumber?: string;
  serialNumber?: string;
  date: string;
  recipientName?: string;
  recipientInstitution?: string;
  htmlContent: string;
}

export interface DocumentEngineConfig {
  // Global Letterhead & Branding
  organizationTitle: string;
  organizationSubtitle: string;
  contactEmail: string;
  websiteUrl: string;
  timezoneAndRules: string;
  motto: string;

  // Signatories
  signatory1Name: string;
  signatory1Title: string;
  signatory2Name: string;
  signatory2Title: string;
  signatory3Name: string;
  signatory3Title: string;

  // Confirmation Letter (Step B2)
  letterSubject: string;
  letterIntroParagraph: string;
  letterRoundsParagraph: string;
  letterMilestonesText: string;
  letterClosingParagraph: string;

  // Official Invoice (Step B2)
  invoiceHeading: string;
  invoiceFeeHKD: number;
  invoiceFeeUSD: number;
  invoiceDueDateText: string;
  invoiceLineItemTitle: string;
  invoiceLineItemDescription: string;
  bankWireDetails: string;
  paypalInstructions: string;

  // Payment Receipt (Step B3 3-Tier)
  receiptFullThresholdHKD: number;
  receiptShortfallMinHKD: number;
  receiptTier1Message: string;
  receiptTier2Message: string;
  receiptTier3Message: string;

  // Malaysia Visa Support Letter (Step C10)
  visaAddressee: string;
  visaSubject: string;
  visaEventDates: string;
  visaVenueAddress: string;
  visaClosingParagraph: string;

  // Certificate of Participation (Post-Competition Document Suite Module)
  certHeading: string;
  certSubheading: string;
  certPreamble: string;
  certBodyText: string;
  certEventDates: string;
  certSerialPrefix: string;
  certFooterNote: string;

  // Global Special Clause
  defaultSpecialClause: string;
}

const DOC_ENGINE_STORAGE_KEY = 'apac_vis_doc_engine_config_v1';

export const DEFAULT_DOC_ENGINE_CONFIG: DocumentEngineConfig = {
  organizationTitle: '6th AIAC Asia Pacific Vis Pre-Moot 2027',
  organizationSubtitle:
    'Co-Organised by APVPM & Asian International Arbitration Centre (AIAC) • Bangunan Sulaiman, Kuala Lumpur',
  contactEmail: 'secretariat@example.com',
  websiteUrl: 'www.apacvispremoot.com',
  timezoneAndRules: 'UTC+8 • CISG & ICDR Rules',
  motto: '“Arbitration for All” — Diversity, Dignity, and Unity',

  signatory1Name: 'Director Example One',
  signatory1Title: 'Co-Director & Founder, Organising Committee',
  signatory2Name: 'Director Example Two',
  signatory2Title: 'Co-Director & Founder, Organising Committee',
  signatory3Name: 'AIAC Directorate',
  signatory3Title: 'Bangunan Sulaiman, Kuala Lumpur',

  letterSubject: 'OFFICIAL CONFIRMATION OF ADMISSION • GENERAL ROUNDS (STEP B2)',
  letterIntroParagraph:
    'The Organising Committee of the 6th AIAC Asia Pacific Vis Pre-Moot 2027 is pleased to confirm that the registration application submitted by {{institution}} (Team Code: {{teamCode}}) has been officially reviewed and approved under Rule 11.',
  letterRoundsParagraph:
    'Your delegation will compete across four preliminary general round hearings conducted virtually under the ICDR International Arbitration Rules and the CISG on 30–31 January and 6–7 February 2027.',
  letterMilestonesText:
    '• Remit the non-refundable registration fee of HK${{feeHKD}} (US${{feeUSD}}) per Official Invoice INV-2027-{{teamCode}} before {{dueDate}}.\n• Step C1 Roster Freeze: Finalize registered oralist passport names for certificates by 19 December 2026 (Rule 28).\n• Top 32 ranked teams qualify for the in-person Elimination Rounds at AIAC Kuala Lumpur ({{visaDates}}).',
  letterClosingParagraph:
    'We warmly welcome your delegation to the AIAC APAC Vis Pre-Moot community and look forward to an engaging competition.',

  invoiceHeading: 'OFFICIAL INVOICE (STEP B2)',
  invoiceFeeHKD: 780,
  invoiceFeeUSD: 100,
  invoiceDueDateText: 'Saturday, 19 December 2026 at 23:30 (UTC+8)',
  invoiceLineItemTitle: '6th AIAC Asia Pacific Vis Pre-Moot 2027 Team Registration Fee (Rule 14)',
  invoiceLineItemDescription:
    'Four General Round Hearings, Arbitral Tribunal Bench, Session Management & APAC Learning Centre Accreditation. Non-refundable; team bears bank or PayPal charges.',
  bankWireDetails:
    'Standard Chartered Bank (Hong Kong) Limited | SWIFT: SCBLHKHHXXX | Branch: 003 | A/C: 000-0-555000-0 (placeholder, not a real account)',
  paypalInstructions:
    'Teams wishing to remit via PayPal may request a direct payment link at secretariat@example.com.',

  receiptFullThresholdHKD: 780,
  receiptShortfallMinHKD: 720,
  receiptTier1Message:
    'The Organising Committee acknowledges with thanks the receipt of your registration fee in full. Your delegation is fully accredited with active access to the APAC Learning Centre, Hearing Schedule, and Zoom Chamber links.',
  receiptTier2Message:
    'In accordance with Step B3 of the Official Handbook, the minor shortfall has been recorded as an international bank/PayPal transfer charge. Your registration is marked PAID and your full Team Portal & Learning Centre access is unlocked.',
  receiptTier3Message:
    'We acknowledge receipt of a partial remittance below the Step B3 threshold. Please remit the remaining balance and upload the supplementary remittance slip to unlock your Hearing Schedule and Learning Centre credentials.',

  visaAddressee: 'HIGH COMMISSION OF MALAYSIA / IMMIGRATION DEPARTMENT OF MALAYSIA',
  visaSubject: 'VISA FACILITATION SUPPORT LETTER • IN-PERSON ELIMINATION ROUNDS (KUALA LUMPUR)',
  visaEventDates: '1 to 5 March 2027',
  visaVenueAddress:
    'Asian International Arbitration Centre (AIAC), Bangunan Sulaiman, Jalan Sultan Hishamuddin, 50000 Kuala Lumpur, Malaysia',
  visaClosingParagraph:
    'During their stay in Kuala Lumpur, the delegates will attend oral hearings governed by the CISG and ICDR Rules, international arbitral symposia, and moot proceedings at AIAC headquarters. We respectfully request that all necessary visa considerations, entry permits, and courtesies be extended to them.',

  certHeading: 'CERTIFICATE OF PARTICIPATION',
  certSubheading: '6th AIAC Asia Pacific Vis Pre-Moot 2027',
  certPreamble: 'This is to formally certify that',
  certBodyText:
    'participated as an accredited {{memberRole}} representing {{institution}} ({{country}}) in the 6th AIAC Asia Pacific Vis Pre-Moot 2027, reaching the stage of {{stageReached}} across proceedings governed by the CISG and ICDR International Arbitration Rules ({{eventDates}}).',
  certEventDates:
    'Online General Rounds: 30–31 Jan & 6–7 Feb 2027 · Elimination Rounds at AIAC Kuala Lumpur: 1–5 March 2027',
  certSerialPrefix: 'AIAC-APAC-2027-CERT',
  certFooterNote:
    'Issued in accordance with Rules 28 & 52 of the Official AIAC APAC Vis Pre-Moot Rules.',

  defaultSpecialClause: '',
};

export function getDocumentEngineConfig(): DocumentEngineConfig {
  try {
    const saved = localStorage.getItem(DOC_ENGINE_STORAGE_KEY);
    if (saved) {
      return { ...DEFAULT_DOC_ENGINE_CONFIG, ...JSON.parse(saved) };
    }
  } catch {
    // fallback to defaults
  }
  return { ...DEFAULT_DOC_ENGINE_CONFIG };
}

export function saveDocumentEngineConfig(config: DocumentEngineConfig): void {
  try {
    localStorage.setItem(DOC_ENGINE_STORAGE_KEY, JSON.stringify(config));
  } catch {
    // ignore storage errors
  }
}

export function resetDocumentEngineConfig(): DocumentEngineConfig {
  try {
    localStorage.removeItem(DOC_ENGINE_STORAGE_KEY);
  } catch {
    // ignore
  }
  return { ...DEFAULT_DOC_ENGINE_CONFIG };
}

export function escapeHtml(input: string): string {
  return String(input ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function interpolateTemplateVars(
  text: string,
  vars: Record<string, string | number>
): string {
  return text.replace(/\{\{(\w+)\}\}/g, (_, key) =>
    vars[key] !== undefined ? String(vars[key]) : `{{${key}}}`
  );
}

/**
 * Safe iframe-based print/PDF trigger (works reliably inside sandboxed iframes without window.open popups)
 */
export function printDocumentHtml(title: string, htmlContent: string): void {
  const iframe = window.document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  window.document.body.appendChild(iframe);

  const iframeDoc = iframe.contentWindow?.document;
  if (!iframeDoc) {
    window.document.body.removeChild(iframe);
    window.print();
    return;
  }

  iframeDoc.open();
  iframeDoc.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>${title}</title>
        <style>
          body { margin: 24px; font-family: 'Georgia', 'Times New Roman', serif; color: #000; background: #fff; }
          @media print {
            body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          }
        </style>
      </head>
      <body>
        ${htmlContent}
      </body>
    </html>
  `);
  iframeDoc.close();

  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => {
        if (iframe.parentNode) {
          iframe.parentNode.removeChild(iframe);
        }
      }, 1500);
    }
  }, 250);
}

export function buildLetterheadHtml(
  cfg: DocumentEngineConfig,
  refNo?: string,
  dateStr?: string
): string {
  return `
<div style="border-bottom: 2px solid #000; padding-bottom: 14px; margin-bottom: 22px; display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; font-family: 'Georgia', serif;">
  <div>
    <div style="font-size: 19px; font-weight: bold; color: #000; letter-spacing: 0.6px; text-transform: uppercase;">${cfg.organizationTitle}</div>
    <div style="font-size: 11px; color: #404040; margin-top: 3px;">${cfg.organizationSubtitle}</div>
    <div style="font-size: 10px; color: #525252; font-family: 'Courier New', monospace; margin-top: 4px;">${cfg.websiteUrl} &bull; ${cfg.contactEmail}</div>
  </div>
  <div style="text-align: right; font-size: 10px; color: #262626; font-family: 'Courier New', monospace; white-space: nowrap;">
    ${refNo ? `<div><strong>REF:</strong> ${refNo}</div>` : ''}
    ${dateStr ? `<div><strong>DATE:</strong> ${dateStr}</div>` : ''}
    <div style="color: #525252; margin-top: 2px;">${cfg.timezoneAndRules}</div>
  </div>
</div>`;
}

export function buildSignatureFooterHtml(
  cfg: DocumentEngineConfig,
  customClause?: string
): string {
  const effectiveClause = customClause?.trim() || cfg.defaultSpecialClause?.trim();
  return `
<div style="margin-top: 32px; border-top: 1px solid #000; padding-top: 16px; font-family: 'Georgia', serif; color: #000;">
  ${
    effectiveClause
      ? `<div style="margin-bottom: 16px; padding: 10px; border: 1px dashed #404040; background: #fafafa; font-size: 11px; font-style: italic;"><strong>Special Administrative Note:</strong> ${effectiveClause}</div>`
      : ''
  }
  <div style="display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; font-size: 11px;">
    <div>
      <strong>${cfg.signatory1Name}</strong><br/>
      <span style="color: #525252; font-size: 10px;">${cfg.signatory1Title}</span>
    </div>
    <div>
      <strong>${cfg.signatory2Name}</strong><br/>
      <span style="color: #525252; font-size: 10px;">${cfg.signatory2Title}</span>
    </div>
    <div style="text-align: right;">
      <strong>${cfg.signatory3Name}</strong><br/>
      <span style="color: #525252; font-size: 10px;">${cfg.signatory3Title}</span>
    </div>
  </div>
  <div style="margin-top: 12px; font-size: 10px; color: #525252; text-align: center; font-style: italic;">
    ${cfg.motto}
  </div>
</div>`;
}

const LETTERHEAD_HTML = buildLetterheadHtml(DEFAULT_DOC_ENGINE_CONFIG);
const SIGNATURE_FOOTER_HTML = buildSignatureFooterHtml(DEFAULT_DOC_ENGINE_CONFIG);

// 1. STEP B2: CONFIRMATION LETTER
export function generateConfirmationLetter(
  team: Team,
  customDate?: string,
  configOverride?: Partial<DocumentEngineConfig>
): DocumentMeta {
  const cfg: DocumentEngineConfig = { ...getDocumentEngineConfig(), ...configOverride };
  const serial = team.confirmationLetterNumber || `CONF-2027-${team.teamCode}`;
  const dateStr = customDate || team.invoiceIssuedAt || new Date().toLocaleDateString('en-GB');
  const displayInst =
    team.visDivisionTag && team.visDivisionTag !== 'Standard'
      ? `${team.institution} (${team.visDivisionTag})`
      : team.institution;

  const vars = {
    institution: displayInst,
    teamCode: team.teamCode,
    recipientName: team.contactPersonName,
    country: team.country,
    feeHKD: cfg.invoiceFeeHKD.toFixed(2),
    feeUSD: cfg.invoiceFeeUSD.toFixed(2),
    dueDate: cfg.invoiceDueDateText,
    visaDates: cfg.visaEventDates,
  };

  const milestonesHtml = interpolateTemplateVars(cfg.letterMilestonesText, vars)
    .split('\n')
    .filter(Boolean)
    .map((line) => `<div style="margin-top: 4px;">${line}</div>`)
    .join('');

  const html = `
  <div style="font-family: 'Georgia', serif; color: #000; line-height: 1.65; font-size: 13px; max-width: 800px; margin: auto; padding: 24px; background: #fff;">
    ${buildLetterheadHtml(cfg, serial, dateStr)}
    <div style="display: flex; justify-content: space-between; margin-bottom: 18px; font-size: 12px;">
      <div>
        <strong>TO:</strong> ${team.contactPersonName}<br/>
        <strong>INSTITUTION:</strong> ${displayInst} (${team.country})<br/>
        <strong>COACH:</strong> ${team.coachName}
      </div>
      <div style="text-align: right; font-family: 'Courier New', monospace; font-size: 11px;">
        <strong>TEAM CODE:</strong> <span style="font-size: 13px; font-weight: bold;">${team.teamCode}</span><br/>
        <strong>CONTACT:</strong> ${team.contactPersonEmail}
      </div>
    </div>
    <div style="font-size: 13px; font-weight: bold; text-decoration: underline; margin: 18px 0; text-transform: uppercase;">
      ${cfg.letterSubject}
    </div>
    <p>Dear ${team.contactPersonName} and Delegation of <strong>${displayInst}</strong>,</p>
    <p>${interpolateTemplateVars(cfg.letterIntroParagraph, vars)}</p>
    <p>${interpolateTemplateVars(cfg.letterRoundsParagraph, vars)}</p>
    <div style="border: 1px solid #000; padding: 12px; margin: 16px 0; font-size: 12px; background: #fafafa;">
      <strong>Next Procedural Milestones:</strong>
      ${milestonesHtml}
    </div>
    ${
      team.oralists?.length
        ? `<div style="background: #fafafa; border-left: 3px solid #000; padding: 10px 14px; margin: 14px 0; font-size: 12px;">
            <strong>Provisionally Registered Advocates:</strong>
            <ul style="margin: 6px 0 0 16px; padding: 0;">
              ${team.oralists.map((o) => `<li>${o.name} (${o.assignedSide} Counsel)</li>`).join('')}
            </ul>
          </div>`
        : ''
    }
    <p>${interpolateTemplateVars(cfg.letterClosingParagraph, vars)}</p>
    ${buildSignatureFooterHtml(cfg)}
  </div>`;

  return {
    title: `Confirmation Letter - ${team.teamCode}`,
    documentType: 'Confirmation Letter',
    docNumber: serial,
    serialNumber: serial,
    date: dateStr,
    recipientName: team.contactPersonName,
    recipientInstitution: displayInst,
    htmlContent: html,
  };
}

// 2. STEP B2: OFFICIAL INVOICE (HK$780 / US$100)
export function generateOfficialInvoice(
  team: Team,
  customDate?: string,
  configOverride?: Partial<DocumentEngineConfig>
): DocumentMeta {
  const cfg: DocumentEngineConfig = { ...getDocumentEngineConfig(), ...configOverride };
  const serial = team.invoiceNumber || `INV-2027-${team.teamCode}`;
  const dateStr = customDate || team.invoiceIssuedAt || new Date().toLocaleDateString('en-GB');

  const html = `
  <div style="font-family: 'Georgia', serif; color: #000; line-height: 1.6; font-size: 13px; max-width: 800px; margin: auto; padding: 24px; background: #fff;">
    ${buildLetterheadHtml(cfg, serial, dateStr)}
    <div style="display: flex; justify-content: space-between; margin-bottom: 18px;">
      <div style="font-size: 12px;">
        <span style="font-size: 17px; font-weight: bold; color: #000;">${cfg.invoiceHeading}</span><br/>
        <strong>BILLED TO:</strong> ${team.institution} (${team.country})<br/>
        <strong>ATTN:</strong> ${team.contactPersonName} &bull; <strong>CODE:</strong> <code>${team.teamCode}</code>
      </div>
      <div style="text-align: right; font-family: 'Courier New', monospace; font-size: 11px;">
        <strong>INVOICE NO:</strong> ${serial}<br/>
        <strong>PAYMENT DUE:</strong> ${cfg.invoiceDueDateText}<br/>
        <strong>STATUS:</strong> PENDING REMITTANCE
      </div>
    </div>
    <table style="width: 100%; border-collapse: collapse; margin: 18px 0; font-size: 12px; border: 1px solid #000;">
      <thead>
        <tr style="background: #000; color: #fff;">
          <th style="padding: 10px; text-align: left;">Item Description</th>
          <th style="padding: 10px; text-align: center;">USD Equivalent</th>
          <th style="padding: 10px; text-align: right;">Amount Due (HKD)</th>
        </tr>
      </thead>
      <tbody>
        <tr style="border-bottom: 1px solid #ccc;">
          <td style="padding: 12px;">
            <strong>${cfg.invoiceLineItemTitle}</strong><br/>
            <span style="font-size: 11px; color: #525252;">${cfg.invoiceLineItemDescription}</span>
          </td>
          <td style="padding: 12px; text-align: center; font-family: monospace;">US$${cfg.invoiceFeeUSD.toFixed(2)}</td>
          <td style="padding: 12px; text-align: right; font-weight: bold; font-family: monospace;">HK$${cfg.invoiceFeeHKD.toFixed(2)}</td>
        </tr>
        <tr>
          <td colspan="2" style="padding: 10px; text-align: right; font-weight: bold;">TOTAL PAYABLE:</td>
          <td style="padding: 10px; text-align: right; font-weight: bold; font-size: 14px; font-family: monospace;">HK$${cfg.invoiceFeeHKD.toFixed(2)} (US$${cfg.invoiceFeeUSD.toFixed(2)})</td>
        </tr>
      </tbody>
    </table>
    <div style="border: 1px solid #000; padding: 12px; font-size: 11px; background: #fafafa;">
      <strong>WIRE &amp; REMITTANCE INSTRUCTIONS (Rules 11 &amp; 14):</strong><br/>
      &bull; <strong>Bank Wire / Telegraphic Transfer:</strong> ${cfg.bankWireDetails}<br/>
      &bull; <strong>Mandatory Reference:</strong> Remittance slip must explicitly state <code>AIAC APAC Vis Pre-Moot - ${team.teamCode}</code>.<br/>
      &bull; <strong>PayPal Option:</strong> ${cfg.paypalInstructions}
    </div>
    ${buildSignatureFooterHtml(cfg)}
  </div>`;

  return {
    title: `Official Invoice - ${team.teamCode}`,
    documentType: 'Invoice',
    docNumber: serial,
    serialNumber: serial,
    date: dateStr,
    recipientName: team.contactPersonName,
    recipientInstitution: team.institution,
    htmlContent: html,
  };
}

// 3. STEP B3: HANDBOOK 3-TIER PAYMENT RECEIPT GENERATOR
export function generatePaymentReceipt(
  team: Team,
  amountReceivedHKD?: number,
  customDate?: string,
  configOverride?: Partial<DocumentEngineConfig>
): DocumentMeta {
  const cfg: DocumentEngineConfig = { ...getDocumentEngineConfig(), ...configOverride };
  const fullFee = cfg.invoiceFeeHKD || 780;
  const minShortfallTier = cfg.receiptShortfallMinHKD || 720;

  const actualAmount =
    typeof amountReceivedHKD === 'number'
      ? amountReceivedHKD
      : typeof team.amountReceivedHKD === 'number'
      ? team.amountReceivedHKD
      : team.paymentProof?.amountHKD
      ? Number(team.paymentProof.amountHKD)
      : fullFee;

  const serial = team.paymentReceiptNumber || `REC-2027-${team.teamCode}`;
  const dateStr = customDate || team.paymentVerifiedAt || new Date().toLocaleDateString('en-GB');

  const isTier1Full = actualAmount >= fullFee;
  const isTier2BankShortfall = actualAmount >= minShortfallTier && actualAmount < fullFee;
  const shortfall = Math.max(0, fullFee - actualAmount);

  let badgeColor = '#047857';
  let bgColor = '#f0fdf4';
  let statusHeading = `STEP B3: PAID IN FULL (HK$${fullFee.toFixed(2)})`;
  let bodyMessage = `
    <p>${cfg.receiptTier1Message}</p>
    <div style="background: #f0fdf4; border-left: 4px solid #16a34a; padding: 12px; margin: 14px 0; font-size: 12px;">
      <strong>Full Portal &amp; Learning Centre Unlocked:</strong><br/>
      &bull; APAC Learning Centre &amp; Pre-Moot Webinars: Unlocked in Team Portal.<br/>
      &bull; Hearing Schedule &amp; Zoom Chamber Links: Active.
    </div>`;
  let docType: DocumentMeta['documentType'] = 'Receipt (Paid in Full)';

  if (isTier2BankShortfall) {
    badgeColor = '#0369a1';
    bgColor = '#f0f9ff';
    statusHeading = `STEP B3: PAID — BANK / PAYPAL CHARGE RECORDED (Shortfall: HK$${shortfall.toFixed(2)})`;
    bodyMessage = `
      <p>${cfg.receiptTier2Message}</p>
      <div style="background: #f0f9ff; border-left: 4px solid #0284c7; padding: 12px; margin: 14px 0; font-size: 12px;">
        <strong>Full Portal &amp; Learning Centre Unlocked:</strong><br/>
        &bull; Received HK$${actualAmount.toFixed(2)} against HK$${fullFee.toFixed(2)} (HK$${shortfall.toFixed(2)} recorded as transfer charge).
      </div>`;
    docType = 'Receipt (Bank/PayPal Fee Shortfall)';
  } else if (!isTier1Full && !isTier2BankShortfall) {
    badgeColor = '#b91c1c';
    bgColor = '#fef2f2';
    statusHeading = `STEP B3: PARTIAL PAYMENT RECEIVED — BALANCE STILL DUE: HK$${shortfall.toFixed(2)}`;
    bodyMessage = `
      <p>${cfg.receiptTier3Message}</p>
      <div style="background: #fef2f2; border-left: 4px solid #dc2626; padding: 12px; margin: 14px 0; font-size: 12px;">
        <strong>Action Required to Unlock Portal:</strong><br/>
        &bull; Remaining balance of <strong>HK$${shortfall.toFixed(2)}</strong> must be remitted and verified before hearing links are released.
      </div>`;
    docType = 'Partial Receipt & Balance Due';
  }

  const html = `
  <div style="font-family: 'Georgia', serif; color: #000; line-height: 1.6; font-size: 13px; max-width: 800px; margin: auto; padding: 24px; background: #fff;">
    ${buildLetterheadHtml(cfg, serial, dateStr)}
    <div style="display: flex; justify-content: space-between; margin-bottom: 16px; font-size: 12px;">
      <div>
        <span style="font-size: 16px; font-weight: bold; color: #000;">OFFICIAL PAYMENT RECEIPT</span><br/>
        <strong>PAYER:</strong> ${team.institution} (${team.country})<br/>
        <strong>REPRESENTATIVE:</strong> ${team.contactPersonName}
      </div>
      <div style="text-align: right; font-family: 'Courier New', monospace; font-size: 11px;">
        <strong>RECEIPT NO:</strong> ${serial}<br/>
        <strong>TEAM CODE:</strong> ${team.teamCode}<br/>
        <strong>TX REF:</strong> ${team.paymentProof?.transactionRef || 'BANK-LEDGER'}
      </div>
    </div>
    <div style="background: ${bgColor}; border: 2px solid #000; padding: 14px; text-align: center; margin: 16px 0;">
      <div style="font-size: 11px; font-weight: bold; font-family: 'Courier New', monospace; color: ${badgeColor}; letter-spacing: 0.5px;">${statusHeading}</div>
      <div style="font-size: 22px; font-weight: bold; font-family: 'Courier New', monospace; color: #000; margin-top: 6px;">
        Received: HK$${actualAmount.toFixed(2)} / Invoiced: HK$${fullFee.toFixed(2)}
      </div>
    </div>
    ${bodyMessage}
    ${buildSignatureFooterHtml(cfg)}
  </div>`;

  return {
    title: `${docType} - ${team.teamCode}`,
    documentType: docType,
    docNumber: serial,
    serialNumber: serial,
    date: dateStr,
    recipientName: team.contactPersonName,
    recipientInstitution: team.institution,
    htmlContent: html,
  };
}

// 4. STEP C10: MALAYSIAN VISA SUPPORT LETTER (WITH NAMES & PASSPORT NUMBERS)
export function generateMalaysiaVisaLetter(
  team: Team,
  attendeeList?: string,
  configOverride?: Partial<DocumentEngineConfig>,
  customDate?: string,
  customSerial?: string
): DocumentMeta {
  const cfg: DocumentEngineConfig = { ...getDocumentEngineConfig(), ...configOverride };
  const serial = customSerial?.trim() || `VISA-KL-2027-${team.teamCode}`;
  const dateStr = customDate?.trim() || new Date().toLocaleDateString('en-GB');

  const rowsHtml = attendeeList
    ? attendeeList
        .split('\n')
        .filter(Boolean)
        .map((line) => {
          const parts = line.split('|');
          if (parts.length >= 2) {
            return `
              <tr style="border-bottom: 1px solid #ccc;">
                <td style="padding: 8px; font-weight: bold;">${parts[0]?.trim()}</td>
                <td style="padding: 8px;">${parts[1]?.trim()}</td>
                <td style="padding: 8px; font-family: monospace;">${parts[2]?.trim() || 'PASSPORT-ON-FILE'}</td>
              </tr>`;
          }
          return `
            <tr style="border-bottom: 1px solid #ccc;">
              <td style="padding: 8px; font-weight: bold;">${line.split('(')[0]?.trim() || line}</td>
              <td style="padding: 8px;">Accredited Delegate</td>
              <td style="padding: 8px; font-family: monospace;">${line.includes('Passport') ? line.slice(line.indexOf('Passport')) : 'PASSPORT-ON-FILE'}</td>
            </tr>`;
        })
        .join('')
    : team.oralists
        .map(
          (o) => `
        <tr style="border-bottom: 1px solid #ccc;">
          <td style="padding: 8px; font-weight: bold;">${o.name}</td>
          <td style="padding: 8px;">${o.assignedSide} Counsel</td>
          <td style="padding: 8px; font-family: monospace;">${o.passportNumber || 'PASSPORT-ON-FILE'}</td>
        </tr>
      `
        )
        .join('');

  const html = `
  <div style="font-family: 'Georgia', serif; color: #000; line-height: 1.65; font-size: 13px; max-width: 800px; margin: auto; padding: 24px; background: #fff;">
    ${buildLetterheadHtml(cfg, serial, dateStr)}
    <div style="margin-bottom: 16px; font-size: 12px;">
      <strong>TO:</strong> ${cfg.visaAddressee}<br/>
      <strong>IN RE:</strong> ACCREDITED PARTICIPANTS &bull; ${team.institution} (${team.country})
    </div>
    <div style="font-weight: bold; text-decoration: underline; margin: 14px 0; text-transform: uppercase;">
      ${cfg.visaSubject} (${cfg.visaEventDates})
    </div>
    <p>This letter certifies that the following academic delegation representing <strong>${team.institution}</strong> (${team.country}, Team Code: <code>${team.teamCode}</code>) is officially invited to participate in the in-person Elimination Rounds of the <strong>${cfg.organizationTitle}</strong>, hosted at the <strong>${cfg.visaVenueAddress}</strong> from <strong>${cfg.visaEventDates}</strong>:</p>
    <table style="width: 100%; border-collapse: collapse; margin: 16px 0; font-size: 12px; border: 1px solid #000;">
      <thead>
        <tr style="background: #000; color: #fff;">
          <th style="padding: 8px; text-align: left;">Full Name (As on Passport)</th>
          <th style="padding: 8px; text-align: left;">Role in Delegation</th>
          <th style="padding: 8px; text-align: left;">Passport Number</th>
        </tr>
      </thead>
      <tbody>
        ${rowsHtml}
      </tbody>
    </table>
    <p>${cfg.visaClosingParagraph}</p>
    ${buildSignatureFooterHtml(cfg)}
  </div>`;

  return {
    title: `Malaysia Visa Support Letter - ${team.teamCode}`,
    documentType: 'Visa Support Letter',
    docNumber: serial,
    serialNumber: serial,
    date: dateStr,
    recipientName: team.contactPersonName,
    recipientInstitution: team.institution,
    htmlContent: html,
  };
}

// Alias for backwards compatibility
export const generateVisaLetter = generateMalaysiaVisaLetter;

// 5. STEP E5: IN-PERSON ARBITRATOR KL ATTENDANCE CONFIRMATION LETTER
export function generateArbitratorKLLetter(arb: Arbitrator | ArbitratorProfile): DocumentMeta {
  const cfg = getDocumentEngineConfig();
  const serial = `ARB-KL-2027-${arb.id}`;
  const dateStr = new Date().toLocaleDateString('en-GB');
  const name = (arb as ArbitratorProfile).fullName || (arb as Arbitrator).name;
  const pass = (arb as ArbitratorProfile).passportNumberForKL || (arb as Arbitrator).passportNumberForKL || 'ON-FILE';
  const occupation = (arb as ArbitratorProfile).primaryOccupation || (arb as Arbitrator).title;

  const html = `
  <div style="font-family: 'Georgia', serif; color: #1e293b; line-height: 1.6; font-size: 13px; max-width: 800px; margin: auto; padding: 20px;">
    ${buildLetterheadHtml(cfg, serial, dateStr)}
    <p><strong>Date:</strong> ${dateStr} | <strong>Ref:</strong> ${serial}</p>
    <p><strong>Arbitrator:</strong> ${name} | <strong>Passport No:</strong> ${pass}</p>
    <div style="font-weight: bold; text-decoration: underline; margin: 14px 0;">
      STEP E5 — CONFIRMATION OF IN-PERSON ARBITRATOR APPOINTMENT (KUALA LUMPUR, ${cfg.visaEventDates.toUpperCase()})
    </div>
    <p>We are honoured to confirm your appointment to sit in person on three-member arbitral tribunals during the Elimination Rounds of the ${cfg.organizationTitle}, held from <strong>${cfg.visaEventDates}</strong> at the <strong>${cfg.visaVenueAddress}</strong>.</p>
    <p>As a sitting tribunal member, your bench appointments include presiding over arguments governed by the CISG and ICDR Rules, deliberating on oralist scoresheets, and rendering tribunal feedback.</p>
    ${buildSignatureFooterHtml(cfg)}
  </div>`;

  return {
    title: `Arbitrator KL Attendance Letter - ${name}`,
    documentType: 'Arbitrator KL Attendance Letter',
    docNumber: serial,
    serialNumber: serial,
    date: dateStr,
    recipientName: name,
    recipientInstitution: occupation,
    htmlContent: html,
  };
}

// 6 & 7. STEP F3: CONFIGURABLE CERTIFICATE OF PARTICIPATION (DOCUMENT SUITE MODULE)
export function generateConfigurableParticipationCertificate(
  team: Team,
  member: { id: string; name: string; email?: string; assignedSide?: string; roleTitle?: string },
  options?: {
    stageLabel?: string;
    memberRole?: string;
    serialNumber?: string;
    issueDate?: string;
    configOverride?: Partial<DocumentEngineConfig>;
  }
): DocumentMeta {
  const cfg: DocumentEngineConfig = { ...getDocumentEngineConfig(), ...options?.configOverride };
  const dateStr = options?.issueDate?.trim() || new Date().toLocaleDateString('en-GB');
  const memberSlug = member.id.replace(/[^a-zA-Z0-9]/g, '').slice(-5).toUpperCase() || '001';
  const serial =
    options?.serialNumber?.trim() ||
    `${cfg.certSerialPrefix || 'AIAC-APAC-2027-CERT'}-${team.teamCode}-${memberSlug}`;

  const memberRole =
    options?.memberRole?.trim() ||
    member.roleTitle?.trim() ||
    (member.assignedSide && member.assignedSide !== 'Non-Arguing Member'
      ? `${member.assignedSide} Counsel`
      : 'Team Member');

  const stageReached =
    options?.stageLabel?.trim() || team.highestStageReached || 'General Rounds Participant';

  const vars = {
    memberName: escapeHtml(member.name),
    institution: escapeHtml(team.institution),
    country: escapeHtml(team.country),
    teamCode: escapeHtml(team.teamCode),
    memberRole: escapeHtml(memberRole),
    stageReached: escapeHtml(stageReached),
    eventDates: escapeHtml(cfg.certEventDates),
  };

  const renderedBody = interpolateTemplateVars(escapeHtml(cfg.certBodyText), vars);

  const html = `
  <div style="font-family: 'Georgia', 'Times New Roman', serif; color: #0a0a0a; background: #ffffff; max-width: 820px; margin: auto; padding: 28px; border: 4px double #0a0a0a;">
    <div style="border: 1px solid #262626; padding: 28px 32px; background: #ffffff;">
      ${buildLetterheadHtml(cfg, serial, dateStr)}
      <div style="text-align: center; padding: 14px 0 8px 0;">
        <div style="font-family: 'Courier New', monospace; font-size: 10px; letter-spacing: 2.5px; text-transform: uppercase; color: #525252;">
          ${escapeHtml(cfg.certSubheading)}
        </div>
        <div style="font-size: 26px; font-weight: bold; letter-spacing: 1.5px; text-transform: uppercase; color: #0a0a0a; margin-top: 8px;">
          ${escapeHtml(cfg.certHeading)}
        </div>
        <div style="width: 72px; height: 2px; background: #0a0a0a; margin: 14px auto;"></div>
        <div style="font-size: 12px; font-style: italic; color: #404040; margin-top: 12px;">
          ${escapeHtml(cfg.certPreamble)}
        </div>
        <div style="font-size: 28px; font-weight: bold; color: #0a0a0a; margin: 14px 0 6px 0; letter-spacing: 0.3px;">
          ${escapeHtml(member.name)}
        </div>
        <div style="font-size: 13px; color: #262626; margin-bottom: 14px;">
          <strong>${escapeHtml(team.institution)}</strong> &bull; ${escapeHtml(team.country)}
        </div>
        <div style="display: inline-block; border: 1px solid #0a0a0a; padding: 5px 14px; font-family: 'Courier New', monospace; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; margin-bottom: 16px;">
          ${escapeHtml(memberRole)} &bull; ${escapeHtml(stageReached)}
        </div>
        <p style="font-size: 12.5px; line-height: 1.75; color: #262626; max-width: 620px; margin: 0 auto 14px auto;">
          ${renderedBody}
        </p>
        ${
          cfg.certFooterNote?.trim()
            ? `<div style="font-family: 'Courier New', monospace; font-size: 10px; color: #525252; margin-top: 8px;">${escapeHtml(cfg.certFooterNote)}</div>`
            : ''
        }
      </div>
      ${buildSignatureFooterHtml(cfg)}
    </div>
  </div>`;

  return {
    title: `Certificate of Participation - ${member.name}`,
    documentType: 'Team Stage & Participation Certificate',
    docNumber: serial,
    serialNumber: serial,
    date: dateStr,
    recipientName: member.name,
    recipientInstitution: team.institution,
    htmlContent: html,
  };
}

export function generateTeamMemberCertificate(
  team: Team,
  member: Oralist,
  certificateCategory: 'Participation' | 'Stage Reached' | 'Award / Honourable Mention' = 'Participation',
  awardTitle?: string
): DocumentMeta {
  return generateConfigurableParticipationCertificate(team, member, {
    stageLabel: awardTitle || team.highestStageReached || `${certificateCategory} — General Rounds`,
  });
}

// Backwards compatibility alias
export const generateOralistCertificate = (oralist: Oralist, team: Team): DocumentMeta => {
  return generateConfigurableParticipationCertificate(team, oralist);
};

// 8. STEP F4: CONFIDENTIAL TEAM RANKING & INDIVIDUAL ORALIST AVERAGES (SENT TO THAT TEAM ONLY)
export function generateConfidentialTeamScoreReport(team: Team, totalTeams: number = 8): DocumentMeta {
  const serial = `SCORE-F4-2027-${team.teamCode}`;
  const dateStr = '5 May 2027';

  const html = `
  <div style="font-family: 'Georgia', serif; color: #1e293b; line-height: 1.6; font-size: 13px; max-width: 800px; margin: auto; padding: 20px;">
    ${LETTERHEAD_HTML}
    <div style="background: #fef3c7; border: 1px solid #f59e0b; padding: 10px; font-size: 11px; font-weight: bold; color: #92400e; text-align: center;">
      STEP F4 — STRICTLY CONFIDENTIAL TO ${team.institution.toUpperCase()} ONLY (RULE 39)
    </div>
    <h3 style="margin-top: 16px;">Post-Moot Performance Summary — Team ${team.teamCode}</h3>
    <p>In accordance with Rule 39, teams are ranked by their <strong>average score per arbitrator</strong> across the four General Round hearings:</p>
    <ul>
      <li><strong>General Round Rank:</strong> #${team.rank || 1} of ${totalTeams} Teams</li>
      <li><strong>Average Score Per Arbitrator:</strong> ${(team.averageScorePerArbitrator || 0).toFixed(2)} / 200.00</li>
      <li><strong>Highest Stage Reached:</strong> ${team.highestStageReached || 'General Rounds'}</li>
    </ul>
    <h4>Individual Oralist Average Scores (Scale: 50 to 100 per Appendix 1):</h4>
    <table style="width: 100%; border-collapse: collapse; font-size: 12px; margin-top: 8px;">
      <thead>
        <tr style="background: #0f172a; color: white;">
          <th style="padding: 8px; text-align: left;">Oralist Name</th>
          <th style="padding: 8px; text-align: center;">Hearings (C / R)</th>
          <th style="padding: 8px; text-align: right;">Average Score</th>
        </tr>
      </thead>
      <tbody>
        ${team.oralists.map(o => `
          <tr style="border-bottom: 1px solid #e2e8f0;">
            <td style="padding: 8px;">${o.name}</td>
            <td style="padding: 8px; text-align: center;">${o.hearingsArguedAsClaimant || (o as any).arguedClaimantCount || 0}C / ${o.hearingsArguedAsRespondent || (o as any).arguedRespondentCount || 0}R</td>
            <td style="padding: 8px; text-align: right; font-weight: bold;">${(o.averageScore || 0).toFixed(2)} / 100</td>
          </tr>`).join('')}
      </tbody>
    </table>
    ${SIGNATURE_FOOTER_HTML}
  </div>`;

  return {
    title: `Confidential Score Sheet (Step F4) - ${team.teamCode}`,
    documentType: 'Confidential Team Score Report',
    docNumber: serial,
    serialNumber: serial,
    date: dateStr,
    recipientName: team.contactPersonName,
    recipientInstitution: team.institution,
    htmlContent: html,
  };
}

// 9. STEPS F5 & F7: CERTIFICATES OF APPRECIATION (ARBITRATORS & STUDENT VOLUNTEERS)
export function generateAppreciationCertificate(
  recipientName: string,
  roleLabel: 'Arbitrator' | 'Student Volunteer (Session Manager)',
  stageWorked: 'General Rounds (Online)' | 'Elimination Rounds (AIAC Kuala Lumpur)' | 'Both General & Elimination Rounds' = 'General Rounds (Online)'
): DocumentMeta {
  const serial = `APPREC-2027-${roleLabel.slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`;

  const html = `
  <div style="font-family: 'Georgia', serif; border: 5px solid #0f172a; padding: 32px; text-align: center; max-width: 800px; margin: auto; background: #fffdf9;">
    ${LETTERHEAD_HTML}
    <div style="font-size: 12px; color: #b45309; font-weight: bold; text-transform: uppercase;">
      Certificate of Appreciation (${roleLabel.includes('Arbitrator') ? 'Step F5' : 'Step F7'})
    </div>
    <div style="font-size: 26px; font-weight: bold; margin: 16px 0; color: #0f172a;">${recipientName}</div>
    <p style="font-size: 13px; color: #334155; max-width: 600px; margin: auto;">
      In grateful recognition of your distinguished service as an <strong>${roleLabel}</strong> during the <strong>${stageWorked}</strong> of the 6th AIAC Asia Pacific Vis Pre-Moot 2027.
    </p>
    ${SIGNATURE_FOOTER_HTML}
  </div>`;

  return {
    title: `Certificate of Appreciation - ${recipientName}`,
    documentType: 'Certificate of Appreciation',
    docNumber: serial,
    serialNumber: serial,
    date: '5 May 2027',
    recipientName,
    recipientInstitution: stageWorked,
    htmlContent: html,
  };
}

// 10. STEP F6: INDIVIDUAL TEAM MEMBER ATTENDANCE CONFIRMATION LETTER
export function generateIndividualAttendanceLetter(team: Team, member: Oralist): DocumentMeta {
  const serial = `ATTEND-F6-2027-${team.teamCode}-${member.id}`;
  const dateStr = new Date().toLocaleDateString('en-GB');

  const html = `
  <div style="font-family: 'Georgia', serif; color: #1e293b; line-height: 1.6; font-size: 13px; max-width: 800px; margin: auto; padding: 20px;">
    ${LETTERHEAD_HTML}
    <p><strong>Date:</strong> ${dateStr} | <strong>Ref:</strong> ${serial}</p>
    <div style="font-weight: bold; text-decoration: underline; margin: 16px 0;">
      STEP F6 — OFFICIAL CONFIRMATION OF ATTENDANCE FOR INDIVIDUAL TEAM MEMBER
    </div>
    <p>This is to certify that <strong>${member.name}</strong> participated as an accredited member of the delegation representing <strong>${team.institution}</strong> (Team Code: <code>${team.teamCode}</code>) in the 2027 AIAC APAC Vis Pre-Moot.</p>
    <p>The moot was held virtually across international chambers and in-person at the Asian International Arbitration Centre (AIAC) in Kuala Lumpur, Malaysia, with proceedings conducted pursuant to the ICDR Rules and the CISG.</p>
    ${SIGNATURE_FOOTER_HTML}
  </div>`;

  return {
    title: `Individual Attendance Letter - ${member.name}`,
    documentType: 'Individual Attendance Letter',
    docNumber: serial,
    serialNumber: serial,
    date: dateStr,
    recipientName: member.name,
    recipientInstitution: team.institution,
    htmlContent: html,
  };
}
