'use client';

import React from 'react';
import DailyTimetableLog from '@/components/student/DailyTimetableLog';
import RoleGuard from '@/components/layout/RoleGuard';
import { Clock } from 'lucide-react';

export default function StudentTimetablePage() {
  return (
    <RoleGuard allowedRoles={['student']} actionDescription="view lecture timetable schedules">
      <div className="space-y-6">
        <div className="academic-card p-5 sm:p-6 bg-white border border-slate-200 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <Clock className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">
              Lecture Timeline & Timetable Attendance
            </h1>
            <p className="text-xs text-slate-500">
              Period-wise classroom biometric logs and scheduled lecture cycles
            </p>
          </div>
        </div>

        <DailyTimetableLog />
      </div>
    </RoleGuard>
  );
}
