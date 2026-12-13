import React, { useState } from 'react';
import { CasePdfSlot, RoleSopDocument } from '../../types';
import {
  FileText,
  Upload,
  Trash2,
  Plus,
  Save,
  Printer,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';
import { printDocumentHtml } from '../../services/documentGenerator';

interface AdminCaseAndSopsManagerProps {
  casePdfSlots: CasePdfSlot[];
  setCasePdfSlots: React.Dispatch<React.SetStateAction<CasePdfSlot[]>>;
  roleSops: RoleSopDocument[];
  setRoleSops: React.Dispatch<React.SetStateAction<RoleSopDocument[]>>;
  canEdit: boolean;
}

export const AdminCaseAndSopsManager: React.FC<AdminCaseAndSopsManagerProps> = ({
  casePdfSlots,
  setCasePdfSlots,
  roleSops,
  setRoleSops,
  canEdit,
}) => {
  const [activeSopKey, setActiveSopKey] = useState<'team' | 'arbitrator' | 'admin'>('admin');
  const [notice, setNotice] = useState<string | null>(null);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 4500);
  };

  const handleUploadCasePdf = (
    slot: CasePdfSlot['slot'],
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file || !canEdit) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      const sizeKb = Math.max(1, Math.round(file.size / 1024));
      const sizeLabel =
        sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(2)} MB` : `${sizeKb} KB`;
      setCasePdfSlots((prev) =>
        prev.map((item) =>
          item.slot === slot
            ? {
                ...item,
                fileName: file.name,
                fileDataUrl: dataUrl,
                fileSizeLabel: sizeLabel,
                uploadedAt: new Date().toLocaleDateString('en-GB', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                }),
              }
            : item
        )
      );
      showNotice(`Uploaded "${file.name}" to ${slot.toUpperCase()} slot.`);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleRemoveCasePdf = (slot: CasePdfSlot['slot']) => {
    if (!canEdit) return;
    setCasePdfSlots((prev) =>
      prev.map((item) =>
        item.slot === slot
          ? {
              ...item,
              fileName: '',
              fileDataUrl: undefined,
              fileSizeLabel: undefined,
              uploadedAt: undefined,
            }
          : item
      )
    );
    showNotice('PDF document removed from public Case Problem & POs page.');
  };

  const activeSop = roleSops.find((s) => s.roleKey === activeSopKey) || roleSops[0];

  const updateActiveSop = (updater: (doc: RoleSopDocument) => RoleSopDocument) => {
    if (!canEdit) return;
    setRoleSops((prev) =>
      prev.map((doc) =>
        doc.roleKey === activeSopKey
          ? {
              ...updater(doc),
              updatedAt: new Date().toISOString().slice(0, 10),
            }
          : doc
      )
    );
  };

  const handleUploadSopPdf = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !canEdit) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      updateActiveSop((doc) => ({
        ...doc,
        pdfFileName: file.name,
        pdfDataUrl: dataUrl,
      }));
      showNotice(`Attached PDF "${file.name}" to ${activeSop.title}.`);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handlePrintAdminSop = () => {
    const sectionsHtml = activeSop.sections
      .map(
        (s) => `
        <div style="margin-bottom:20px;">
          <h3 style="font-family:Georgia,serif;font-size:15px;margin:0 0 6px 0;color:#0a0a0a;">${s.heading}</h3>
          <p style="font-size:13px;line-height:1.65;margin:0;color:#262626;white-space:pre-wrap;">${s.body}</p>
        </div>`
      )
      .join('');

    const html = `
      <!doctype html>
      <html>
        <head>
          <meta charset="utf-8" />
          <title>${activeSop.title}</title>
          <style>
            body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif; color:#0a0a0a; background:#fff; padding:40px; max-width:820px; margin:0 auto; }
            .hdr { border-bottom:2px solid #0a0a0a; padding-bottom:14px; margin-bottom:24px; }
          </style>
        </head>
        <body>
          <div class="hdr">
            <div style="font-size:11px;letter-spacing:0.15em;text-transform:uppercase;color:#525252;">AIAC APAC Vis Pre-Moot 2027 · Official Guidance</div>
            <h1 style="font-family:Georgia,serif;font-size:24px;margin:6px 0 4px 0;">${activeSop.title}</h1>
            <div style="font-size:12px;color:#525252;">${activeSop.subtitle} · Updated ${activeSop.updatedAt}</div>
          </div>
          ${sectionsHtml}
        </body>
      </html>
    `;
    printDocumentHtml(html, activeSop.title);
  };

  return (
    <div className="space-y-8">
      {notice && (
        <div className="px-4 py-3 border border-neutral-900 bg-neutral-50 text-xs font-medium text-neutral-900 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {notice}
        </div>
      )}

      {/* Section 1: 3 Official Case Problem & PO PDF Slots */}
      <div className="bg-white border border-neutral-200 p-6 space-y-5">
        <div className="border-b border-neutral-200 pb-4">
          <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-neutral-500">
            Case Problem &amp; Procedural Orders
          </p>
          <h3 className="text-xl font-serif font-semibold text-neutral-900 mt-1">
            Official Competition PDFs (3 Slots Only)
          </h3>
          <p className="text-sm text-neutral-600 mt-1">
            Upload the Moot Problem, Procedural Order No. 1 (PO1), and Procedural Order No. 2 (PO2). Uploaded PDFs appear immediately on the public Case Problem &amp; POs page.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {casePdfSlots.map((slot) => (
            <div
              key={slot.slot}
              className="border border-neutral-200 p-5 flex flex-col justify-between space-y-4"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-mono uppercase tracking-widest text-neutral-500">
                    {slot.slot.toUpperCase()}
                  </span>
                  <FileText className="w-4 h-4 text-neutral-700" />
                </div>
                <h4 className="text-base font-serif font-semibold text-neutral-900 mt-1">
                  {slot.label}
                </h4>
                <p className="text-xs text-neutral-600 mt-1">{slot.description}</p>

                {slot.fileDataUrl ? (
                  <div className="mt-4 p-3 bg-neutral-50 border border-neutral-200 text-xs space-y-1">
                    <p className="font-medium text-neutral-900 truncate" title={slot.fileName}>
                      {slot.fileName}
                    </p>
                    <p className="text-[11px] font-mono text-neutral-500">
                      {slot.fileSizeLabel || 'PDF'} · Uploaded {slot.uploadedAt}
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 p-3 border border-dashed border-neutral-300 text-xs text-neutral-500">
                    No PDF uploaded yet.
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-neutral-100">
                {canEdit && (
                  <label className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-neutral-900 text-white text-xs font-medium uppercase tracking-wider hover:bg-neutral-800 cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {slot.fileDataUrl ? 'Replace PDF' : 'Upload PDF'}
                    <input
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      onChange={(e) => handleUploadCasePdf(slot.slot, e)}
                    />
                  </label>
                )}
                {slot.fileDataUrl && (
                  <a
                    href={slot.fileDataUrl}
                    download={slot.fileName || `${slot.slot}.pdf`}
                    className="px-3 py-2 border border-neutral-300 text-xs text-neutral-800 hover:border-neutral-900"
                  >
                    Download
                  </a>
                )}
                {canEdit && slot.fileDataUrl && (
                  <button
                    type="button"
                    onClick={() => handleRemoveCasePdf(slot.slot)}
                    className="p-2 border border-neutral-300 text-neutral-600 hover:border-neutral-900 hover:text-neutral-900"
                    title="Remove PDF"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section 2: Role-Scoped SOPs & Guides Manager */}
      <div className="bg-white border border-neutral-200 p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-neutral-200 pb-4">
          <div>
            <p className="text-[11px] font-mono uppercase tracking-[0.2em] text-neutral-500">
              Role-Scoped Manuals &amp; SOPs
            </p>
            <h3 className="text-xl font-serif font-semibold text-neutral-900 mt-1 flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Team Guide, Arbitrator Guide &amp; Admin SOP
            </h3>
            <p className="text-sm text-neutral-600 mt-1">
              University Teams see only the University Team Guide. Arbitrators see only the Arbitrator Guide. The Admin SOP is strictly restricted to Admins.
            </p>
          </div>
          <button
            type="button"
            onClick={handlePrintAdminSop}
            className="inline-flex items-center gap-1.5 px-3 py-2 border border-neutral-900 text-xs font-medium text-neutral-900 hover:bg-neutral-900 hover:text-white transition-colors self-start"
          >
            <Printer className="w-3.5 h-3.5" />
            Print / Export Active SOP
          </button>
        </div>

        {/* Role Selector Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: 'admin', label: 'Admin SOP (Admin Only)' },
              { key: 'team', label: 'University Team Guide' },
              { key: 'arbitrator', label: 'Arbitrator Guide' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveSopKey(tab.key)}
              className={`px-4 py-2 text-xs font-mono uppercase tracking-wider border transition-colors ${
                activeSopKey === tab.key
                  ? 'bg-neutral-900 text-white border-neutral-900'
                  : 'bg-white text-neutral-700 border-neutral-300 hover:border-neutral-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Active SOP Editor */}
        {activeSop && (
          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
                  Document Title
                </label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={activeSop.title}
                  onChange={(e) =>
                    updateActiveSop((doc) => ({ ...doc, title: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm font-medium border border-neutral-300 bg-white text-neutral-900"
                />
              </div>
              <div>
                <label className="block text-[11px] font-mono uppercase tracking-wider text-neutral-600 mb-1">
                  Subtitle / Scope
                </label>
                <input
                  type="text"
                  disabled={!canEdit}
                  value={activeSop.subtitle}
                  onChange={(e) =>
                    updateActiveSop((doc) => ({ ...doc, subtitle: e.target.value }))
                  }
                  className="w-full px-3 py-2 text-sm border border-neutral-300 bg-white text-neutral-700"
                />
              </div>
            </div>

            {/* Optional Attached PDF for this Role Guide */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-4 border border-neutral-200 bg-neutral-50">
              <div className="text-xs">
                <p className="font-semibold text-neutral-900">
                  Optional Attached PDF for {activeSop.title}
                </p>
                <p className="text-neutral-600 mt-0.5">
                  {activeSop.pdfFileName
                    ? `Current PDF: ${activeSop.pdfFileName}`
                    : 'No PDF attached — users view the editable handbook sections below.'}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {canEdit && (
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-neutral-900 text-white text-xs font-medium cursor-pointer hover:bg-neutral-800">
                    <Upload className="w-3.5 h-3.5" />
                    {activeSop.pdfDataUrl ? 'Replace PDF' : 'Upload PDF'}
                    <input
                      type="file"
                      accept="application/pdf"
                      className="hidden"
                      onChange={handleUploadSopPdf}
                    />
                  </label>
                )}
                {canEdit && activeSop.pdfDataUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      updateActiveSop((doc) => ({
                        ...doc,
                        pdfDataUrl: undefined,
                        pdfFileName: undefined,
                      }))
                    }
                    className="px-3 py-1.5 border border-neutral-300 bg-white text-xs text-neutral-700 hover:border-neutral-900"
                  >
                    Remove PDF
                  </button>
                )}
              </div>
            </div>

            {/* Editable Sections */}
            <div className="space-y-3">
              {activeSop.sections.map((section, idx) => (
                <div key={section.id} className="border border-neutral-200 p-4 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={section.heading}
                      onChange={(e) =>
                        updateActiveSop((doc) => ({
                          ...doc,
                          sections: doc.sections.map((s, i) =>
                            i === idx ? { ...s, heading: e.target.value } : s
                          ),
                        }))
                      }
                      className="flex-1 px-3 py-1.5 text-sm font-serif font-semibold border border-neutral-300 bg-white text-neutral-900"
                    />
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() =>
                          updateActiveSop((doc) => ({
                            ...doc,
                            sections: doc.sections.filter((_, i) => i !== idx),
                          }))
                        }
                        className="p-2 border border-neutral-300 text-neutral-600 hover:border-neutral-900 hover:text-neutral-900"
                        title="Delete section"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <textarea
                    rows={3}
                    disabled={!canEdit}
                    value={section.body}
                    onChange={(e) =>
                      updateActiveSop((doc) => ({
                        ...doc,
                        sections: doc.sections.map((s, i) =>
                          i === idx ? { ...s, body: e.target.value } : s
                        ),
                      }))
                    }
                    className="w-full px-3 py-2 text-xs leading-relaxed border border-neutral-300 bg-white text-neutral-800"
                  />
                </div>
              ))}
            </div>

            {canEdit && (
              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() =>
                    updateActiveSop((doc) => ({
                      ...doc,
                      sections: [
                        ...doc.sections,
                        {
                          id: `sec-${Date.now()}`,
                          heading: `${doc.sections.length + 1}. New Section`,
                          body: 'Enter detailed instructions for this role.',
                        },
                      ],
                    }))
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-neutral-900 text-xs font-medium text-neutral-900 hover:bg-neutral-900 hover:text-white transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Section
                </button>

                <button
                  type="button"
                  onClick={() => showNotice(`${activeSop.title} saved and live for users.`)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-neutral-900 text-white text-xs font-medium uppercase tracking-wider hover:bg-neutral-800"
                >
                  <Save className="w-3.5 h-3.5" />
                  Confirm Saved
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
