'use client';

import React, { useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Navbar from '@/components/layout/Navbar';
import ToastContainer from '@/components/common/ToastContainer';
import { GraduationCap } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { role } = useAuth();

  return (
    <div className="min-h-screen flex bg-brand-50 text-slate-800 font-sans antialiased">
      {/* Desktop & Mobile Sidebar */}
      <Sidebar
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top Navbar */}
        <Navbar onToggleMobileMenu={() => setMobileSidebarOpen(!mobileSidebarOpen)} />

        {/* Dynamic Route Children */}
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          {children}
        </main>

        {/* Footer */}
        <footer className="mt-auto border-t border-slate-200 bg-white py-6 px-4 sm:px-6 lg:px-8 text-xs text-slate-500">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-slate-800 text-white flex items-center justify-center font-bold text-xs">
                <GraduationCap className="w-4 h-4 text-indigo-400" />
              </div>
              <div>
                <p className="font-semibold text-slate-800">
                  CampusAttend ERP • Academic Portal
                </p>
                <p className="text-[11px] text-slate-500">
                  Apex Institute of Technology • Department of Computer Science & Engineering
                </p>
              </div>
            </div>

            <div className="text-center sm:text-right text-[11px]">
              <p className="text-slate-600 font-medium">
                Academic Year 2026–2027 • Even Semester
              </p>
              <p className="text-slate-400 mt-0.5">
                RBAC Active: <span className="text-slate-700 font-semibold">{role === 'faculty_advisor' ? 'Faculty Advisor' : 'Student (Uthra S)'}</span>
              </p>
            </div>
          </div>
        </footer>
      </div>

      <ToastContainer />
    </div>
  );
}
