'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import {
  GraduationCap,
  Bell,
  Menu,
  ShieldCheck,
  UserCheck,
  Building2,
  Calendar,
  Sparkles,
  X,
  CheckCircle2,
} from 'lucide-react';

interface NavbarProps {
  onToggleMobileMenu?: () => void;
}

export default function Navbar({ onToggleMobileMenu }: NavbarProps) {
  const { user, role, switchRole } = useAuth();
  const [showNotifications, setShowNotifications] = useState(false);

  const notifications = [
    {
      id: 1,
      title: 'CSE602 Compiler Lab',
      desc: 'Attendance marked: Present (Period 3-4)',
      time: '1 hour ago',
    },
    {
      id: 2,
      title: 'OD Clearance Endorsed',
      desc: 'Symposium leave token #REQ-2026-001 approved by Dr. K. Ramanathan.',
      time: '3 hours ago',
    },
    {
      id: 3,
      title: '75% Attendance Requirement',
      desc: 'Final eligibility review scheduled on Sept 15, 2026.',
      time: '1 day ago',
    },
  ];

  const handleSwitchPersona = () => {
    const nextRole = role === 'student' ? 'faculty_advisor' : 'student';
    switchRole(nextRole);
  };

  const isStudent = role === 'student';

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      {/* Top institutional bar */}
      <div className="bg-slate-800 text-slate-200 text-xs px-4 py-1.5 flex justify-between items-center tracking-wide">
        <div className="flex items-center gap-2 max-w-7xl mx-auto w-full">
          <Building2 className="w-3.5 h-3.5 text-indigo-400" />
          <span className="font-semibold text-slate-100">
            Apex Institute of Technology
          </span>
          <span className="hidden sm:inline text-slate-400">•</span>
          <span className="hidden sm:inline text-slate-300">
            Department of Computer Science & Engineering
          </span>
        </div>
      </div>

      {/* Main Navbar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-14">
          {/* Left: Mobile menu toggle + Context title */}
          <div className="flex items-center gap-3">
            <button
              onClick={onToggleMobileMenu}
              className="p-1.5 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 lg:hidden"
              aria-label="Toggle navigation menu"
            >
              <Menu className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500 hidden sm:inline">
                Academic Portal:
              </span>
              <span className="text-xs font-bold text-slate-900 px-2 py-0.5 rounded bg-slate-100 border border-slate-200">
                {isStudent ? 'Student Workspace' : 'Faculty Advisor Workspace'}
              </span>
            </div>
          </div>

          {/* Right actions: Switch Role pill & Notification bell */}
          <div className="flex items-center gap-2.5">
            {/* Quick 1-Click Role Switcher Pill */}
            <button
              onClick={handleSwitchPersona}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 transition-all"
              title="Click to toggle between Student and Faculty Advisor mode"
            >
              {isStudent ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-indigo-600" />
                  <span className="hidden sm:inline">Switch to</span>
                  <span>Advisor Mode</span>
                </>
              ) : (
                <>
                  <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
                  <span className="hidden sm:inline">Switch to</span>
                  <span>Student Mode</span>
                </>
              )}
            </button>

            {/* Notifications popover */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors relative"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-indigo-600 rounded-full ring-2 ring-white" />
              </button>

              {showNotifications && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-modal border border-slate-200 p-4 z-50">
                  <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                    <span className="font-bold text-xs text-slate-900">
                      Notifications
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {notifications.length} Unread
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto">
                    {notifications.map((n) => (
                      <div key={n.id} className="py-2.5 space-y-0.5">
                        <div className="flex justify-between items-start">
                          <span className="text-xs font-bold text-slate-900">
                            {n.title}
                          </span>
                          <span className="text-[10px] text-slate-400">
                            {n.time}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 leading-snug">
                          {n.desc}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2.5 border-t border-slate-100 text-center">
                    <button
                      onClick={() => setShowNotifications(false)}
                      className="text-xs font-semibold text-indigo-600 hover:underline"
                    >
                      Close Notifications
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
