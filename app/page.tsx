'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import StudentDashboard from '@/app/student/page';
import AdvisorDashboard from '@/app/advisor/page';
import {
  GraduationCap,
  ShieldCheck,
  BookOpen,
  CalendarCheck2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Clock,
  CheckCircle2,
  Building2,
  Sparkles,
} from 'lucide-react';

export default function RootPage() {
  const { user, role, switchRole } = useAuth();
  const [viewMode, setViewMode] = useState<'dashboard' | 'landing'>('dashboard');

  return (
    <div className="space-y-8">
      {/* Top Banner Toggle */}
      <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-700">
            Active View:
          </span>
          <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800 border border-slate-200">
            {role === 'faculty_advisor' ? 'Faculty Advisor Mode' : 'Student Mode'}
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            onClick={() => setViewMode(viewMode === 'dashboard' ? 'landing' : 'dashboard')}
            className="px-3 py-1 rounded-md text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            {viewMode === 'dashboard' ? 'View Landing Page' : 'Go to Live Portal'}
          </button>
        </div>
      </div>

      {viewMode === 'landing' ? (
        /* Academic Landing Page (Section 5) */
        <div className="space-y-12 py-4">
          {/* Hero Section */}
          <div className="text-center max-w-3xl mx-auto space-y-4 py-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-semibold">
              <GraduationCap className="w-3.5 h-3.5" />
              <span>CampusAttend Academic ERP</span>
            </div>

            <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight uppercase leading-tight">
              Smarter Attendance.<br />
              Simpler Academic Management.
            </h1>

            <p className="text-sm sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
              A simple platform for students and faculty to manage attendance,
              leave requests, and academic interventions.
            </p>

            <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => {
                  switchRole('student');
                  setViewMode('dashboard');
                }}
                className="px-5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-all shadow-subtle flex items-center gap-2"
              >
                <span>Get Started as Student</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <button
                onClick={() => {
                  switchRole('faculty_advisor');
                  setViewMode('dashboard');
                }}
                className="px-5 py-2.5 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition-all shadow-subtle flex items-center gap-2"
              >
                <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                <span>Faculty Advisor Portal</span>
              </button>
            </div>
          </div>

          {/* Why CampusAttend Section (Section 5) */}
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="text-center">
              <h2 className="text-lg sm:text-xl font-bold text-slate-900">
                Why CampusAttend?
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Engineered for clarity, institutional accuracy, and student success
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Feature 1 */}
              <div className="academic-card p-5 bg-white border border-slate-200">
                <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
                  <BookOpen className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-1">
                  Attendance Tracking
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Monitor subject-wise attendance, filter by semester, and track eligibility thresholds.
                </p>
              </div>

              {/* Feature 2 */}
              <div className="academic-card p-5 bg-white border border-slate-200">
                <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
                  <CalendarCheck2 className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-1">
                  Leave & OD Requests
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Submit and track requests easily with smart projected attendance analysis and digital pass generation.
                </p>
              </div>

              {/* Feature 3 */}
              <div className="academic-card p-5 bg-white border border-slate-200">
                <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center mb-3">
                  <AlertTriangle className="w-4 h-4 text-amber-600" />
                </div>
                <h3 className="text-sm font-bold text-slate-900 mb-1">
                  Early Alerts
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Identify attendance risks early, view deficit alerts, and formulate recovery plans before exams.
                </p>
              </div>
            </div>
          </div>

          {/* Simple Academic Footer Tagline */}
          <div className="text-center pt-6 border-t border-slate-200">
            <p className="text-xs font-semibold text-slate-500 tracking-wide uppercase">
              Simple. Clear. Built for academic life.
            </p>
          </div>
        </div>
      ) : (
        /* Active Role Dashboard */
        <div>
          {role === 'faculty_advisor' ? (
            <AdvisorDashboard />
          ) : (
            <StudentDashboard />
          )}
        </div>
      )}
    </div>
  );
}
