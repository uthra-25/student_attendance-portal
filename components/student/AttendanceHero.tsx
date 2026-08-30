'use client';

import React from 'react';
import { User, SubjectAttendance } from '@/types';
import { calculateOverallAttendance } from '@/lib/utils';
import {
  FileText,
  Calendar,
  AlertTriangle,
  PlusCircle,
  TrendingUp,
  Award,
} from 'lucide-react';

interface AttendanceHeroProps {
  user: User;
  subjects: SubjectAttendance[];
  pendingRequestsCount?: number;
  onOpenLeaveModal: () => void;
  onOpenWhatIf: () => void;
}

export default function AttendanceHero({
  user,
  subjects,
  pendingRequestsCount = 1,
  onOpenLeaveModal,
  onOpenWhatIf,
}: AttendanceHeroProps) {
  const overall = calculateOverallAttendance(subjects);
  const isEligible = overall.percentage >= 75;

  const subjectsAtRisk = subjects.filter((s) => s.percentage < 75).length;
  const currentSemester = user.semester || 6;

  let healthStatus = 'Safe';
  let healthBarColor = 'bg-emerald-600';
  let healthBadge = 'bg-emerald-50 text-emerald-700 border-emerald-200';

  if (overall.percentage < 75) {
    healthStatus = 'Critical Shortage';
    healthBarColor = 'bg-rose-600';
    healthBadge = 'bg-rose-50 text-rose-700 border-rose-200';
  } else if (overall.percentage < 80) {
    healthStatus = 'Watchlist';
    healthBarColor = 'bg-amber-500';
    healthBadge = 'bg-amber-50 text-amber-700 border-amber-200';
  }

  return (
    <div className="space-y-5">
      {/* Portal Greeting & Header (Section 6) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Good morning, {user.name || 'Uthra'}
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Academic Attendance Overview — Semester {currentSemester} (CSE-A)
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <button
            onClick={onOpenLeaveModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold shadow-subtle transition-all"
          >
            <PlusCircle className="w-4 h-4 text-indigo-300" />
            Apply Leave / OD
          </button>
          <button
            onClick={onOpenWhatIf}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold shadow-subtle transition-all"
          >
            <TrendingUp className="w-4 h-4 text-indigo-600" />
            Simulator
          </button>
        </div>
      </div>

      {/* 4 Summary Cards (Section 7) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Card 1: Overall Attendance */}
        <div className="academic-card p-4 sm:p-5">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 block">
            Overall Attendance
          </span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span
              className={`text-2xl sm:text-3xl font-bold ${
                isEligible ? 'text-slate-900' : 'text-rose-600'
              }`}
            >
              {overall.percentage}%
            </span>
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            {overall.attendedClasses} of {overall.totalClasses} classes attended
          </span>
        </div>

        {/* Card 2: Subjects at Risk */}
        <div className="academic-card p-4 sm:p-5">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 block">
            Subjects at Risk
          </span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span
              className={`text-2xl sm:text-3xl font-bold ${
                subjectsAtRisk > 0 ? 'text-rose-600' : 'text-emerald-600'
              }`}
            >
              {subjectsAtRisk}
            </span>
            {subjectsAtRisk > 0 ? (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                Below 75%
              </span>
            ) : (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                All Safe
              </span>
            )}
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            {subjectsAtRisk > 0
              ? 'Action required for hall ticket'
              : 'Cleared minimum attendance bar'}
          </span>
        </div>

        {/* Card 3: Pending Requests */}
        <div className="academic-card p-4 sm:p-5">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 block">
            Pending Requests
          </span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-2xl sm:text-3xl font-bold text-amber-600">
              {pendingRequestsCount}
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              In Review
            </span>
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Leave & On-Duty applications
          </span>
        </div>

        {/* Card 4: Current Semester */}
        <div className="academic-card p-4 sm:p-5">
          <span className="text-[11px] font-medium uppercase tracking-wider text-slate-500 block">
            Current Semester
          </span>
          <div className="flex items-baseline gap-2 mt-1.5">
            <span className="text-2xl sm:text-3xl font-bold text-slate-900">
              {currentSemester}
            </span>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
              Even Sem
            </span>
          </div>
          <span className="text-[11px] text-slate-500 mt-1 block">
            Academic Year 2026–2027
          </span>
        </div>
      </div>

      {/* Attendance Health Progress Bar (Section 8) */}
      <div className="academic-card p-4 sm:p-5">
        <div className="flex items-center justify-between mb-2.5">
          <div>
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              Attendance Health Standing
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Statutory 75% minimum attendance rule enforced by university examination board
            </p>
          </div>
          <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${healthBadge}`}>
            {healthStatus}
          </span>
        </div>

        {/* Simple clean progress bar */}
        <div className="space-y-1.5 mt-3">
          <div className="w-full h-3 bg-slate-100 rounded-full overflow-hidden relative">
            <div
              className={`h-full rounded-full transition-all duration-700 ease-out ${healthBarColor}`}
              style={{ width: `${Math.min(100, overall.percentage)}%` }}
            />
            {/* Subtle 75% target marker line */}
            <div
              className="absolute top-0 bottom-0 w-0.5 bg-slate-400 z-10"
              style={{ left: '75%' }}
              title="75% Requirement Bar"
            />
          </div>

          <div className="flex justify-between text-[11px] text-slate-500">
            <span>0%</span>
            <span className="font-semibold text-slate-700">75% Mandatory Cutoff</span>
            <span>100%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
