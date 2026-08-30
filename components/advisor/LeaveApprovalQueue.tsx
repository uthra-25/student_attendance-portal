'use client';

import React, { useState } from 'react';
import { LeaveRequest, LeaveStatus } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { api } from '@/lib/api';
import { formatDateNice, formatRelativeTime } from '@/lib/utils';
import {
  FileCheck2,
  CheckCircle2,
  XCircle,
  Clock,
  Paperclip,
  ShieldCheck,
  Search,
  X,
} from 'lucide-react';

interface LeaveApprovalQueueProps {
  requests: LeaveRequest[];
  onReviewed: () => void;
}

export default function LeaveApprovalQueue({
  requests,
  onReviewed,
}: LeaveApprovalQueueProps) {
  const { user, addToast } = useAuth();
  const [filterStatus, setFilterStatus] = useState<'All' | 'Pending' | 'Approved' | 'Rejected'>('Pending');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [advisorRemarks, setAdvisorRemarks] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const filtered = requests.filter((req) => {
    const matchesStatus = filterStatus === 'All' || req.status === filterStatus;
    const matchesSearch =
      req.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.studentRegNo.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.category.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.tokenNumber.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleOpenReview = (req: LeaveRequest) => {
    setSelectedRequest(req);
    setAdvisorRemarks(
      req.advisorRemarks ||
        (req.category.includes('Symposium') || req.category.includes('Hackathon')
          ? 'Approved. On-Duty attendance credit regularized for official event.'
          : req.category === 'Medical'
          ? 'Medical fitness verified. Exemption hours credited.'
          : 'Approved by Class Advisor.')
    );
  };

  const handleAction = async (status: LeaveStatus) => {
    if (!selectedRequest) return;

    setIsProcessing(true);
    try {
      const res = await api.reviewLeaveRequest(selectedRequest.id, {
        status,
        advisorRemarks: advisorRemarks.trim() || (status === 'Approved' ? 'Approved by Class Advisor' : 'Rejected per policy'),
        advisorName: user.name || 'Dr. K. Ramanathan',
      });

      if (res.success) {
        addToast({
          type: status === 'Approved' ? 'success' : 'warning',
          title: `Request ${status}`,
          message: `Application for ${selectedRequest.studentName} has been ${status.toLowerCase()}.${
            status === 'Approved' ? ' Attendance updated.' : ''
          }`,
        });
        setSelectedRequest(null);
        onReviewed();
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('portal_data_updated'));
        }
      }
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Review Error',
        message: err.message || 'Failed to update request.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  // Quick direct approve/reject without opening modal
  const handleDirectAction = async (req: LeaveRequest, status: LeaveStatus, e: React.MouseEvent) => {
    e.stopPropagation();
    setIsProcessing(true);
    try {
      const defaultRemarks = status === 'Approved' ? 'Approved by Class Advisor.' : 'Rejected per academic policy.';
      const res = await api.reviewLeaveRequest(req.id, {
        status,
        advisorRemarks: defaultRemarks,
        advisorName: user.name || 'Dr. K. Ramanathan',
      });

      if (res.success) {
        addToast({
          type: status === 'Approved' ? 'success' : 'warning',
          title: `Request ${status}`,
          message: `Application for ${req.studentName} has been ${status.toLowerCase()}.${
            status === 'Approved' ? ' Attendance recalculated.' : ''
          }`,
        });
        onReviewed();
        if (typeof window !== 'undefined') {
          window.dispatchEvent(new Event('portal_data_updated'));
        }
      }
    } catch (err: any) {
      addToast({
        type: 'error',
        title: 'Action Failed',
        message: err.message || 'Failed to update request status.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div id="approval-queue" className="academic-card p-5 sm:p-6 bg-white border border-slate-200">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div>
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-slate-700" />
            Leave & On-Duty Approval Management
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Review student absence intimations, OD symposium requests, and grant exemptions
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search token / student..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-8 pr-3 py-1.5 rounded-lg border border-slate-200 text-xs bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>

          <div className="inline-flex p-0.5 rounded-lg bg-slate-100 border border-slate-200 text-xs">
            {(['Pending', 'Approved', 'Rejected', 'All'] as const).map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all ${
                  filterStatus === st
                    ? 'bg-white text-slate-900 shadow-subtle font-semibold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
                {st === 'Pending' && (
                  <span className="ml-1 px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                    {requests.filter((r) => r.status === 'Pending').length}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Professional Request Table (Section 16) */}
      {!filtered.length ? (
        <div className="p-8 text-center text-slate-500 text-xs">
          No applications waiting in this review queue.
        </div>
      ) : (
        <div className="overflow-x-auto mt-2">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-semibold uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-3 px-3">Student</th>
                <th className="py-3 px-3">Request Type</th>
                <th className="py-3 px-3">Date</th>
                <th className="py-3 px-3">Reason</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((req) => {
                const isPending = req.status === 'Pending';
                const isApproved = req.status === 'Approved';

                let statusBadge = 'bg-amber-50 text-amber-700 border-amber-200';
                if (isApproved) statusBadge = 'bg-emerald-50 text-emerald-700 border-emerald-200';
                if (req.status === 'Rejected') statusBadge = 'bg-rose-50 text-rose-700 border-rose-200';

                return (
                  <tr key={req.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3">
                      <div>
                        <span className="font-semibold text-slate-900 block">
                          {req.studentName}
                        </span>
                        <span className="font-mono text-[11px] text-slate-500">
                          {req.studentRegNo}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="font-medium text-slate-800 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 text-[11px]">
                        {req.category}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-slate-600 text-[11px] whitespace-nowrap">
                      {formatDateNice(req.startDate)} ({req.totalDays}d)
                    </td>
                    <td className="py-3 px-3 text-slate-700 max-w-xs truncate">
                      {req.reason}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${statusBadge}`}>
                        {req.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right">
                      {isPending ? (
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={(e) => handleDirectAction(req, 'Approved', e)}
                            disabled={isProcessing}
                            className="px-2.5 py-1 rounded bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold transition-colors shadow-subtle"
                          >
                            Approve
                          </button>
                          <button
                            onClick={(e) => handleDirectAction(req, 'Rejected', e)}
                            disabled={isProcessing}
                            className="px-2.5 py-1 rounded bg-white hover:bg-rose-50 text-rose-700 border border-rose-200 text-[11px] font-semibold transition-colors"
                          >
                            Reject
                          </button>
                          <button
                            onClick={() => handleOpenReview(req)}
                            className="p-1 rounded text-slate-400 hover:text-slate-700"
                            title="Detailed Review"
                          >
                            <ShieldCheck className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleOpenReview(req)}
                          className="px-2.5 py-1 rounded bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 text-[11px] font-medium"
                        >
                          View Decision
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Review Modal Dialog */}
      {selectedRequest && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-lg w-full p-5 sm:p-6 shadow-modal border border-slate-200 relative">
            <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Review: {selectedRequest.studentName}
                </h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  Ref: {selectedRequest.tokenNumber} • Reg: {selectedRequest.studentRegNo}
                </p>
              </div>
              <button
                onClick={() => setSelectedRequest(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5 text-xs">
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Category:</span>
                  <strong className="text-slate-900">{selectedRequest.category}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Duration:</span>
                  <strong className="text-slate-900">
                    {formatDateNice(selectedRequest.startDate)} to {formatDateNice(selectedRequest.endDate)} ({selectedRequest.totalDays} Days)
                  </strong>
                </div>
                <div className="pt-1.5 border-t border-slate-200">
                  <span className="text-slate-500 block mb-0.5">Student Reason:</span>
                  <p className="text-slate-800 bg-white p-2 rounded border border-slate-200">
                    &ldquo;{selectedRequest.reason}&rdquo;
                  </p>
                </div>
              </div>

              {/* Advisor Remarks */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Advisor Endorsement Notes:
                </label>
                <textarea
                  rows={2}
                  value={advisorRemarks}
                  onChange={(e) => setAdvisorRemarks(e.target.value)}
                  placeholder="Enter endorsement remarks..."
                  className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs text-slate-800 bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => handleAction('Rejected')}
                  className="px-3.5 py-2 rounded-lg text-rose-700 hover:bg-rose-50 border border-rose-200 text-xs font-semibold"
                >
                  Reject Request
                </button>

                <button
                  type="button"
                  disabled={isProcessing}
                  onClick={() => handleAction('Approved')}
                  className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-subtle flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Approve Application
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
