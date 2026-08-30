'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { SubjectAttendance, LeaveRequest } from '@/types';
import { api } from '@/lib/api';
import LeaveRequestModal from '@/components/student/LeaveRequestModal';
import RequestHistoryTable from '@/components/student/RequestHistoryTable';
import RoleGuard from '@/components/layout/RoleGuard';
import { CalendarCheck2, PlusCircle, Loader2 } from 'lucide-react';

export default function StudentLeavesPage() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<SubjectAttendance[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [attRes, leavesRes] = await Promise.all([
        api.getAttendance(user.semester || 6),
        api.getLeaveRequests(user.id),
      ]);

      if (attRes.success && attRes.data.subjects) setSubjects(attRes.data.subjects);
      if (leavesRes.success && leavesRes.data) setLeaveRequests(leavesRes.data);
    } catch (err) {
      console.error('Failed to load leave data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user.id, user.semester]);

  useEffect(() => {
    fetchData();

    const handleDataUpdate = () => {
      fetchData();
    };

    window.addEventListener('portal_data_updated', handleDataUpdate);
    return () => window.removeEventListener('portal_data_updated', handleDataUpdate);
  }, [fetchData]);

  const handleLeaveSubmitted = (newRequest: LeaveRequest) => {
    setLeaveRequests((prev) => [newRequest, ...prev]);
    fetchData();
  };

  return (
    <RoleGuard allowedRoles={['student']} actionDescription="manage student leave and On-Duty requests">
      <div className="space-y-6">
        {/* Header with Apply Action */}
        <div className="academic-card p-5 sm:p-6 bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <CalendarCheck2 className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900">
                Leave & On-Duty (OD) Management
              </h1>
              <p className="text-xs text-slate-500">
                Submit formal absence intimations, view advisor remarks, and access digital clearance passes
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsLeaveModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-all shadow-subtle"
          >
            <PlusCircle className="w-4 h-4 text-indigo-300" />
            Apply New Leave / OD
          </button>
        </div>

        {/* Request History Table */}
        {isLoading ? (
          <div className="academic-card p-10 text-center text-slate-400 bg-white">
            <Loader2 className="w-6 h-6 mx-auto animate-spin mb-2 text-indigo-600" />
            <p className="text-xs">Loading application records...</p>
          </div>
        ) : (
          <RequestHistoryTable requests={leaveRequests} />
        )}

        {/* Leave Application Modal */}
        <LeaveRequestModal
          isOpen={isLeaveModalOpen}
          onClose={() => setIsLeaveModalOpen(false)}
          subjects={subjects}
          onSuccess={handleLeaveSubmitted}
        />
      </div>
    </RoleGuard>
  );
}
