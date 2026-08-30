'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { SubjectAttendance, LeaveCategory, LeaveRequest } from '@/types';
import { api } from '@/lib/api';
import { calculateOverallAttendance, calculatePercentage } from '@/lib/utils';
import {
  X,
  Calendar,
  FileText,
  Upload,
  CheckCircle2,
  Clock,
  Paperclip,
  Trash2,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';

interface LeaveRequestModalProps {
  isOpen: boolean;
  onClose: () => void;
  subjects: SubjectAttendance[];
  onSuccess: (newRequest: LeaveRequest) => void;
}

export default function LeaveRequestModal({
  isOpen,
  onClose,
  subjects,
  onSuccess,
}: LeaveRequestModalProps) {
  const { user, addToast } = useAuth();

  const [requestType, setRequestType] = useState<'Leave' | 'On Duty'>('On Duty');
  const [category, setCategory] = useState<LeaveCategory>('On-Duty Symposium');
  const [startDate, setStartDate] = useState('2026-09-03');
  const [endDate, setEndDate] = useState('2026-09-04');
  const [reason, setReason] = useState('');
  const [selectedSubjects, setSelectedSubjects] = useState<
    { code: string; name: string; periods: number }[]
  >([
    { code: 'CS8601', name: 'Mobile Computing', periods: 2 },
    { code: 'CS8602', name: 'Compiler Design', periods: 2 },
  ]);
  const [attachedFile, setAttachedFile] = useState<{ name: string; size: string } | null>({
    name: 'Symposium_Invitation_Letter.pdf',
    size: '1.2 MB',
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  // Toggle subject selection
  const handleToggleSubject = (sub: SubjectAttendance) => {
    const exists = selectedSubjects.find((s) => s.code === sub.code);
    if (exists) {
      setSelectedSubjects(selectedSubjects.filter((s) => s.code !== sub.code));
    } else {
      setSelectedSubjects([
        ...selectedSubjects,
        { code: sub.code, name: sub.name, periods: sub.category === 'Lab' ? 3 : 2 },
      ]);
    }
  };

  const handlePeriodChange = (code: string, periods: number) => {
    setSelectedSubjects(
      selectedSubjects.map((s) => (s.code === code ? { ...s, periods: Math.max(1, periods) } : s))
    );
  };

  const calculateDays = () => {
    try {
      const start = new Date(startDate);
      const end = new Date(endDate);
      const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      return Math.max(1, isNaN(diff) ? 1 : diff);
    } catch {
      return 1;
    }
  };

  // Smart Leave Analysis calculation
  const overall = calculateOverallAttendance(subjects);
  const totalMissedPeriods = selectedSubjects.reduce((acc, curr) => acc + curr.periods, 0);
  
  // If Leave (uncredited): total increases, attended stays same
  // If On-Duty (credited upon approval): both attended and total increase
  const currentOverallPct = overall.percentage;
  const projectedOverallPct = requestType === 'On Duty'
    ? calculatePercentage(overall.attendedClasses + totalMissedPeriods, overall.exemptedClasses, overall.totalClasses + totalMissedPeriods)
    : calculatePercentage(overall.attendedClasses, overall.exemptedClasses, overall.totalClasses + totalMissedPeriods);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!reason.trim()) {
      addToast({
        type: 'warning',
        title: 'Reason Required',
        message: 'Please provide a clear justification for your request.',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        studentId: user.id,
        studentName: user.name,
        studentRegNo: user.registerNumber || '717822P101',
        studentSemester: user.semester || 6,
        category: (requestType === 'On Duty' ? 'On-Duty Symposium' : 'Medical') as LeaveCategory,
        startDate,
        endDate,
        totalDays: calculateDays(),
        affectedSubjects: selectedSubjects,
        reason: reason.trim(),
        documentName: attachedFile?.name,
        documentSize: attachedFile?.size,
      };

      const res = await api.submitLeaveRequest(payload);

      if (res.success) {
        addToast({
          type: 'success',
          title: 'Request Submitted',
          message: `Application (${res.data.tokenNumber}) submitted to Advisor for review.`,
        });
        onSuccess(res.data);
        onClose();
      }
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Submission Failed',
        message: err.message || 'Could not submit request.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-xl w-full p-5 sm:p-6 shadow-modal border border-slate-200 relative">
        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900">
              Submit Leave / On-Duty Request
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Advisor: {user.advisorName || 'Dr. K. Ramanathan'}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-xs">
          {/* Request Type Radio (Section 13) */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-2">
              Request Type:
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label
                className={`flex items-center gap-2.5 p-3 rounded-lg border cursor-pointer transition-all ${
                  requestType === 'Leave'
                    ? 'bg-slate-50 border-slate-800 text-slate-900 font-semibold'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="requestType"
                  value="Leave"
                  checked={requestType === 'Leave'}
                  onChange={() => {
                    setRequestType('Leave');
                    setCategory('Medical');
                  }}
                  className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Leave (Medical / Personal)</span>
              </label>

              <label
                className={`flex items-center gap-2.5 p-3 rounded-lg border cursor-pointer transition-all ${
                  requestType === 'On Duty'
                    ? 'bg-slate-50 border-slate-800 text-slate-900 font-semibold'
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name="requestType"
                  value="On Duty"
                  checked={requestType === 'On Duty'}
                  onChange={() => {
                    setRequestType('On Duty');
                    setCategory('On-Duty Symposium');
                  }}
                  className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                />
                <span>On Duty (OD Credit Waiver)</span>
              </label>
            </div>
          </div>

          {/* Date range pickers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                From Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                To Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={startDate}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white"
                required
              />
            </div>
          </div>

          {/* Affected Subjects Checklist */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Affected Courses & Hours:
            </label>
            <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
              {subjects.map((sub) => {
                const selected = selectedSubjects.find((s) => s.code === sub.code);

                return (
                  <div
                    key={sub.id}
                    className={`p-2.5 rounded-lg border flex items-center justify-between transition-all ${
                      selected
                        ? 'bg-slate-50 border-slate-300'
                        : 'bg-white border-slate-200'
                    }`}
                  >
                    <label className="flex items-center gap-2.5 cursor-pointer flex-1 min-w-0">
                      <input
                        type="checkbox"
                        checked={!!selected}
                        onChange={() => handleToggleSubject(sub)}
                        className="w-3.5 h-3.5 rounded text-indigo-600 focus:ring-indigo-500"
                      />
                      <div className="min-w-0">
                        <span className="font-semibold text-slate-800 truncate block">
                          {sub.code} — {sub.name}
                        </span>
                      </div>
                    </label>

                    {selected && (
                      <div className="flex items-center gap-1">
                        <span className="text-[11px] text-slate-500">Periods:</span>
                        <input
                          type="number"
                          min="1"
                          max="6"
                          value={selected.periods}
                          onChange={(e) =>
                            handlePeriodChange(sub.code, parseInt(e.target.value, 10) || 1)
                          }
                          className="w-10 px-1.5 py-0.5 border border-slate-200 rounded text-center font-bold text-slate-800 text-xs"
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Reason text area */}
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Reason
            </label>
            <textarea
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Representing department at technical hackathon."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500 bg-white placeholder-slate-400"
              required
            />
          </div>

          {/* Smart Leave Analysis: Projected Attendance */}
          <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
            <div>
              <span className="text-[11px] uppercase font-bold text-slate-500 block">
                Projected Attendance:
              </span>
              <span className="font-semibold text-slate-700">
                {requestType === 'On Duty' ? 'With OD Credit Endorsement' : 'If unexcused leave'}
              </span>
            </div>
            <div className="text-right flex items-center gap-2">
              <span className="font-mono text-sm font-bold text-slate-500">
                {currentOverallPct}%
              </span>
              <span className="text-slate-400">→</span>
              <span className={`font-mono text-sm font-bold ${
                projectedOverallPct < 75 ? 'text-rose-600' : 'text-emerald-600'
              }`}>
                {projectedOverallPct}%
              </span>
            </div>
          </div>

          {/* Form Actions */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold shadow-subtle flex items-center gap-1.5 disabled:opacity-50"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-300" />
              {isSubmitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
