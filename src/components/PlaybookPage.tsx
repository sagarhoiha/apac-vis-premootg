import React from 'react';
import { BookOpen, Clock, Scale, AlertCircle, CheckCircle2, Award } from 'lucide-react';

export const PlaybookPage: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-slate-900 text-white border border-slate-800 shadow-sm space-y-2">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-amber-500 text-slate-950">
            Rules of Procedure
          </span>
          <span className="text-xs text-amber-300 font-mono">Edition 2026</span>
        </div>
        <h1 className="text-2xl font-bold font-serif">
          Asia Pacific Vis Pre Moot Official Playbook & Rules
        </h1>
        <p className="text-xs text-slate-300 max-w-2xl">
          Codified procedural rules governing appearances, oral argument allocations, tribunal questioning, and elimination advancement.
        </p>
      </div>

      <div className="space-y-6 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
        {/* Rule 1 */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white font-serif">
            <Clock className="w-4 h-4 text-amber-500" />
            <span>Rule 1: Time Allocations & Speaking Order</span>
          </div>
          <p>
            Each hearing is limited to a total of 60 minutes of oral argument: 30 minutes for Claimant, followed by 30 minutes for Respondent.
          </p>
          <ul className="list-disc list-inside space-y-1.5 text-slate-500">
            <li><strong>Two Oralists:</strong> Each team must be represented by exactly two oralists per hearing.</li>
            <li><strong>Individual Allocation:</strong> Each oralist is allocated approximately 14 minutes. Neither oralist may speak for less than 10 minutes or more than 18 minutes.</li>
            <li><strong>Rebuttal Reservation:</strong> Claimant may reserve up to 2 minutes of their total 30-minute allocation for rebuttal. The reservation must be announced to the Tribunal Chair prior to opening arguments.</li>
            <li><strong>Sur-Rebuttal Right:</strong> Respondent has the automatic right to equivalent sur-rebuttal time if Claimant exercises rebuttal. Sur-rebuttal must strictly respond to points raised in rebuttal.</li>
          </ul>
        </div>

        {/* Rule 2 */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white font-serif">
            <Scale className="w-4 h-4 text-amber-500" />
            <span>Rule 2: Governing Legal Framework</span>
          </div>
          <p>
            The arbitration is conducted pursuant to the ICDR International Arbitration Rules & CISG (Rules 17, 18, 22). Substantive matters are governed by the United Nations Convention on Contracts for the International Sale of Goods (CISG). General principles of international commercial arbitration law and the UNIDROIT Principles of International Commercial Contracts (2016) may be cited as persuasive authority.
          </p>
        </div>

        {/* Rule 3 */}
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
          <div className="flex items-center gap-2 font-bold text-sm text-slate-900 dark:text-white font-serif">
            <Award className="w-4 h-4 text-amber-500" />
            <span>Rule 3: Official Appendix 1 Evaluation Rubric (50–100 Scale)</span>
          </div>
          <p>
            Arbitrators evaluate each oralist on a scale from 50 to 100 points across the four Official Appendix 1 Criteria:
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <strong className="text-slate-900 dark:text-white block">1. Organisation & Preparation</strong>
              <span className="text-[11px] text-slate-500">Logical structure, roadmapping, and effective allocation of time.</span>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <strong className="text-slate-900 dark:text-white block">2. Knowledge of Facts & Law</strong>
              <span className="text-[11px] text-slate-500">CISG mastery; strictly enforcing Rule 21 ban on invented facts.</span>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <strong className="text-slate-900 dark:text-white block">3. Presentation & Persuasion</strong>
              <span className="text-[11px] text-slate-500">Convincing, engaging advocacy and respectful courtroom demeanor.</span>
            </div>
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
              <strong className="text-slate-900 dark:text-white block">4. Handling Questions</strong>
              <span className="text-[11px] text-slate-500">Direct, immediate, and persuasive answers to Tribunal questions.</span>
            </div>
          </div>
          <div className="pt-2 text-xs text-amber-600 dark:text-amber-400 font-mono">
            Official Bands: 50–59 (Needs improvement) • 60–74 (Good) • 75–90 (Very good) • 91–100 (Excellent)
          </div>
        </div>
      </div>
    </div>
  );
};
