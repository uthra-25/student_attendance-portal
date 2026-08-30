'use client';

import React from 'react';
import { useAuth } from '@/context/AuthContext';
import { Role } from '@/types';
import Link from 'next/link';
import { ShieldAlert, ArrowRight, UserCheck } from 'lucide-react';

interface RoleGuardProps {
  allowedRoles: Role[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
  actionDescription?: string;
}

export default function RoleGuard({
  allowedRoles,
  children,
  fallback,
  actionDescription = 'view this page',
}: RoleGuardProps) {
  const { role, switchRole } = useAuth();

  const isAllowed = allowedRoles.includes(role);

  if (isAllowed) {
    return <>{children}</>;
  }

  if (fallback) {
    return <>{fallback}</>;
  }

  const targetRole = allowedRoles[0];
  const targetDashboard = role === 'faculty_advisor' ? '/advisor' : '/student';

  return (
    <div className="academic-card p-6 sm:p-8 text-center max-w-md mx-auto my-12 bg-white border border-slate-200 shadow-card">
      <div className="w-12 h-12 mx-auto rounded-full bg-slate-100 flex items-center justify-center text-slate-700 mb-3.5">
        <ShieldAlert className="w-6 h-6" />
      </div>

      <h3 className="text-base font-bold text-slate-900 mb-1">
        Access Restricted
      </h3>

      <p className="text-xs text-slate-600 mb-5 leading-relaxed">
        You don&apos;t have permission to view this page.
      </p>

      <div className="flex flex-col sm:flex-row items-center justify-center gap-2.5">
        <Link
          href={targetDashboard}
          className="w-full sm:w-auto px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-all shadow-subtle text-center"
        >
          Return to Dashboard
        </Link>
        <button
          onClick={() => switchRole(targetRole)}
          className="w-full sm:w-auto px-4 py-2 rounded-lg bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-semibold transition-all text-center flex items-center justify-center gap-1.5"
        >
          <UserCheck className="w-3.5 h-3.5 text-indigo-600" />
          Switch to {targetRole === 'faculty_advisor' ? 'Faculty Advisor' : 'Student'}
        </button>
      </div>
    </div>
  );
}

/**
 * Disabled action wrapper with explanatory tooltip
 */
export function ActionRestrictedButton({
  requiredRole,
  buttonText,
  onClick,
  className = '',
}: {
  requiredRole: Role;
  buttonText: string;
  onClick: () => void;
  className?: string;
}) {
  const { role, switchRole } = useAuth();
  const isAuthorized = role === requiredRole;

  if (isAuthorized) {
    return (
      <button onClick={onClick} className={className}>
        {buttonText}
      </button>
    );
  }

  return (
    <div className="relative group inline-block">
      <button
        disabled
        className="opacity-50 cursor-not-allowed px-3 py-1.5 rounded-lg bg-slate-100 text-slate-500 text-xs font-semibold flex items-center gap-1.5 border border-slate-200"
      >
        <ShieldAlert className="w-3.5 h-3.5 text-slate-400" />
        {buttonText} (Advisor Only)
      </button>
      <div className="hidden group-hover:block absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 w-52 p-2 bg-slate-900 text-white text-[11px] rounded-lg shadow-modal z-50 text-center">
        Requires Faculty Advisor permissions.
        <button
          onClick={() => switchRole(requiredRole)}
          className="block w-full mt-1 text-indigo-300 underline font-semibold text-[10px]"
        >
          Switch Persona
        </button>
      </div>
    </div>
  );
}
