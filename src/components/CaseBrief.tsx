import React from 'react';
import { CasePdfSlot } from '../types';
import { FileText, Download, Eye, Clock } from 'lucide-react';

interface CaseBriefProps {
  casePdfSlots: CasePdfSlot[];
}

export const CaseBrief: React.FC<CaseBriefProps> = ({ casePdfSlots }) => {
  const handleDownload = (slot: CasePdfSlot) => {
    if (!slot.fileDataUrl) return;
    const a = document.createElement('a');
    a.href = slot.fileDataUrl;
    a.download = slot.fileName || `${slot.slot}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 bg-white text-neutral-950">
      <div className="border-b border-neutral-200 pb-6">
        <h1 className="text-2xl sm:text-3xl font-bold font-serif text-neutral-950">
          Case Problem &amp; Procedural Orders
        </h1>
        <p className="text-sm text-neutral-600 mt-1.5">
          Official PDF documents uploaded by the Organising Committee: Moot Problem, Procedural Order No. 1 (PO1), and Procedural Order No. 2 (PO2).
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {casePdfSlots.map((slot, index) => {
          const hasFile = Boolean(slot.fileDataUrl && slot.fileName);
          return (
            <div
              key={slot.slot}
              className="p-6 rounded-lg border border-neutral-200 bg-white flex flex-col justify-between space-y-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono text-neutral-500">
                    0{index + 1} / PDF
                  </span>
                  <span
                    className={`text-xs font-medium ${
                      hasFile ? 'text-emerald-800' : 'text-neutral-500'
                    }`}
                  >
                    {hasFile ? 'Available' : 'Awaiting Upload'}
                  </span>
                </div>

                <div className="flex items-start gap-3">
                  <FileText className="w-5 h-5 text-neutral-800 shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-lg font-bold font-serif text-neutral-950">
                      {slot.label}
                    </h2>
                    <p className="text-xs text-neutral-600 mt-1 leading-relaxed">
                      {slot.description}
                    </p>
                  </div>
                </div>

                {hasFile && (
                  <div className="pt-3 border-t border-neutral-100 space-y-1 text-xs text-neutral-600 font-mono">
                    <div className="truncate text-neutral-900 font-medium" title={slot.fileName}>
                      {slot.fileName}
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-neutral-500">
                      {slot.fileSizeLabel && <span>{slot.fileSizeLabel}</span>}
                      {slot.uploadedAt && (
                        <>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {slot.uploadedAt}
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-2 flex items-center gap-2">
                {hasFile ? (
                  <>
                    <button
                      onClick={() => handleDownload(slot)}
                      className="flex-1 px-3 py-2 rounded-md bg-neutral-950 hover:bg-neutral-800 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download PDF</span>
                    </button>
                    <a
                      href={slot.fileDataUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-2 rounded-md border border-neutral-300 hover:bg-neutral-50 text-neutral-900 text-xs font-medium flex items-center gap-1.5 transition-colors"
                      title="Open PDF in viewer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View</span>
                    </a>
                  </>
                ) : (
                  <div className="w-full py-2.5 px-3 rounded-md bg-neutral-50 border border-dashed border-neutral-300 text-center text-xs text-neutral-500">
                    Not yet uploaded by Admin
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
