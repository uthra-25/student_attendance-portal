'use client';

import React, { useState } from 'react';
import { SubjectAttendance } from '@/types';
import { calculatePercentage, getAttendanceStatus } from '@/lib/utils';
import { Calculator, Plus, Minus, RotateCcw, TrendingUp, AlertTriangle, CheckCircle2 } from 'lucide-react';

interface WhatIfCalculatorProps {
  subjects: SubjectAttendance[];
  initialSubject?: SubjectAttendance | null;
}

export default function WhatIfCalculator({
  subjects,
  initialSubject,
}: WhatIfCalculatorProps) {
  const [selectedCode, setSelectedCode] = useState<string>(
    initialSubject?.code || (subjects.length ? subjects[0].code : '')
  );
  const [missClasses, setMissClasses] = useState<number>(2);
  const [attendClasses, setAttendClasses] = useState<number>(0);

  const activeSub = subjects.find((s) => s.code === selectedCode) || subjects[0];

  if (!activeSub) return null;

  // Real-time projected attendance
  const effectiveAttended = activeSub.attendedClasses + (activeSub.exemptedClasses || 0) + attendClasses;
  const effectiveTotal = activeSub.totalClasses + missClasses + attendClasses;
  const currentPercentage = activeSub.percentage;
  const projectedPercentage = calculatePercentage(effectiveAttended, 0, effectiveTotal);

  let riskLevel = 'Safe';
  let riskBadge = 'bg-emerald-50 text-emerald-700 border-emerald-200';

  if (projectedPercentage < 75) {
    riskLevel = 'High';
    riskBadge = 'bg-rose-50 text-rose-700 border-rose-200';
  } else if (projectedPercentage < 80) {
    riskLevel = 'Watch';
    riskBadge = 'bg-amber-50 text-amber-700 border-amber-200';
  }

  const handleReset = () => {
    setMissClasses(0);
    setAttendClasses(0);
  };

  const scrollToRecovery = () => {
    const el = document.getElementById('recovery-planner');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div id="margin-simulator" className="academic-card p-5 sm:p-6 bg-white border border-slate-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Calculator className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Attendance Simulator
            </h2>
            <p className="text-xs text-slate-500">
              Simulate the impact of planned leaves or upcoming classes on course attendance
            </p>
          </div>
        </div>

        <button
          onClick={handleReset}
          className="text-xs text-slate-500 hover:text-slate-900 flex items-center gap-1 self-start sm:self-center px-2.5 py-1 rounded-lg border border-slate-200 hover:bg-slate-50 transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-5">
        {/* Left: Course & Step Controls */}
        <div className="lg:col-span-7 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              Select Course:
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {subjects.map((s) => (
                <button
                  key={s.code}
                  onClick={() => setSelectedCode(s.code)}
                  className={`p-2.5 rounded-lg text-left border text-xs flex justify-between items-center transition-all ${
                    selectedCode === s.code
                      ? 'bg-slate-800 text-white border-slate-800 shadow-subtle'
                      : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <div className="min-w-0">
                    <span className="font-mono font-bold block truncate">{s.code}</span>
                    <span className="text-[11px] opacity-80 block truncate">{s.name}</span>
                  </div>
                  <span className="font-bold text-xs ml-2">{s.percentage}%</span>
                </button>
              ))}
            </div>
          </div>

          {/* Stepper: If you miss classes */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-800 block">If you miss:</span>
              <span className="text-[11px] text-slate-500">Unexcused absence / non-OD leave</span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMissClasses(Math.max(0, missClasses - 1))}
                className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-700 transition-colors"
                disabled={missClasses <= 0}
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-sm font-bold text-slate-900 w-16 text-center">
                {missClasses} classes
              </span>
              <button
                type="button"
                onClick={() => setMissClasses(missClasses + 1)}
                className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-700 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Stepper: If you attend upcoming classes */}
          <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div>
              <span className="text-xs font-bold text-slate-800 block">If you attend:</span>
              <span className="text-[11px] text-slate-500">Upcoming scheduled lectures</span>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setAttendClasses(Math.max(0, attendClasses - 1))}
                className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-700 transition-colors"
                disabled={attendClasses <= 0}
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-sm font-bold text-slate-900 w-16 text-center">
                {attendClasses} classes
              </span>
              <button
                type="button"
                onClick={() => setAttendClasses(attendClasses + 1)}
                className="w-8 h-8 rounded-lg bg-white border border-slate-200 hover:bg-slate-100 flex items-center justify-center text-slate-700 transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Right: Simulation Output Card */}
        <div className="lg:col-span-5 flex flex-col justify-between p-5 rounded-xl bg-slate-50 border border-slate-200">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-1">
              Simulation Projection • {activeSub.code}
            </span>
            <h3 className="text-sm font-bold text-slate-900 mb-4">{activeSub.name}</h3>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="p-3 rounded-lg bg-white border border-slate-200 text-center">
                <span className="text-[10px] font-semibold text-slate-400 uppercase block">Current</span>
                <span className="text-2xl font-bold text-slate-800">{currentPercentage}%</span>
              </div>
              <div className="p-3 rounded-lg bg-white border border-slate-200 text-center">
                <span className="text-[10px] font-semibold text-slate-400 uppercase block">Projected</span>
                <span className={`text-2xl font-bold ${projectedPercentage < 75 ? 'text-rose-600' : 'text-emerald-600'}`}>
                  {projectedPercentage}%
                </span>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-white border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-600">Calculated Risk:</span>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${riskBadge}`}>
                  {riskLevel}
                </span>
              </div>
              <div className="flex justify-between items-center text-slate-600">
                <span>Net Class Impact:</span>
                <span className="font-mono font-semibold text-slate-800">
                  {effectiveAttended} / {effectiveTotal} classes
                </span>
              </div>
            </div>
          </div>

          <div className="mt-4 pt-3 border-t border-slate-200">
            <button
              onClick={scrollToRecovery}
              className="w-full py-2 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-subtle"
            >
              <TrendingUp className="w-3.5 h-3.5 text-indigo-300" />
              Calculate Recovery
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
