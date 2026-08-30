'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { LeaveRequest } from '@/types';
import { api } from '@/lib/api';
import LeaveApprovalQueue from '@/components/advisor/LeaveApprovalQueue';
import RoleGuard from '@/components/layout/RoleGuard';
import { FileCheck2, Loader2 } from 'lucide-react';

export default function AdvisorApprovalsPage() {
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchRequests = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.getLeaveRequests();
      if (res.success && res.data) {
        setLeaveRequests(res.data);
      }
    } catch (err) {
      console.error('Failed to load leave requests:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRequests();

    const handleDataUpdate = () => {
      fetchRequests();
    };

    window.addEventListener('portal_data_updated', handleDataUpdate);
    return () => window.removeEventListener('portal_data_updated', handleDataUpdate);
  }, [fetchRequests]);

  return (
    <RoleGuard allowedRoles={['faculty_advisor']} actionDescription="manage student leave and On-Duty approvals">
      <div className="space-y-6">
        <div className="academic-card p-5 sm:p-6 bg-white border border-slate-200 flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-bold text-slate-900">
              Student Leave & On-Duty Approval Workspace
            </h1>
            <p className="text-xs text-slate-500">
              Evaluate student justifications, verify documents, and apply OD attendance regularization
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="academic-card p-10 text-center text-slate-400 bg-white border border-slate-200">
            <Loader2 className="w-6 h-6 mx-auto animate-spin mb-2 text-indigo-600" />
            <p className="text-xs">Loading pending applications...</p>
          </div>
        ) : (
          <LeaveApprovalQueue
            requests={leaveRequests}
            onReviewed={fetchRequests}
          />
        )}
      </div>
    </RoleGuard>
  );
}
