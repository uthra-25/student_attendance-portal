'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  GraduationCap,
  LayoutDashboard,
  BookOpen,
  CalendarCheck2,
  AlertTriangle,
  FileCheck2,
  ShieldCheck,
  Calculator,
  TrendingUp,
  Clock,
  LogOut,
  UserCheck,
  X,
} from 'lucide-react';

interface SidebarProps {
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export default function Sidebar({ mobileOpen = false, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const { user, role, switchRole } = useAuth();

  const studentNavItems = [
    { name: 'Overview', href: '/student', icon: LayoutDashboard },
    { name: 'Course Attendance', href: '/student/subjects', icon: BookOpen },
    { name: 'Leave & OD Requests', href: '/student/leaves', icon: CalendarCheck2 },
    { name: 'Attendance Simulator', href: '/student#margin-simulator', icon: Calculator },
    { name: 'Recovery Plan', href: '/student#recovery-planner', icon: TrendingUp },
    { name: 'Lecture Logs', href: '/student/timetable', icon: Clock },
  ];

  const facultyNavItems = [
    { name: 'Overview', href: '/advisor', icon: LayoutDashboard },
    { name: 'Leave Approvals', href: '/advisor/approvals', icon: FileCheck2 },
    { name: 'Low Attendance (<75%)', href: '/advisor/alerts', icon: AlertTriangle },
    { name: 'Exemption Notes', href: '/advisor/exemptions', icon: ShieldCheck },
  ];

  const navItems = role === 'faculty_advisor' ? facultyNavItems : studentNavItems;

  const handleSwitchPersona = () => {
    const nextRole = role === 'student' ? 'faculty_advisor' : 'student';
    switchRole(nextRole);
  };

  return (
    <>
      {/* Mobile backdrop overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-xs lg:hidden transition-opacity"
          onClick={onCloseMobile}
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-200 ease-in-out lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0 shadow-modal' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div>
          <div className="h-16 px-5 flex items-center justify-between border-b border-slate-100">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-8 h-8 rounded-lg bg-slate-800 text-white flex items-center justify-center font-bold">
                <GraduationCap className="w-4 h-4 text-indigo-400" />
              </div>
              <div>
                <span className="font-bold text-sm text-slate-900 tracking-tight block">
                  CampusAttend
                </span>
                <span className="text-[10px] text-slate-500 font-medium block">
                  Academic Portal
                </span>
              </div>
            </Link>

            {onCloseMobile && (
              <button
                onClick={onCloseMobile}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 lg:hidden"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Persona Mode Switcher Card */}
          <div className="p-3 mx-3 mt-3 rounded-lg bg-slate-50 border border-slate-200">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-[10px] uppercase font-bold text-slate-500">
                Active Mode
              </span>
              <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-indigo-50 text-indigo-700 border border-indigo-100">
                {role === 'faculty_advisor' ? 'Advisor' : 'Student'}
              </span>
            </div>
            <button
              onClick={handleSwitchPersona}
              className="w-full py-1.5 px-2.5 rounded bg-white hover:bg-slate-100 text-slate-800 border border-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors shadow-subtle"
            >
              <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
              <span>Switch to {role === 'student' ? 'Faculty Advisor' : 'Student'}</span>
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1">
            <span className="px-3 text-[10px] uppercase font-bold tracking-wider text-slate-400 block mb-1">
              Navigation
            </span>
            {navItems.map((item) => {
              const isActive = pathname === item.href || (item.href !== '/student' && item.href !== '/advisor' && pathname.startsWith(item.href));
              const Icon = item.icon;

              return (
                <Link
                  key={item.name}
                  href={item.href}
                  onClick={() => onCloseMobile && onCloseMobile()}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-slate-800 text-white shadow-subtle'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-300' : 'text-slate-500'}`} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User Profile Footer */}
        <div className="p-3 border-t border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-2.5 p-2 rounded-lg bg-white border border-slate-200">
            <div className="w-8 h-8 rounded-lg bg-slate-100 text-slate-700 flex items-center justify-center font-bold text-xs">
              {user.name ? user.name.slice(0, 2).toUpperCase() : 'US'}
            </div>
            <div className="flex-1 min-w-0">
              <span className="text-xs font-bold text-slate-900 truncate block">
                {user.name}
              </span>
              <span className="text-[10px] text-slate-500 font-mono truncate block">
                {user.registerNumber || user.designation || 'B.E CSE'}
              </span>
            </div>
            <Link
              href="/login"
              title="Sign Out"
              className="p-1.5 text-slate-400 hover:text-slate-700 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </aside>
    </>
  );
}
