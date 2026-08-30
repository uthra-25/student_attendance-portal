'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import {
  BatchStats,
  LeaveRequest,
  LowAttendanceAlert,
  ExemptionNote,
} from '@/types';
import { api } from '@/lib/api';
import AdvisorHero from '@/components/advisor/AdvisorHero';
import LeaveApprovalQueue from '@/components/advisor/LeaveApprovalQueue';
import LowAttendanceTable from '@/components/advisor/LowAttendanceTable';
import ExemptionModal from '@/components/advisor/ExemptionModal';
import ExemptionAuditList from '@/components/advisor/ExemptionAuditList';
import DeficitExportModal from '@/components/advisor/DeficitExportModal';
import RoleGuard from '@/components/layout/RoleGuard';
import { Loader2 } from 'lucide-react';
import { BATCH_STATS } from '@/lib/mockData';

export default function AdvisorDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState<BatchStats>(BATCH_STATS);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [alerts, setAlerts] = useState<LowAttendanceAlert[]>([]);
  const [exemptions, setExemptions] = useState<ExemptionNote[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isExemptionModalOpen, setIsExemptionModalOpen] = useState(false);
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [selectedStudentForExemption, setSelectedStudentForExemption] = useState<{
    studentName: string;
    studentRegNo: string;
    studentId: string;
  } | null>(null);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [statsRes, leavesRes, alertsRes, exemptionsRes] = await Promise.all([
        api.getBatchStats(),
        api.getLeaveRequests(),
        api.getLowAttendanceAlerts(),
        api.getExemptions(),
      ]);

      if (statsRes.success && statsRes.data) setStats(statsRes.data);
      if (leavesRes.success && leavesRes.data) setLeaveRequests(leavesRes.data);
      if (alertsRes.success && alertsRes.data) setAlerts(alertsRes.data);
      if (exemptionsRes.success && exemptionsRes.data) setExemptions(exemptionsRes.data);
    } catch (err) {
      console.error('Failed to load advisor data:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();

    const handleDataUpdate = () => {
      fetchData();
    };

    window.addEventListener('portal_data_updated', handleDataUpdate);
    return () => window.removeEventListener('portal_data_updated', handleDataUpdate);
  }, [fetchData]);

  const handleGrantExemptionClick = (student: LowAttendanceAlert) => {
    setSelectedStudentForExemption({
      studentName: student.studentName,
      studentRegNo: student.studentRegNo,
      studentId: student.studentId,
    });
    setIsExemptionModalOpen(true);
  };

  return (
    <RoleGuard
      allowedRoles={['faculty_advisor']}
      actionDescription="access Faculty Advisor administrative controls, evaluate leave requests, and view batch attendance alerts"
    >
      <div className="space-y-6">
        {/* Advisor Hero & KPIs */}
        <AdvisorHero
          user={user}
          stats={stats}
          onOpenExemptionModal={() => {
            setSelectedStudentForExemption(null);
            setIsExemptionModalOpen(true);
          }}
          onOpenExportModal={() => setIsExportModalOpen(true)}
        />

        {/* Leave / OD Approval Queue */}
        <section id="approval-queue" className="space-y-3">
          <LeaveApprovalQueue
            requests={leaveRequests}
            onReviewed={fetchData}
          />
        </section>

        {/* Low-Attendance Alert List (<75%) */}
        <section id="alerts-list" className="space-y-3">
          <LowAttendanceTable
            alerts={alerts}
            onGrantExemption={handleGrantExemptionClick}
          />
        </section>

        {/* Granted Exemption Notes Audit Trail */}
        <section id="exemptions" className="space-y-3">
          <ExemptionAuditList exemptions={exemptions} />
        </section>

        {/* Exemption Creation Modal */}
        <ExemptionModal
          isOpen={isExemptionModalOpen}
          onClose={() => {
            setIsExemptionModalOpen(false);
            setSelectedStudentForExemption(null);
          }}
          defaultStudent={selectedStudentForExemption}
          onSuccess={fetchData}
        />

        {/* Deficit Report & Parent Notice Modal */}
        <DeficitExportModal
          isOpen={isExportModalOpen}
          onClose={() => setIsExportModalOpen(false)}
          alerts={alerts}
        />
      </div>
    </RoleGuard>
  );
}
