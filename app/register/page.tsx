'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { Role, User } from '@/types';
import { findStudentByRegNo, findFacultyByStaffId, STUDENT_ROSTER } from '@/lib/mockData';
import { getInitials } from '@/lib/utils';
import {
  GraduationCap,
  ShieldCheck,
  Building2,
  ArrowRight,
  User as UserIcon,
  Calendar,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { registerAccount } = useAuth();

  const [activeTab, setActiveTab] = useState<Role>('student');

  // Student Registration State
  const [studentRegNo, setStudentRegNo] = useState('717822P101');
  const [studentDob, setStudentDob] = useState('2004-06-15');
  const [matchedStudent, setMatchedStudent] = useState<ReturnType<typeof findStudentByRegNo>>(
    findStudentByRegNo('717822P101')
  );

  // Faculty Registration State
  const [facultyStaffId, setFacultyStaffId] = useState('FAC-0492');
  const [facultyDob, setFacultyDob] = useState('1978-08-12');
  const [matchedFaculty, setMatchedFaculty] = useState<ReturnType<typeof findFacultyByStaffId>>(
    findFacultyByStaffId('FAC-0492')
  );

  const [errorMessage, setErrorMessage] = useState('');

  // Live lookup when student enters register number
  useEffect(() => {
    if (studentRegNo.trim()) {
      const match = findStudentByRegNo(studentRegNo);
      setMatchedStudent(match);
    } else {
      setMatchedStudent(undefined);
    }
  }, [studentRegNo]);

  // Live lookup when faculty enters staff ID
  useEffect(() => {
    if (facultyStaffId.trim()) {
      const match = findFacultyByStaffId(facultyStaffId);
      setMatchedFaculty(match);
    } else {
      setMatchedFaculty(undefined);
    }
  }, [facultyStaffId]);

  const handleStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!studentRegNo.trim() || !studentDob) {
      setErrorMessage('Please enter both your Register Number and Date of Birth.');
      return;
    }

    const regUpper = studentRegNo.trim().toUpperCase();
    const existing = findStudentByRegNo(regUpper);

    let studentName = existing?.name || (regUpper.includes('P101') ? 'Uthra S' : `Student (${regUpper})`);
    let semester = existing?.semester || 6;
    let section = existing?.section || 'A';
    let department = existing?.department || 'Department of Computer Science & Engineering';
    let advisorName = existing?.advisorName || 'Dr. K. Ramanathan';
    let email = existing?.email || `${studentName.toLowerCase().replace(/\s+/g, '.')}@annauniv.edu`;

    const newUser: User = {
      id: `usr_student_${regUpper.toLowerCase()}`,
      name: studentName,
      email,
      role: 'student',
      registerNumber: regUpper,
      department,
      semester,
      section,
      advisorName,
      phone: existing?.phone || '+91 98401 23456',
    };

    registerAccount(newUser);
    router.push('/student');
  };

  const handleFacultySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!facultyStaffId.trim() || !facultyDob) {
      setErrorMessage('Please enter both your Staff ID and Date of Birth.');
      return;
    }

    const staffUpper = facultyStaffId.trim().toUpperCase();
    const existing = findFacultyByStaffId(staffUpper);

    let advisorName = existing?.name || (staffUpper.includes('0492') ? 'Dr. K. Ramanathan' : `Faculty Advisor (${staffUpper})`);
    let designation = existing?.designation || 'Associate Professor & Class Advisor';
    let department = existing?.department || 'Department of Computer Science & Engineering';
    let email = existing?.email || `faculty.${staffUpper.toLowerCase()}@annauniv.edu`;

    const newUser: User = {
      id: `usr_advisor_${staffUpper.toLowerCase()}`,
      name: advisorName,
      email,
      role: 'faculty_advisor',
      designation,
      department,
      section: existing?.assignedSection || 'CSE-VI A',
      phone: existing?.phone || '+91 94441 98765',
    };

    registerAccount(newUser);
    router.push('/advisor');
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
            CampusAttend Registration
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Apex Institute of Technology • Department of CSE
          </p>
        </div>

        {/* Dual Tab Switcher: Student vs Faculty */}
        <div className="mt-5">
          <div className="flex rounded-lg bg-slate-100 p-0.5 border border-slate-200">
            <button
              type="button"
              onClick={() => {
                setActiveTab('student');
                setErrorMessage('');
              }}
              className={`flex-1 py-2 rounded text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'student'
                  ? 'bg-white text-slate-900 shadow-subtle border border-slate-200'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <GraduationCap className="w-3.5 h-3.5 text-indigo-600" />
              Student
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('faculty_advisor');
                setErrorMessage('');
              }}
              className={`flex-1 py-2 rounded text-xs font-semibold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'faculty_advisor'
                  ? 'bg-slate-800 text-white shadow-subtle'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-300" />
              Faculty
            </button>
          </div>
        </div>

        {errorMessage && (
          <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Student Registration Form */}
        {activeTab === 'student' ? (
          <form onSubmit={handleStudentSubmit} className="mt-5 space-y-3.5 text-xs">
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
                  placeholder="e.g. 717822P101"
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 font-mono text-xs bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 uppercase"
                  required
                />
              </div>
            </div>

            {/* Live match card */}
            {matchedStudent && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-emerald-950">{matchedStudent.name}</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                </div>
                <p className="text-[11px] text-emerald-800 mt-0.5">
                  Semester {matchedStudent.semester} (Sec {matchedStudent.section}) • Advisor: {matchedStudent.advisorName}
                </p>
              </div>
            )}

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

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold shadow-subtle flex items-center justify-center gap-1.5 mt-5 transition-all"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-300" />
              Verify & Enter Student Portal
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        ) : (
          /* Faculty Registration Form */
          <form onSubmit={handleFacultySubmit} className="mt-5 space-y-3.5 text-xs">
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
                  placeholder="e.g. FAC-0492"
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 font-mono text-xs bg-white text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500 uppercase"
                  required
                />
              </div>
            </div>

            {matchedFaculty && (
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900">{matchedFaculty.name}</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-indigo-600" />
                </div>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  {matchedFaculty.designation} • {matchedFaculty.assignedSection}
                </p>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Date of Birth
              </label>
              <div className="relative">
                <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                <input
                  type="date"
                  value={facultyDob}
                  onChange={(e) => setFacultyDob(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-xs bg-white text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold shadow-subtle flex items-center justify-center gap-1.5 mt-5 transition-all"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-indigo-300" />
              Verify & Enter Faculty Workspace
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </form>
        )}

        {/* Quick select demo student */}
        <div className="mt-5 pt-3.5 border-t border-slate-100">
          <p className="text-[11px] text-slate-500 mb-1.5">
            Quick Persona Select:
          </p>
          <div className="flex flex-wrap gap-1">
            {STUDENT_ROSTER.slice(0, 3).map((s) => (
              <button
                type="button"
                key={s.registerNumber}
                onClick={() => {
                  setStudentRegNo(s.registerNumber);
                  setStudentDob(s.dob);
                  setActiveTab('student');
                }}
                className="text-[10px] px-2 py-0.5 rounded bg-slate-100 hover:bg-slate-200 text-slate-700 font-mono transition-colors border border-slate-200"
              >
                {s.name} ({s.registerNumber})
              </button>
            ))}
          </div>
        </div>

        {/* Footer link to login */}
        <div className="mt-4 text-center text-xs text-slate-500">
          Already registered?{' '}
          <Link href="/login" className="text-indigo-600 font-semibold hover:underline">
            Sign In Directly
          </Link>
        </div>
      </div>
    </div>
  );
}
