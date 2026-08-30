'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { SubjectAttendance, LeaveRequest } from '@/types';
import { api } from '@/lib/api';
import AttendanceHero from '@/components/student/AttendanceHero';
import SemesterSelector from '@/components/student/SemesterSelector';
import SubjectCardGrid from '@/components/student/SubjectCardGrid';
import LeaveRequestModal from '@/components/student/LeaveRequestModal';
import RequestHistoryTable from '@/components/student/RequestHistoryTable';
import WhatIfCalculator from '@/components/student/WhatIfCalculator';
import RecoveryPlanner from '@/components/student/RecoveryPlanner';
import DailyTimetableLog from '@/components/student/DailyTimetableLog';
import RoleGuard from '@/components/layout/RoleGuard';
import { Loader2 } from 'lucide-react';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [semester, setSemester] = useState(6);
  const [subjects, setSubjects] = useState<SubjectAttendance[]>([]);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLeaveModalOpen, setIsLeaveModalOpen] = useState(false);
  const [selectedSimSubject, setSelectedSimSubject] = useState<SubjectAttendance | null>(null);

  const fetchData = useCallback(async (sem: number) => {
    setIsLoading(true);
    try {
      const [attRes, leavesRes] = await Promise.all([
        api.getAttendance(sem),
        api.getLeaveRequests(user.id),
      ]);

      if (attRes.success && attRes.data.subjects) {
        setSubjects(attRes.data.subjects);
      }
      if (leavesRes.success && leavesRes.data) {
        setLeaveRequests(leavesRes.data);
      }
    } catch (err) {
      console.error('Failed to load student data:', err);
    } finally {
      setIsLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    fetchData(semester);

    const handleDataUpdate = () => {
      fetchData(semester);
    };

    window.addEventListener('portal_data_updated', handleDataUpdate);
    return () => window.removeEventListener('portal_data_updated', handleDataUpdate);
  }, [semester, fetchData]);

  const handleSemesterChange = (newSem: number) => {
    setSemester(newSem);
  };

  const handleLeaveSubmitted = (newRequest: LeaveRequest) => {
    setLeaveRequests((prev) => [newRequest, ...prev]);
    fetchData(semester);
  };

  const handleSimulateSubject = (sub: SubjectAttendance) => {
    setSelectedSimSubject(sub);
    const element = document.getElementById('margin-simulator');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const pendingCount = leaveRequests.filter((r) => r.status === 'Pending').length;

  return (
    <div className="space-y-6">
      {/* Top Attendance Overview & 4 Summary Cards */}
      <AttendanceHero
        user={user}
        subjects={subjects}
        pendingRequestsCount={pendingCount}
        onOpenLeaveModal={() => setIsLeaveModalOpen(true)}
        onOpenWhatIf={() => {
          const el = document.getElementById('margin-simulator');
          el?.scrollIntoView({ behavior: 'smooth' });
        }}
      />

      {/* Semester Filter */}
      <SemesterSelector
        selectedSemester={semester}
        onSelectSemester={handleSemesterChange}
      />

      {/* Subject-Wise Attendance Breakdown */}
      <section id="subject-metrics" className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Subject-Wise Attendance Breakdown
            </h2>
            <p className="text-xs text-slate-500">
              Official university metrics for Semester {semester}
            </p>
          </div>
        </div>

        {isLoading ? (
          <div className="academic-card p-10 text-center text-slate-400 bg-white">
            <Loader2 className="w-6 h-6 mx-auto animate-spin mb-2 text-indigo-600" />
            <p className="text-xs">Loading course metrics...</p>
          </div>
        ) : (
          <SubjectCardGrid
            subjects={subjects}
            onSimulateSubject={handleSimulateSubject}
          />
        )}
      </section>

      {/* Attendance Simulator Tool */}
      {subjects.length > 0 && (
        <WhatIfCalculator
          subjects={subjects}
          initialSubject={selectedSimSubject}
        />
      )}

      {/* Attendance Recovery Planner */}
      {subjects.length > 0 && (
        <RecoveryPlanner subjects={subjects} />
      )}

      {/* Leave & OD Request History */}
      <section id="leave-requests" className="space-y-3">
        <RequestHistoryTable requests={leaveRequests} />
      </section>

      {/* Hourly Timetable Lecture Timeline */}
      <section className="space-y-3">
        <DailyTimetableLog />
      </section>

      {/* Leave Application Modal */}
      <LeaveRequestModal
        isOpen={isLeaveModalOpen}
        onClose={() => setIsLeaveModalOpen(false)}
        subjects={subjects}
        onSuccess={handleLeaveSubmitted}
      />
    </div>
  );
}
