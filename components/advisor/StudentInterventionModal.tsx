'use client';

import React, { useState } from 'react';
import { LowAttendanceAlert } from '@/types';
import { useAuth } from '@/context/AuthContext';
import {
  X,
  Phone,
  Mail,
  AlertTriangle,
  Send,
  CheckCircle2,
  PlusCircle,
} from 'lucide-react';

interface StudentInterventionModalProps {
  student: LowAttendanceAlert | null;
  isOpen: boolean;
  onClose: () => void;
  onGrantExemption: (student: LowAttendanceAlert) => void;
}

export default function StudentInterventionModal({
  student,
  isOpen,
  onClose,
  onGrantExemption,
}: StudentInterventionModalProps) {
  const { addToast } = useAuth();
  const [noticeSent, setNoticeSent] = useState(false);

  if (!isOpen || !student) return null;

  const handleSendWarning = () => {
    setNoticeSent(true);
    addToast({
      type: 'success',
      title: 'Notice Dispatched',
      message: `Official attendance shortage intimation sent to ${student.parentName} (${student.parentContact}).`,
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-lg w-full p-5 sm:p-6 shadow-modal border border-slate-200 relative">
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Student Intervention Profile
            </h3>
            <p className="text-xs text-slate-500 font-mono mt-0.5">
              {student.studentName} ({student.studentRegNo}) • Sem {student.semester}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 space-y-4 text-xs">
          {/* Overall Attendance Banner */}
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-500 block">
                Overall Aggregate Attendance
              </span>
              <span className="text-xl font-bold text-slate-900 mt-0.5 block">
                {student.overallAttendance}%
              </span>
            </div>
            <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
              student.severity === 'critical'
                ? 'bg-rose-50 text-rose-700 border-rose-200'
                : 'bg-amber-50 text-amber-700 border-amber-200'
            }`}>
              {student.severity === 'critical' ? 'Critical (<65%)' : 'Shortage Alert (65–74%)'}
            </span>
          </div>

          {/* Deficit Course Breakdown */}
          <div>
            <span className="text-xs font-bold text-slate-800 block mb-1.5">
              Deficit Subjects Below 75% Requirement:
            </span>
            <div className="space-y-1.5">
              {student.criticalSubjects.map((sub) => (
                <div
                  key={sub.code}
                  className="p-2.5 rounded-lg bg-white border border-slate-200 flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-mono font-bold text-slate-800 mr-1.5">{sub.code}:</span>
                    <span className="text-slate-600">{sub.name}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-bold text-rose-600 mr-2">{sub.percentage}%</span>
                    <span className="text-[11px] text-slate-500 font-mono">
                      (Deficit: {sub.deficitHours} hrs)
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Parent Contact Details */}
          <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5 text-xs">
            <span className="text-[11px] uppercase font-bold text-slate-500 block">
              Parent / Guardian Record:
            </span>
            <div className="flex justify-between">
              <span className="text-slate-500">Name:</span>
              <strong className="text-slate-800">{student.parentName}</strong>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Contact:</span>
              <span className="flex items-center gap-1 font-mono text-slate-800">
                <Phone className="w-3 h-3 text-slate-400" />
                {student.parentContact}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Email:</span>
              <span className="flex items-center gap-1 text-slate-800">
                <Mail className="w-3 h-3 text-slate-400" />
                {student.parentEmail}
              </span>
            </div>
          </div>

          {/* Intervention Actions */}
          <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={handleSendWarning}
              disabled={noticeSent}
              className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                noticeSent
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-white hover:bg-slate-50 text-slate-700 border border-slate-200'
              }`}
            >
              {noticeSent ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Notice Dispatched
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5 text-slate-500" />
                  Send Warning Notice
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                onClose();
                onGrantExemption(student);
              }}
              className="px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold shadow-subtle flex items-center gap-1.5"
            >
              <PlusCircle className="w-3.5 h-3.5 text-indigo-300" />
              Add Exemption Note
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
