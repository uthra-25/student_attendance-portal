'use client';

import React, { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { X, ShieldCheck, CheckCircle2 } from 'lucide-react';

interface ExemptionModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultStudent?: { studentName: string; studentRegNo: string; studentId: string } | null;
  onSuccess: () => void;
}

const COURSES = [
  { code: 'CS8602', name: 'Compiler Design' },
  { code: 'CS8601', name: 'Mobile Computing & Wireless Networks' },
  { code: 'CS8691', name: 'Artificial Intelligence & Machine Learning' },
  { code: 'CS8651', name: 'Distributed Systems & Cloud Computing' },
  { code: 'CS8611', name: 'Mobile Application Development Lab' },
  { code: 'CS8612', name: 'Compiler Design & AI Lab' },
];

const EXEMPTION_CATEGORIES = [
  'Medical Certificate',
  'Symposium OD',
  'Sports Tournament',
  'Dean Special Sanction',
] as const;

export default function ExemptionModal({
  isOpen,
  onClose,
  defaultStudent,
  onSuccess,
}: ExemptionModalProps) {
  const { user, addToast } = useAuth();

  const [studentName, setStudentName] = useState(defaultStudent?.studentName || 'Uthra S');
  const [studentRegNo, setStudentRegNo] = useState(defaultStudent?.studentRegNo || '717822P101');
  const [studentId, setStudentId] = useState(defaultStudent?.studentId || 'usr_student_uthra');
  const [subjectCode, setSubjectCode] = useState('CS8602');
  const [category, setCategory] = useState<(typeof EXEMPTION_CATEGORIES)[number]>('Medical Certificate');
  const [exemptionClasses, setExemptionClasses] = useState(2);
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!notes.trim()) {
      addToast({
        type: 'warning',
        title: 'Notes Required',
        message: 'Please provide justification notes for this exemption.',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const selectedCourse = COURSES.find((c) => c.code === subjectCode);

      const res = await api.addExemption({
        studentId,
        studentName,
        studentRegNo,
        subjectCode,
        subjectName: selectedCourse?.name || subjectCode,
        exemptionClasses: Number(exemptionClasses),
        category,
        grantedBy: user.name || 'Dr. K. Ramanathan',
        notes: notes.trim(),
      });

      if (res.success) {
        addToast({
          type: 'success',
          title: 'Exemption Saved',
          message: 'Exemption recorded successfully.',
        });
        onSuccess();
        onClose();
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('portal_data_updated'));
        }
      }
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Error',
        message: err.message || 'Could not record exemption note.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-5 sm:p-6 shadow-modal border border-slate-200 relative">
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              Add Exemption Note
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Record attendance exemption for verified OD or medical leave
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-3.5 text-xs">
          {/* Student Name & Reg */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Student Name
              </label>
              <input
                type="text"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Register Number
              </label>
              <input
                type="text"
                value={studentRegNo}
                onChange={(e) => setStudentRegNo(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white font-mono text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                required
              />
            </div>
          </div>

          {/* Subject */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Subject
            </label>
            <select
              value={subjectCode}
              onChange={(e) => setSubjectCode(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            >
              {COURSES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.name}
                </option>
              ))}
            </select>
          </div>

          {/* Exemption Type & Classes Exempted */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Exemption Type
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                {EXEMPTION_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Classes Exempted
              </label>
              <input
                type="number"
                min="1"
                max="10"
                value={exemptionClasses}
                onChange={(e) => setExemptionClasses(parseInt(e.target.value, 10) || 1)}
                className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white font-bold text-slate-900 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                required
              />
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Notes
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Verified physician prescription. Endorsed 2-class medical exemption."
              className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500 placeholder-slate-400"
              required
            />
          </div>

          {/* Form Actions (Section 17: [ Save Exemption ]) */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold shadow-subtle flex items-center gap-1.5 disabled:opacity-50"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-300" />
              {isSubmitting ? 'Saving...' : 'Save Exemption'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
