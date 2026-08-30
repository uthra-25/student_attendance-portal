'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { LowAttendanceAlert } from '@/types';
import { api } from '@/lib/api';
import LowAttendanceTable from '@/components/advisor/LowAttendanceTable';
import ExemptionModal from '@/components/advisor/ExemptionModal';
import DeficitExportModal from '@/components/advisor/DeficitExportModal';
import RoleGuard from '@/components/layout/RoleGuard';
import { AlertTriangle, Download, Loader2 } from 'lucide-react';

export default function AdvisorAlertsPage() {
  const [alerts, setAlerts] = useState<LowAttendanceAlert[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isExemptionModalOpen, setIsExemptionModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<{
    studentName: string;
    studentRegNo: string;
    studentId: string;
  } | null>(null);

  const fetchAlerts = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.getLowAttendanceAlerts();
      if (res.success && res.data) {
        setAlerts(res.data);
      }
    } catch (err) {
      console.error('Failed to load alerts:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();

    const handleDataUpdate = () => {
      fetchAlerts();
    };

    window.addEventListener('portal_data_updated', handleDataUpdate);
    return () => window.removeEventListener('portal_data_updated', handleDataUpdate);
  }, [fetchAlerts]);

  const handleGrantExemption = (student: LowAttendanceAlert) => {
    setSelectedStudent({
      studentName: student.studentName,
      studentRegNo: student.studentRegNo,
      studentId: student.studentId,
    });
    setIsExemptionModalOpen(true);
  };

  return (
    <RoleGuard allowedRoles={['faculty_advisor']} actionDescription="view batch low-attendance alert lists">
      <div className="space-y-6">
        <div className="academic-card p-5 sm:p-6 bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center font-bold">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900">
                Low Attendance Alerts (&lt;75% Threshold)
              </h1>
              <p className="text-xs text-slate-500">
                Students requiring academic intervention, remedial attendance, or parent notification
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsExportModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-all shadow-subtle"
          >
            <Download className="w-4 h-4 text-indigo-300" />
            Export Deficit Report
          </button>
        </div>

        {isLoading ? (
          <div className="academic-card p-10 text-center text-slate-400 bg-white border border-slate-200">
            <Loader2 className="w-6 h-6 mx-auto animate-spin mb-2 text-indigo-600" />
            <p className="text-xs">Loading alert records...</p>
          </div>
        ) : (
          <LowAttendanceTable
            alerts={alerts}
            onGrantExemption={handleGrantExemption}
          />
        )}

        <ExemptionModal
          isOpen={isExemptionModalOpen}
          onClose={() => {
            setIsExemptionModalOpen(false);
            setSelectedStudent(null);
          }}
          defaultStudent={selectedStudent}
          onSuccess={fetchAlerts}
        />

        <DeficitExportModal
          isOpen={isExportModalOpen}
          onClose={() => setIsExportModalOpen(false)}
          alerts={alerts}
        />
      </div>
    </RoleGuard>
  );
}
