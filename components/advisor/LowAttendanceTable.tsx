'use client';

import React, { useState } from 'react';
import { LowAttendanceAlert } from '@/types';
import { AlertTriangle, Search, User } from 'lucide-react';
import StudentInterventionModal from '@/components/advisor/StudentInterventionModal';

interface LowAttendanceTableProps {
  alerts: LowAttendanceAlert[];
  onGrantExemption: (student: LowAttendanceAlert) => void;
}

export default function LowAttendanceTable({
  alerts,
  onGrantExemption,
}: LowAttendanceTableProps) {
  const [filterSeverity, setFilterSeverity] = useState<'All' | 'critical' | 'alert' | 'watchlist'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudent, setSelectedStudent] = useState<LowAttendanceAlert | null>(null);

  const filtered = alerts.filter((item) => {
    const matchesSeverity = filterSeverity === 'All' || item.severity === filterSeverity;
    const matchesSearch =
      item.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.studentRegNo.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSeverity && matchesSearch;
  });

  return (
    <div id="alerts-list" className="academic-card p-5 sm:p-6 bg-white border border-slate-200">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-rose-600" />
              Low Attendance Students (&lt;75% Threshold)
            </h2>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
              {alerts.length} Flagged
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Students falling below the statutory 75% end-semester exam qualification cutoff
          </p>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search student..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="inline-flex p-0.5 rounded-lg bg-slate-100 border border-slate-200 text-xs">
            {(['All', 'critical', 'alert', 'watchlist'] as const).map((sev) => (
              <button
                key={sev}
                onClick={() => setFilterSeverity(sev)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium uppercase transition-all ${
                  filterSeverity === sev
                    ? 'bg-white text-slate-900 shadow-subtle font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Clean Table of Low Attendance Students (Section 15) */}
      {!filtered.length ? (
        <div className="p-8 text-center text-slate-500 text-xs">
          No students matching this alert filter.
        </div>
      ) : (
        <div className="overflow-x-auto mt-2">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-3">Student</th>
                <th className="py-3 px-3">Primary Subject</th>
                <th className="py-3 px-3">Attendance</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((item) => {
                let severityBadge = 'bg-rose-50 text-rose-700 border-rose-200';
                let severityLabel = 'Critical';

                if (item.severity === 'alert') {
                  severityBadge = 'bg-rose-50 text-rose-700 border-rose-200';
                  severityLabel = 'High Risk';
                } else if (item.severity === 'watchlist') {
                  severityBadge = 'bg-amber-50 text-amber-700 border-amber-200';
                  severityLabel = 'Watch';
                }

                const primarySubject = item.criticalSubjects[0]?.name || 'Compiler Design';

                return (
                  <tr key={item.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3">
                      <div>
                        <span className="font-semibold text-slate-900 block">
                          {item.studentName}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500">
                          {item.studentRegNo} • Sem {item.semester}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3 text-slate-700 font-medium">
                      {primarySubject}
                    </td>
                    <td className="py-3 px-3 font-mono font-bold text-xs text-slate-900">
                      {item.overallAttendance}%
                    </td>
                    <td className="py-3 px-3">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${severityBadge}`}>
                        {severityLabel}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      <button
                        onClick={() => setSelectedStudent(item)}
                        className="px-3 py-1 rounded-md bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold shadow-subtle transition-all"
                      >
                        View Student
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Student Intervention Profile Modal */}
      <StudentInterventionModal
        student={selectedStudent}
        isOpen={!!selectedStudent}
        onClose={() => setSelectedStudent(null)}
        onGrantExemption={onGrantExemption}
      />
    </div>
  );
}
