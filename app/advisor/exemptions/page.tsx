'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { ExemptionNote } from '@/types';
import { api } from '@/lib/api';
import ExemptionAuditList from '@/components/advisor/ExemptionAuditList';
import ExemptionModal from '@/components/advisor/ExemptionModal';
import RoleGuard from '@/components/layout/RoleGuard';
import { ShieldCheck, PlusCircle, Loader2 } from 'lucide-react';

export default function AdvisorExemptionsPage() {
  const [exemptions, setExemptions] = useState<ExemptionNote[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchExemptions = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await api.getExemptions();
      if (res.success && res.data) {
        setExemptions(res.data);
      }
    } catch (err) {
      console.error('Failed to load exemptions:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchExemptions();

    const handleDataUpdate = () => {
      fetchExemptions();
    };

    window.addEventListener('portal_data_updated', handleDataUpdate);
    return () => window.removeEventListener('portal_data_updated', handleDataUpdate);
  }, [fetchExemptions]);

  return (
    <RoleGuard allowedRoles={['faculty_advisor']} actionDescription="manage official exemption notes and attendance regularizations">
      <div className="space-y-6">
        <div className="academic-card p-5 sm:p-6 bg-white border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold text-slate-900">
                Exemption Management & Audit Records
              </h1>
              <p className="text-xs text-slate-500">
                Grant and audit official medical waivers, sports OD credits, and Dean special sanctions
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-all shadow-subtle"
          >
            <PlusCircle className="w-4 h-4 text-indigo-300" />
            Add Exemption Note
          </button>
        </div>

        {isLoading ? (
          <div className="academic-card p-10 text-center text-slate-400 bg-white border border-slate-200">
            <Loader2 className="w-6 h-6 mx-auto animate-spin mb-2 text-indigo-600" />
            <p className="text-xs">Loading exemption records...</p>
          </div>
        ) : (
          <ExemptionAuditList exemptions={exemptions} />
        )}

        <ExemptionModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          onSuccess={fetchExemptions}
        />
      </div>
    </RoleGuard>
  );
}
