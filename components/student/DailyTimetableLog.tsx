'use client';

import React, { useState } from 'react';
import { DAILY_ATTENDANCE_LOGS } from '@/lib/mockData';
import { formatDateNice } from '@/lib/utils';
import { CalendarCheck2, Clock, CheckCircle2, XCircle, Award } from 'lucide-react';

export default function DailyTimetableLog() {
  const [filter, setFilter] = useState<'All' | 'Present' | 'Absent'>('All');

  const filteredLogs = DAILY_ATTENDANCE_LOGS.filter((log) => {
    if (filter === 'All') return true;
    return log.status === filter;
  });

  return (
    <div className="academic-card p-5 sm:p-6 bg-white border border-slate-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <CalendarCheck2 className="w-4 h-4 text-slate-700" />
            Attendance Timeline & Lecture Log
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Biometric & classroom attendance logs for current lecture cycle
          </p>
        </div>

        <div className="inline-flex p-0.5 rounded-lg bg-slate-100 border border-slate-200 text-xs">
          {(['All', 'Present', 'Absent'] as const).map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                filter === status
                  ? 'bg-white text-slate-900 shadow-subtle font-semibold'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="divide-y divide-slate-100 mt-1">
        {filteredLogs.map((log) => {
          let statusBadge = 'bg-emerald-50 text-emerald-700 border-emerald-200';
          let StatusIcon = CheckCircle2;

          if (log.status === 'Absent') {
            statusBadge = 'bg-rose-50 text-rose-700 border-rose-200';
            StatusIcon = XCircle;
          } else if (log.status === 'On-Duty' || log.status === 'Exempted') {
            statusBadge = 'bg-amber-50 text-amber-700 border-amber-200';
            StatusIcon = Award;
          }

          return (
            <div
              key={log.id}
              className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-slate-50/70 px-2 rounded-lg transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-slate-100 border border-slate-200 flex flex-col items-center justify-center text-slate-800 flex-shrink-0">
                  <span className="text-[10px] font-bold">P{log.period}</span>
                  <span className="text-[8px] text-slate-500 uppercase">Hr</span>
                </div>

                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-700">
                      {log.subjectCode}
                    </span>
                    <span className="text-xs font-semibold text-slate-900">
                      {log.subjectName}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                    <span>{log.faculty}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-mono text-[10px]">
                      <Clock className="w-3 h-3 text-slate-400" />
                      {log.timeSlot}
                    </span>
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 text-xs">
                <span className="text-[11px] text-slate-500">
                  {formatDateNice(log.date)} ({log.day})
                </span>
                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusBadge}`}>
                  <StatusIcon className="w-3 h-3" />
                  {log.status}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
