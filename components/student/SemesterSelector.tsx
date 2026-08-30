'use client';

import React from 'react';
import { Calendar } from 'lucide-react';

interface SemesterSelectorProps {
  selectedSemester: number;
  onSelectSemester: (sem: number) => void;
  availableSemesters?: number[];
}

export default function SemesterSelector({
  selectedSemester,
  onSelectSemester,
  availableSemesters = [6, 5, 4],
}: SemesterSelectorProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 py-1">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold text-slate-600 flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5 text-slate-500" />
          Filter Semester:
        </span>
      </div>

      <div className="inline-flex p-0.5 rounded-lg bg-slate-100 border border-slate-200 text-xs">
        {availableSemesters.map((sem) => {
          const isCurrent = sem === 6;
          const isSelected = selectedSemester === sem;

          return (
            <button
              key={sem}
              onClick={() => onSelectSemester(sem)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all flex items-center gap-1.5 ${
                isSelected
                  ? 'bg-white text-slate-900 shadow-subtle font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <span>Semester {sem}</span>
              {isCurrent && (
                <span className="text-[10px] bg-indigo-50 text-indigo-700 px-1.5 py-0.2 rounded font-semibold border border-indigo-100">
                  Active
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
