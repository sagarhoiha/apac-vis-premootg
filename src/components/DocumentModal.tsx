import React from 'react';
import { DocumentMeta, printDocumentHtml } from '../services/documentGenerator';
import { Printer, Download, X, Copy, Check, FileText } from 'lucide-react';

interface DocumentModalProps {
  document: DocumentMeta | null;
  onClose: () => void;
}

export const DocumentModal: React.FC<DocumentModalProps> = ({ document, onClose }) => {
  const [copied, setCopied] = React.useState(false);

  if (!document) return null;

  const handlePrint = () => {
    printDocumentHtml(document.title, document.htmlContent);
  };

  const handleDownload = () => {
    const blob = new Blob([
      `<!DOCTYPE html><html><head><title>${document.title}</title><script src="https://cdn.tailwindcss.com"></script></head><body class="bg-white p-8">${document.htmlContent}</body></html>`
    ], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = window.document.createElement('a');
    a.href = url;
    a.download = `${document.docNumber || 'APVPM_Document'}.html`;
    window.document.body.appendChild(a);
    a.click();
    window.document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyText = () => {
    // Strip HTML for plain text copy
    const tempDiv = window.document.createElement('div');
    tempDiv.innerHTML = document.htmlContent;
    const text = tempDiv.innerText;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-8">
        {/* Modal Toolbar */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-amber-400" />
            <div>
              <h2 className="text-sm font-bold truncate max-w-md">{document.title}</h2>
              <div className="text-[10px] text-slate-400 font-mono">Ref: {document.docNumber} • {document.date}</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopyText}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1.5 border border-slate-700 transition-colors"
              title="Copy plain text"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              onClick={handleDownload}
              className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 flex items-center gap-1.5 border border-slate-700 transition-colors"
              title="Download HTML Document"
            >
              <Download className="w-3.5 h-3.5 text-blue-400" />
              <span>Export</span>
            </button>

            <button
              onClick={handlePrint}
              className="px-3 py-1.5 text-xs font-bold rounded-lg bg-amber-500 hover:bg-amber-600 text-slate-950 flex items-center gap-1.5 transition-colors shadow-xs"
              title="Print or Save as PDF"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Content - Document Viewer */}
        <div className="p-6 sm:p-8 max-h-[75vh] overflow-y-auto bg-slate-100 dark:bg-slate-950/60">
          <div 
            className="rounded-lg shadow-sm"
            dangerouslySetInnerHTML={{ __html: document.htmlContent }} 
          />
        </div>
      </div>
    </div>
  );
};
