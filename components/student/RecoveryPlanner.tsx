'use client';

import React, { useState } from 'react';
import { SubjectAttendance } from '@/types';
import { useAuth } from '@/context/AuthContext';
import {
  TrendingUp,
  Target,
  CheckCircle2,
  Calendar,
  AlertCircle,
  Clock,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

interface RecoveryPlannerProps {
  subjects: SubjectAttendance[];
}

export default function RecoveryPlanner({ subjects }: RecoveryPlannerProps) {
  const { addToast } = useAuth();
  const lowSubjects = subjects.filter((s) => s.percentage < 75);
  const defaultSub = lowSubjects.length > 0 ? lowSubjects[0] : subjects[0];

  const [selectedCode, setSelectedCode] = useState<string>(defaultSub?.code || '');
  const [completedActions, setCompletedActions] = useState<number[]>([1]);

  const activeSub = subjects.find((s) => s.code === selectedCode) || defaultSub;

  if (!activeSub) return null;

  // Formula to reach 75%:
  // (attended + x) / (total + x) >= 0.75
  // attended + x >= 0.75 * total + 0.75 * x
  // 0.25 * x >= 0.75 * total - attended
  // x >= 3 * total - 4 * attended
  const needed = Math.max(
    0,
    Math.ceil(3 * activeSub.totalClasses - 4 * (activeSub.attendedClasses + (activeSub.exemptedClasses || 0)))
  );

  const targetPercentage = 75;
  const deficitPercentage = Math.max(0, targetPercentage - activeSub.percentage);

  const toggleAction = (id: number) => {
    if (completedActions.includes(id)) {
      setCompletedActions(completedActions.filter((a) => a !== id));
    } else {
      setCompletedActions([...completedActions, id]);
    }
  };

  const handleStartPlan = () => {
    addToast({
      type: 'success',
      title: 'Recovery Plan Initiated',
      message: `Enrolled in Attendance Recovery Plan for ${activeSub.code}. Required: ${needed} consecutive classes.`,
    });
  };

  return (
    <div id="recovery-planner" className="academic-card p-5 sm:p-6 bg-white border border-slate-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Attendance Recovery Planner
            </h2>
            <p className="text-xs text-slate-500">
              Step-by-step mathematical roadmap to clear the 75% exam qualification bar
            </p>
          </div>
        </div>

        {/* Course selector dropdown */}
        <select
          value={selectedCode}
          onChange={(e) => setSelectedCode(e.target.value)}
          className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-800 focus:outline-none focus:ring-1 focus:ring-indigo-500"
        >
          {subjects.map((s) => (
            <option key={s.code} value={s.code}>
              {s.code} — {s.name} ({s.percentage}%)
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-5">
        {/* Left: Mathematical Target Breakdown */}
        <div className="lg:col-span-6 space-y-4">
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">Course Target:</span>
              <span className="font-mono text-xs font-bold text-slate-900">
                {activeSub.code} • {activeSub.name}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Current</span>
                <span className="text-lg font-bold text-slate-900">{activeSub.percentage}%</span>
              </div>
              <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Target</span>
                <span className="text-lg font-bold text-indigo-600">75%</span>
              </div>
              <div className="p-2.5 rounded-lg bg-white border border-slate-200">
                <span className="text-[10px] text-slate-400 font-semibold uppercase block">Gap</span>
                <span className="text-lg font-bold text-rose-600">
                  {deficitPercentage > 0 ? `-${deficitPercentage}%` : '0%'}
                </span>
              </div>
            </div>

            {/* Recovery Target Calculation Alert */}
            <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs text-slate-700">
              <div className="flex items-center gap-2 font-bold text-slate-900">
                <Target className="w-4 h-4 text-indigo-600" />
                Required Attendance Target
              </div>
              <p className="mt-1 leading-relaxed text-xs">
                {needed > 0 ? (
                  <>
                    You must attend the next <strong className="text-slate-900 font-bold">{needed} consecutive classes</strong> without absence to cross the 75% cutoff.
                  </>
                ) : (
                  <>
                    Your attendance is currently above the 75% cutoff. Keep maintaining regular attendance.
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Recovery Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-600">
              <span>Current: {activeSub.percentage}%</span>
              <span>Target: 75%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${activeSub.percentage < 75 ? 'bg-amber-500' : 'bg-emerald-600'}`}
                style={{ width: `${Math.min(100, (activeSub.percentage / 75) * 100)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Right: Recommended Action Plan Checklist */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">
              Recommended Recovery Actions:
            </span>

            <div className="space-y-2 text-xs">
              {[
                {
                  id: 1,
                  title: 'Zero Unexcused Absence Policy',
                  desc: 'Attend all scheduled theory and laboratory periods without taking unexcused leave.',
                },
                {
                  id: 2,
                  title: 'Submit OD Waiver for Academic Events',
                  desc: 'If participating in symposiums or sports, ensure On-Duty requests are submitted within 48 hours.',
                },
                {
                  id: 3,
                  title: 'Schedule Advisor Check-in',
                  desc: 'Meet Dr. K. Ramanathan during counseling hours to review medical documentation if applicable.',
                },
              ].map((act) => {
                const isDone = completedActions.includes(act.id);

                return (
                  <div
                    key={act.id}
                    onClick={() => toggleAction(act.id)}
                    className={`p-3 rounded-lg border cursor-pointer transition-all flex items-start gap-2.5 ${
                      isDone
                        ? 'bg-emerald-50/60 border-emerald-200 text-slate-800'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isDone}
                      onChange={() => {}}
                      className="mt-0.5 w-3.5 h-3.5 rounded text-indigo-600 focus:ring-indigo-500"
                    />
                    <div>
                      <span className="font-bold text-slate-900 block">{act.title}</span>
                      <span className="text-[11px] text-slate-500 mt-0.5 block leading-snug">
                        {act.desc}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
            <span className="text-[11px] text-slate-500">
              {completedActions.length} of 3 actions committed
            </span>

            <button
              onClick={handleStartPlan}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold shadow-subtle flex items-center gap-1.5 transition-all"
            >
              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-300" />
              Start Recovery Plan
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
