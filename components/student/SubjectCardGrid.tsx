'use client';

import React, { useState } from 'react';
import { SubjectAttendance } from '@/types';
import { calculateAttendanceMargin } from '@/lib/utils';
import {
  BookOpen,
  FlaskConical,
  User,
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Calculator,
  LayoutGrid,
  List,
} from 'lucide-react';

interface SubjectCardGridProps {
  subjects: SubjectAttendance[];
  onSimulateSubject: (subject: SubjectAttendance) => void;
}

export default function SubjectCardGrid({
  subjects,
  onSimulateSubject,
}: SubjectCardGridProps) {
  const [viewMode, setViewMode] = useState<'rows' | 'cards'>('rows');

  if (!subjects.length) {
    return (
      <div className="academic-card p-10 text-center text-slate-500 bg-white border border-slate-200">
        <BookOpen className="w-8 h-8 mx-auto text-slate-300 mb-2" />
        <p className="text-xs">No subjects recorded for this semester.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* View Mode Toggle Header */}
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-slate-500">
          Enrolled Courses ({subjects.length})
        </span>
        <div className="inline-flex p-0.5 rounded-lg bg-slate-100 border border-slate-200 text-xs">
          <button
            onClick={() => setViewMode('rows')}
            className={`p-1.5 rounded-md flex items-center gap-1 font-medium transition-all ${
              viewMode === 'rows'
                ? 'bg-white text-slate-900 shadow-subtle'
                : 'text-slate-500 hover:text-slate-800'
            }`}
            title="List view"
          >
            <List className="w-3.5 h-3.5" />
            <span className="text-[11px] hidden sm:inline">Rows</span>
          </button>
          <button
            onClick={() => setViewMode('cards')}
            className={`p-1.5 rounded-md flex items-center gap-1 font-medium transition-all ${
              viewMode === 'cards'
                ? 'bg-white text-slate-900 shadow-subtle'
                : 'text-slate-500 hover:text-slate-800'
            }`}
            title="Card grid view"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span className="text-[11px] hidden sm:inline">Cards</span>
          </button>
        </div>
      </div>

      {viewMode === 'rows' ? (
        /* Clean Subject Rows (Section 9) */
        <div className="academic-card overflow-hidden bg-white border border-slate-200">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
                <tr>
                  <th className="py-3 px-4">Subject</th>
                  <th className="py-3 px-4">Faculty</th>
                  <th className="py-3 px-4">Classes</th>
                  <th className="py-3 px-4">Attendance</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {subjects.map((sub) => {
                  let statusBadge = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                  let statusText = 'Safe';
                  let barColor = 'bg-emerald-600';

                  if (sub.percentage < 75) {
                    statusBadge = 'bg-rose-50 text-rose-700 border-rose-200';
                    statusText = 'Critical';
                    barColor = 'bg-rose-600';
                  } else if (sub.percentage < 80) {
                    statusBadge = 'bg-amber-50 text-amber-700 border-amber-200';
                    statusText = 'Watch';
                    barColor = 'bg-amber-500';
                  }

                  const isLab = sub.category === 'Lab';

                  return (
                    <tr key={sub.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] font-bold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                            {sub.code}
                          </span>
                          <span className="font-semibold text-slate-900">{sub.name}</span>
                          {isLab && (
                            <span className="text-[10px] px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                              Lab
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-slate-600">{sub.faculty}</td>
                      <td className="py-3 px-4 font-mono text-[11px] text-slate-600">
                        {sub.attendedClasses} / {sub.totalClasses}
                        {sub.exemptedClasses > 0 && (
                          <span className="text-emerald-600 font-bold ml-1">
                            (+{sub.exemptedClasses} OD)
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-slate-900 font-mono text-xs w-9">
                            {sub.percentage}%
                          </span>
                          <div className="w-16 h-1.5 bg-slate-100 rounded-full overflow-hidden hidden sm:block">
                            <div
                              className={`h-full rounded-full ${barColor}`}
                              style={{ width: `${Math.min(100, sub.percentage)}%` }}
                            />
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusBadge}`}>
                          {statusText}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => onSimulateSubject(sub)}
                          className="px-2.5 py-1 rounded text-[11px] font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition-colors inline-flex items-center gap-1"
                        >
                          <Calculator className="w-3 h-3" />
                          Simulate
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Compact Card Grid View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {subjects.map((sub) => {
            const marginInfo = calculateAttendanceMargin(
              sub.attendedClasses,
              sub.exemptedClasses || 0,
              sub.totalClasses,
              75
            );

            let statusBadge = 'bg-emerald-50 text-emerald-700 border-emerald-200';
            let barColor = 'bg-emerald-600';
            let StatusIcon = CheckCircle2;

            if (sub.percentage < 75) {
              statusBadge = 'bg-rose-50 text-rose-700 border-rose-200';
              barColor = 'bg-rose-600';
              StatusIcon = AlertCircle;
            } else if (sub.percentage < 80) {
              statusBadge = 'bg-amber-50 text-amber-700 border-amber-200';
              barColor = 'bg-amber-500';
              StatusIcon = AlertTriangle;
            }

            return (
              <div
                key={sub.id}
                className="academic-card p-4 flex flex-col justify-between hover:border-slate-300 transition-all bg-white border border-slate-200"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-1.5">
                    <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
                      {sub.code}
                    </span>
                    <span className="font-bold text-base text-slate-900">
                      {sub.percentage}%
                    </span>
                  </div>

                  <h3 className="text-xs font-bold text-slate-900 line-clamp-1">
                    {sub.name}
                  </h3>

                  <p className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                    <User className="w-3 h-3 text-slate-400" />
                    {sub.faculty}
                  </p>

                  <div className="mt-3 space-y-1">
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${barColor}`}
                        style={{ width: `${Math.min(100, sub.percentage)}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span>{sub.attendedClasses} / {sub.totalClasses} classes</span>
                      <span>Target: 75%</span>
                    </div>
                  </div>
                </div>

                <div className="mt-3.5 pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border flex items-center gap-1 ${statusBadge}`}>
                    <StatusIcon className="w-3 h-3" />
                    {marginInfo.text}
                  </span>

                  <button
                    onClick={() => onSimulateSubject(sub)}
                    className="p-1 rounded text-slate-500 hover:text-slate-800 hover:bg-slate-100 text-xs flex items-center gap-1 font-medium transition-colors"
                  >
                    <Calculator className="w-3 h-3" />
                    <span className="text-[10px]">Simulate</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
