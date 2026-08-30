'use client';

import React from 'react';
import { User, BatchStats } from '@/types';
import {
  Users,
  TrendingUp,
  AlertTriangle,
  FileCheck2,
  PlusCircle,
  Download,
  Building2,
  ShieldCheck,
} from 'lucide-react';

interface AdvisorHeroProps {
  user: User;
  stats: BatchStats;
  onOpenExemptionModal: () => void;
  onOpenExportModal: () => void;
}

export default function AdvisorHero({
  user,
  stats,
  onOpenExemptionModal,
  onOpenExportModal,
}: AdvisorHeroProps) {
  return (
    <div className="space-y-5">
      {/* Header & Quick Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Good morning, Faculty Advisor
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Academic Attendance Overview — CSE Department (Section VI A)
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <button
            onClick={onOpenExemptionModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold shadow-subtle transition-all"
          >
            <PlusCircle className="w-4 h-4 text-indigo-300" />
            Add Exemption Note
          </button>
          <button
            onClick={onOpenExportModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold shadow-subtle transition-all"
          >
            <Download className="w-4 h-4 text-slate-500" />
            Export Deficit Report
          </button>
        </div>
      </div>

      {/* Summary KPI Cards (Section 14) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Total Students */}
        <div className="academic-card p-4 sm:p-5">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 block">
            Total Students
          </span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900">
              124
            </span>
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            64 enrolled in Section A
          </span>
        </div>

        {/* At Risk */}
        <div className="academic-card p-4 sm:p-5">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 block">
            At Risk
          </span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-2xl sm:text-3xl font-bold text-rose-600">
              7
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
              &lt;75% Cutoff
            </span>
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Requires academic intervention
          </span>
        </div>

        {/* Pending Requests */}
        <div className="academic-card p-4 sm:p-5">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 block">
            Pending Requests
          </span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-2xl sm:text-3xl font-bold text-amber-600">
              {stats.pendingLeavesCount || 12}
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              Awaiting Signature
            </span>
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Leave & OD applications
          </span>
        </div>

        {/* Average Attendance */}
        <div className="academic-card p-4 sm:p-5">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 block">
            Average Attendance
          </span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-2xl sm:text-3xl font-bold text-emerald-600">
              81.4%
            </span>
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Class average for Semester VI
          </span>
        </div>
      </div>
    </div>
  );
}
