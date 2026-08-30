'use client';

import React from 'react';
import { ExemptionNote } from '@/types';
import { formatRelativeTime } from '@/lib/utils';
import { ShieldCheck } from 'lucide-react';

interface ExemptionAuditListProps {
  exemptions: ExemptionNote[];
}

export default function ExemptionAuditList({ exemptions }: ExemptionAuditListProps) {
  return (
    <div id="exemptions" className="academic-card p-5 sm:p-6 bg-white border border-slate-200">
      <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-slate-700" />
            Granted Exemption Notes & Audit Trail
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Log of approved medical, OD symposium, and Dean special attendance credits
          </p>
        </div>

        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
          {exemptions.length} Granted
        </span>
      </div>

      {!exemptions.length ? (
        <div className="p-8 text-center text-slate-500 text-xs">
          No exemption notes granted yet.
        </div>
      ) : (
        <div className="divide-y divide-slate-100 mt-1">
          {exemptions.map((ex) => (
            <div
              key={ex.id}
              className="py-3 hover:bg-slate-50/70 px-2 rounded-lg transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
            >
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-slate-900">{ex.studentName}</span>
                  <span className="font-mono text-[11px] text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded border border-slate-200">
                    {ex.studentRegNo}
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.2 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                    {ex.category}
                  </span>
                  <span className="font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-200">
                    +{ex.exemptionClasses} Class(es)
                  </span>
                </div>

                <p className="text-slate-700 text-xs">
                  Course: <strong className="font-mono">{ex.subjectCode}</strong> — {ex.subjectName}
                </p>

                <p className="text-slate-600 text-[11px] italic">
                  &ldquo;{ex.notes}&rdquo;
                </p>
              </div>

              <div className="text-right text-[11px] text-slate-500 flex-shrink-0 self-start sm:self-center">
                <span className="block font-medium text-slate-700">
                  By: {ex.grantedBy}
                </span>
                <span className="text-[10px] text-slate-400">
                  {formatRelativeTime(ex.grantedAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
