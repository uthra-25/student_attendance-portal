'use client';

import React, { useState } from 'react';
import { LeaveRequest } from '@/types';
import { formatDateNice, formatRelativeTime } from '@/lib/utils';
import {
  FileText,
  CheckCircle2,
  Clock,
  XCircle,
  Paperclip,
  QrCode,
  ShieldCheck,
  Search,
} from 'lucide-react';
import DigitalPassModal from '@/components/common/DigitalPassModal';

interface RequestHistoryTableProps {
  requests: LeaveRequest[];
}

export default function RequestHistoryTable({ requests }: RequestHistoryTableProps) {
  const [selectedPass, setSelectedPass] = useState<LeaveRequest | null>(null);
  const [filterStatus, setFilterStatus] = useState<'All' | 'Pending' | 'Approved' | 'Rejected'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  const filtered = requests.filter((req) => {
    const matchesStatus = filterStatus === 'All' || req.status === filterStatus;
    const matchesSearch =
      req.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.reason.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.tokenNumber.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="academic-card p-5 sm:p-6 bg-white border border-slate-200">
      {/* Header & Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <FileText className="w-4 h-4 text-slate-700" />
            Submitted Leave & OD Requests
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track approval status, advisor remarks, and digital OD clearance slips
          </p>
        </div>

        {/* Filter pills & search */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search token / reason..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="inline-flex p-0.5 rounded-lg bg-slate-100 border border-slate-200 text-xs">
            {(['All', 'Pending', 'Approved', 'Rejected'] as const).map((status) => (
              <button
                key={status}
                onClick={() => setFilterStatus(status)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${
                  filterStatus === status
                    ? 'bg-white text-slate-900 shadow-subtle font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table / List */}
      {!filtered.length ? (
        <div className="p-8 text-center text-slate-500">
          <FileText className="w-7 h-7 mx-auto text-slate-300 mb-1.5" />
          <p className="text-xs">No leave applications found matching this filter.</p>
        </div>
      ) : (
        <div className="divide-y divide-slate-100 mt-1">
          {filtered.map((req) => {
            let statusBadge = 'bg-amber-50 text-amber-700 border-amber-200';
            let StatusIcon = Clock;

            if (req.status === 'Approved') {
              statusBadge = 'bg-emerald-50 text-emerald-700 border-emerald-200';
              StatusIcon = CheckCircle2;
            } else if (req.status === 'Rejected') {
              statusBadge = 'bg-rose-50 text-rose-700 border-rose-200';
              StatusIcon = XCircle;
            }

            return (
              <div
                key={req.id}
                className="py-3.5 hover:bg-slate-50/70 transition-colors px-2 rounded-lg"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="space-y-1 flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        {req.tokenNumber}
                      </span>
                      <span className="text-xs font-bold text-slate-900">
                        {req.category}
                      </span>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border ${statusBadge}`}>
                        <StatusIcon className="w-3 h-3" />
                        {req.status}
                      </span>
                      <span className="text-[11px] text-slate-400">
                        • {formatRelativeTime(req.appliedAt)}
                      </span>
                    </div>

                    <p className="text-xs text-slate-700 max-w-2xl">
                      &ldquo;{req.reason}&rdquo;
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-500 pt-0.5">
                      <span>
                        Dates: <strong>{formatDateNice(req.startDate)}</strong> to <strong>{formatDateNice(req.endDate)}</strong> ({req.totalDays} Days)
                      </span>

                      {req.affectedSubjects && req.affectedSubjects.length > 0 && (
                        <span>
                          • Affected: {req.affectedSubjects.map((s) => `${s.code} (${s.periods}p)`).join(', ')}
                        </span>
                      )}

                      {req.documentName && (
                        <span className="flex items-center gap-1 text-slate-600 bg-slate-100 px-2 py-0.2 rounded border border-slate-200">
                          <Paperclip className="w-3 h-3 text-slate-500" />
                          {req.documentName}
                        </span>
                      )}
                    </div>

                    {/* Advisor Remarks */}
                    {req.advisorRemarks && (
                      <div className="mt-1.5 p-2 rounded bg-slate-50 border border-slate-200 text-xs flex items-start gap-1.5">
                        <ShieldCheck className="w-3.5 h-3.5 text-indigo-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <span className="font-semibold text-slate-800">
                            Advisor Note ({req.reviewedBy}):
                          </span>{' '}
                          <span className="text-slate-600">{req.advisorRemarks}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 self-start lg:self-center">
                    <button
                      onClick={() => setSelectedPass(req)}
                      className="px-2.5 py-1 rounded-md bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-medium flex items-center gap-1 shadow-subtle transition-all"
                    >
                      <QrCode className="w-3.5 h-3.5 text-slate-500" />
                      View Slip
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Digital Pass Modal */}
      <DigitalPassModal
        request={selectedPass}
        isOpen={!!selectedPass}
        onClose={() => setSelectedPass(null)}
      />
    </div>
  );
}
