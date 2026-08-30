'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '@/context/AuthContext';
import { SubjectAttendance } from '@/types';
import { api } from '@/lib/api';
import SemesterSelector from '@/components/student/SemesterSelector';
import SubjectCardGrid from '@/components/student/SubjectCardGrid';
import WhatIfCalculator from '@/components/student/WhatIfCalculator';
import RecoveryPlanner from '@/components/student/RecoveryPlanner';
import RoleGuard from '@/components/layout/RoleGuard';
import { BookOpen, Loader2 } from 'lucide-react';

export default function StudentSubjectsPage() {
  const { user } = useAuth();
  const [semester, setSemester] = useState(user.semester || 6);
  const [subjects, setSubjects] = useState<SubjectAttendance[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedSimSubject, setSelectedSimSubject] = useState<SubjectAttendance | null>(null);

  const fetchSubjects = useCallback(async (sem: number) => {
    setIsLoading(true);
    try {
      const res = await api.getAttendance(sem);
      if (res.success && res.data.subjects) {
        setSubjects(res.data.subjects);
      }
    } catch (err) {
      console.error('Failed to load subjects:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSubjects(semester);

    const handleDataUpdate = () => {
      fetchSubjects(semester);
    };

    window.addEventListener('portal_data_updated', handleDataUpdate);
    return () => window.removeEventListener('portal_data_updated', handleDataUpdate);
  }, [semester, fetchSubjects]);

  const handleSimulateSubject = (sub: SubjectAttendance) => {
    setSelectedSimSubject(sub);
    const element = document.getElementById('margin-simulator');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <RoleGuard allowedRoles={['student']} actionDescription="view personal subject attendance metrics">
      <div className="space-y-6">
        {/* Page Header */}
        <div className="academic-card p-5 sm:p-6 bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900">
                Course-Wise Attendance Breakdown
              </h1>
              <p className="text-xs text-slate-500">
                Theory, practical lab, and elective attendance metrics for {user.name} ({user.registerNumber})
              </p>
            </div>
          </div>

          <SemesterSelector
            selectedSemester={semester}
            onSelectSemester={setSemester}
          />
        </div>

        {/* Subjects Grid */}
        {isLoading ? (
          <div className="academic-card p-10 text-center text-slate-400 bg-white border border-slate-200">
            <Loader2 className="w-6 h-6 mx-auto animate-spin mb-2 text-indigo-600" />
            <p className="text-xs">Loading course records...</p>
          </div>
        ) : (
          <SubjectCardGrid
            subjects={subjects}
            onSimulateSubject={handleSimulateSubject}
          />
        )}

        {/* What-If Simulator Section */}
        {subjects.length > 0 && (
          <WhatIfCalculator
            subjects={subjects}
            initialSubject={selectedSimSubject}
          />
        )}

        {/* Recovery Planner Section */}
        {subjects.length > 0 && (
          <RecoveryPlanner subjects={subjects} />
        )}
      </div>
    </RoleGuard>
  );
}
