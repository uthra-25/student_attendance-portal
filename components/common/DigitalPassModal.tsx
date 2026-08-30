'use client';

import React from 'react';
import { LeaveRequest } from '@/types';
import { formatDateNice } from '@/lib/utils';
import {
  X,
  Printer,
  ShieldCheck,
  QrCode,
  CheckCircle2,
} from 'lucide-react';

interface DigitalPassModalProps {
  request: LeaveRequest | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function DigitalPassModal({
  request,
  isOpen,
  onClose,
}: DigitalPassModalProps) {
  if (!isOpen || !request) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-xl max-w-md w-full p-5 sm:p-6 shadow-modal border border-slate-200 relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-3.5 right-3.5 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Pass Sheet Design */}
        <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 relative">
          {/* Institutional Header */}
          <div className="text-center pb-3 border-b border-dashed border-slate-200">
            <span className="text-[9px] font-bold tracking-widest uppercase text-slate-500 bg-slate-200 px-2 py-0.5 rounded">
              Institutional Clearance Slip
            </span>
            <h3 className="text-sm font-bold text-slate-900 mt-1">
              Apex Institute of Technology • Dept of CSE
            </h3>
            <p className="text-[11px] text-slate-500">
              Official Student On-Duty & Exemption Clearance Pass
            </p>
          </div>

          {/* Token & Status Banner */}
          <div className="mt-3 flex items-center justify-between bg-white p-2.5 rounded border border-slate-200">
            <div>
              <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">
                Reference Token
              </span>
              <span className="font-mono text-xs font-bold text-slate-900">
                {request.tokenNumber}
              </span>
            </div>

            <div className="text-right">
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                request.status === 'Approved'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : request.status === 'Rejected'
                  ? 'bg-rose-50 text-rose-700 border-rose-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}>
                {request.status === 'Approved' && <CheckCircle2 className="w-3 h-3" />}
                {request.status.toUpperCase()}
              </span>
            </div>
          </div>

          {/* Student & Leave Details */}
          <div className="mt-3 space-y-2 text-xs text-slate-700">
            <div className="flex justify-between py-0.5 border-b border-slate-200">
              <span className="text-slate-500">Student:</span>
              <span className="font-bold text-slate-900">{request.studentName} ({request.studentRegNo})</span>
            </div>
            <div className="flex justify-between py-0.5 border-b border-slate-200">
              <span className="text-slate-500">Category:</span>
              <span className="font-medium text-slate-800">{request.category}</span>
            </div>
            <div className="flex justify-between py-0.5 border-b border-slate-200">
              <span className="text-slate-500">Dates:</span>
              <span className="font-semibold text-slate-900">
                {formatDateNice(request.startDate)} to {formatDateNice(request.endDate)} ({request.totalDays} Days)
              </span>
            </div>

            {/* Affected Subjects List */}
            {request.affectedSubjects && request.affectedSubjects.length > 0 && (
              <div className="pt-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  Exempted Courses:
                </span>
                <div className="space-y-1">
                  {request.affectedSubjects.map((s) => (
                    <div
                      key={s.code}
                      className="flex justify-between bg-white px-2 py-1 rounded border border-slate-200 text-[11px]"
                    >
                      <span className="font-mono font-medium text-slate-800">{s.code} - {s.name}</span>
                      <span className="text-emerald-700 font-bold">+{s.periods} Periods</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Advisor Endorsement */}
            <div className="mt-2.5 p-2.5 rounded bg-emerald-50 border border-emerald-200 text-[11px]">
              <div className="flex items-center gap-1 font-bold text-emerald-900">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                Endorsed by: {request.reviewedBy || 'Dr. K. Ramanathan (Class Advisor)'}
              </div>
              <p className="text-slate-600 mt-0.5 italic">
                &ldquo;{request.advisorRemarks || 'Verified official document and endorsed attendance credit.'}&rdquo;
              </p>
            </div>
          </div>

          {/* QR Code footer */}
          <div className="mt-3 pt-2.5 border-t border-dashed border-slate-200 flex items-center justify-between text-[10px] text-slate-500">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 bg-slate-900 rounded p-1 flex items-center justify-center text-white">
                <QrCode className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="font-mono text-[9px] text-slate-700">Digital Gate Pass</p>
                <p className="text-[8px] text-slate-400">Campus Security & Lab Verification</p>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[9px] text-slate-400">Issued: {formatDateNice(request.appliedAt)}</span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-4 flex items-center justify-end gap-2.5">
          <button
            onClick={onClose}
            className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 hover:bg-slate-100"
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold shadow-subtle flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5 text-indigo-300" />
            Print Pass
          </button>
        </div>
      </div>
    </div>
  );
}
