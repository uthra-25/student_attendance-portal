'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Role } from '@/types';
import {
  GraduationCap,
  ShieldCheck,
  ArrowRight,
  Lock,
  User as UserIcon,
  Calendar,
} from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { switchRole } = useAuth();
  const [selectedRole, setSelectedRole] = useState<Role>('student');
  const [studentRegNo, setStudentRegNo] = useState('717822P101');
  const [studentDob, setStudentDob] = useState('2004-06-15');
  const [facultyStaffId, setFacultyStaffId] = useState('FAC-0492');
  const [password, setPassword] = useState('••••••••');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    switchRole(selectedRole);
    if (selectedRole === 'faculty_advisor') {
      router.push('/advisor');
    } else {
      router.push('/student');
    }
  };

  return (
    <div className="max-w-md mx-auto py-8 sm:py-12">
      <div className="academic-card p-6 sm:p-8 bg-white border border-slate-200 shadow-card">
        {/* Institutional Header */}
        <div className="text-center pb-5 border-b border-slate-100">
          <div className="w-10 h-10 mx-auto rounded-lg bg-slate-800 text-white flex items-center justify-center font-bold mb-2.5">
            <GraduationCap className="w-5 h-5 text-indigo-400" />
          </div>
          <h1 className="text-lg font-bold text-slate-900">
            CampusAttend Sign In
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Apex Institute of Technology • Department of CSE
          </p>
        </div>

        {/* Role Toggle */}
        <div className="mt-5">
          <div className="flex rounded-lg bg-slate-100 p-0.5 border border-slate-200">
            <button
              type="button"
              onClick={() => setSelectedRole('student')}
              className={`flex-1 py-2 rounded text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                selectedRole === 'student'
                  ? 'bg-white text-slate-900 shadow-subtle border border-slate-200'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
              Student
            </button>

            <button
              type="button"
              onClick={() => setSelectedRole('faculty_advisor')}
              className={`flex-1 py-2 rounded text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                selectedRole === 'faculty_advisor'
                  ? 'bg-slate-800 text-white shadow-subtle'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-300" />
              Faculty Advisor
            </button>
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="mt-5 space-y-3.5 text-xs">
          {selectedRole === 'student' ? (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Register Number
                </label>
                <div className="relative">
                  <UserIcon className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  <input
                    type="text"
                    value={studentRegNo}
                    onChange={(e) => setStudentRegNo(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 font-mono text-xs bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 uppercase"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Date of Birth (DOB)
                </label>
                <div className="relative">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  <input
                    type="date"
                    value={studentDob}
                    onChange={(e) => setStudentDob(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-xs bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    required
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Faculty Staff ID
                </label>
                <div className="relative">
                  <UserIcon className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  <input
                    type="text"
                    value={facultyStaffId}
                    onChange={(e) => setFacultyStaffId(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 font-mono text-xs bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500 uppercase"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-xs bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    required
                  />
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold shadow-subtle flex items-center justify-center gap-1.5 mt-5 transition-all"
          >
            Sign In to {selectedRole === 'student' ? 'Student Workspace' : 'Advisor Workspace'}
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </form>

        <div className="mt-5 pt-3.5 border-t border-slate-100 text-center text-xs text-slate-500">
          First-time student or faculty?{' '}
          <Link href="/register" className="text-indigo-600 font-semibold hover:underline">
            Register Account
          </Link>
        </div>
      </div>
    </div>
  );
}
