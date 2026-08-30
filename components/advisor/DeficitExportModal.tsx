'use client';

import React from 'react';
import { LowAttendanceAlert } from '@/types';
import { useAuth } from '@/context/AuthContext';
import {
  X,
  Download,
  FileSpreadsheet,
} from 'lucide-react';

interface DeficitExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  alerts: LowAttendanceAlert[];
}

export default function DeficitExportModal({
  isOpen,
  onClose,
  alerts,
}: DeficitExportModalProps) {
  const { addToast } = useAuth();

  if (!isOpen) return null;

  const handleDownloadCsv = () => {
    const headers = ['Register Number', 'Student Name', 'Overall Attendance %', 'Severity', 'Critical Subjects', 'Parent Name', 'Parent Contact'];
    const rows = alerts.map((a) => [
      a.studentRegNo,
      `"${a.studentName}"`,
      `${a.overallAttendance}%`,
      a.severity.toUpperCase(),
      `"${a.criticalSubjects.map((s) => `${s.code} (${s.percentage}%)`).join('; ')}"`,
      `"${a.parentName}"`,
      `"${a.parentContact}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `CSE_6A_Attendance_Deficit_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast({
      type: 'success',
      title: 'CSV Exported',
      message: 'Downloaded official attendance deficiency spreadsheet.',
    });
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-xl w-full p-5 sm:p-6 shadow-modal border border-slate-200 relative">
        <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <FileSpreadsheet className="w-4 h-4 text-indigo-600" />
              Attendance Deficit Report & Parent Intimation
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Export summary data for Dean review or generate institutional notices
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Letter Preview Box */}
        <div className="mt-4 border border-slate-200 rounded-lg p-4 bg-slate-50 text-xs text-slate-800 space-y-2.5">
          <div className="text-center pb-2.5 border-b border-dashed border-slate-200">
            <span className="text-[10px] uppercase font-bold tracking-widest text-slate-500 block">
              Department of Computer Science & Engineering
            </span>
            <h4 className="font-bold text-xs text-slate-900 mt-0.5">
              Apex Institute of Technology
            </h4>
            <p className="text-[11px] text-slate-400">
              Ref: AIT/CSE/VI-A/ATT-DEF/2026/04 • Date: August 29, 2026
            </p>
          </div>

          <p className="text-slate-700 leading-relaxed">
            <strong>SUBJECT:</strong> Intimation regarding attendance deficiency (&lt;75%) for Even Semester 2026–2027.
          </p>

          <p className="text-slate-600 leading-relaxed">
            The following students enrolled in <strong>B.E Computer Science & Engineering (Semester VI A)</strong> have fallen below the mandatory 75% minimum attendance requirement.
          </p>

          {/* Table summary inside letter */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[11px] border border-slate-200 bg-white rounded">
              <thead className="bg-slate-100 border-b border-slate-200 text-slate-600 font-semibold">
                <tr>
                  <th className="p-1.5">Reg No</th>
                  <th className="p-1.5">Student Name</th>
                  <th className="p-1.5">Current %</th>
                  <th className="p-1.5">Deficit Subjects</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {alerts.slice(0, 3).map((a) => (
                  <tr key={a.id}>
                    <td className="p-1.5 font-mono">{a.studentRegNo}</td>
                    <td className="p-1.5 font-medium">{a.studentName}</td>
                    <td className="p-1.5 text-rose-600 font-bold">{a.overallAttendance}%</td>
                    <td className="p-1.5 text-slate-600">{a.criticalSubjects.map((s) => s.code).join(', ')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pt-2 border-t border-slate-200 flex justify-between items-end text-[11px]">
            <div>
              <span className="text-[10px] text-slate-400 block">Class Advisor:</span>
              <strong className="text-slate-800">Dr. K. Ramanathan, Ph.D.</strong>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-slate-400 block">Head of Department:</span>
              <strong className="text-slate-800">Dr. V. Rajagopalan</strong>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex items-center justify-end gap-2.5">
          <button
            onClick={onClose}
            className="px-3.5 py-2 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            Close
          </button>
          <button
            onClick={handleDownloadCsv}
            className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold shadow-subtle flex items-center gap-1.5"
          >
            <Download className="w-3.5 h-3.5 text-indigo-300" />
            Download Deficiency CSV
          </button>
        </div>
      </div>
    </div>
  );
}
