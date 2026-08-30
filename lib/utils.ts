import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { AttendanceStatus, SubjectAttendance } from '@/types';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Dynamically computes a 2-letter uppercase initials badge for any student or faculty name
 */
export function getInitials(name: string): string {
  if (!name) return 'ST';

  // Clean titles like Dr., Prof., Er., Mr., Mrs.
  const cleaned = name
    .replace(/^(Dr\.|Prof\.|Er\.|Mr\.|Mrs\.|Ms\.)\s+/i, '')
    .trim();

  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'ST';
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  // First letter of first word + first letter of second word (or last initial)
  const first = parts[0][0];
  const second = parts[1][0] || parts[parts.length - 1][0];
  return (first + second).toUpperCase();
}

/**
 * Calculates attendance percentage accurately with 1 decimal precision
 */
export function calculatePercentage(attended: number, exempted: number, total: number): number {
  if (!total || total <= 0) return 100;
  const effectiveAttended = attended + exempted;
  const raw = (effectiveAttended / total) * 100;
  return Math.min(100, Math.round(raw * 10) / 10);
}

/**
 * Determines status level: safe (>= 80%), warning (75% - 79.9%), critical (< 75%)
 */
export function getAttendanceStatus(percentage: number): AttendanceStatus {
  if (percentage >= 80) return 'safe';
  if (percentage >= 75) return 'warning';
  return 'critical';
}

/**
 * Calculates how many classes a student can safely miss OR must attend to reach target %
 * Target defaults to 75%
 */
export function calculateAttendanceMargin(
  attended: number,
  exempted: number,
  total: number,
  targetPercentage = 75
): { margin: number; type: 'buffer' | 'deficit'; text: string } {
  const currentAttended = attended + exempted;
  const targetFraction = targetPercentage / 100;

  if (total === 0) {
    return { margin: 0, type: 'buffer', text: 'No classes held yet' };
  }

  const currentPercent = (currentAttended / total) * 100;

  if (currentPercent >= targetPercentage) {
    const maxCanMiss = Math.floor((currentAttended / targetFraction) - total);
    return {
      margin: Math.max(0, maxCanMiss),
      type: 'buffer',
      text: maxCanMiss > 0 ? `Can miss up to ${maxCanMiss} class${maxCanMiss > 1 ? 'es' : ''}` : 'On the 75% edge',
    };
  } else {
    const needed = Math.ceil((targetFraction * total - currentAttended) / (1 - targetFraction));
    return {
      margin: -needed,
      type: 'deficit',
      text: `Must attend next ${needed} class${needed > 1 ? 'es' : ''}`,
    };
  }
}

/**
 * Computes batch overall weighted attendance average
 */
export function calculateOverallAttendance(subjects: SubjectAttendance[]): {
  percentage: number;
  totalClasses: number;
  attendedClasses: number;
  exemptedClasses: number;
  status: AttendanceStatus;
} {
  if (!subjects.length) {
    return { percentage: 100, totalClasses: 0, attendedClasses: 0, exemptedClasses: 0, status: 'safe' };
  }

  const totalClasses = subjects.reduce((sum, s) => sum + s.totalClasses, 0);
  const attendedClasses = subjects.reduce((sum, s) => sum + s.attendedClasses, 0);
  const exemptedClasses = subjects.reduce((sum, s) => sum + (s.exemptedClasses || 0), 0);
  const percentage = calculatePercentage(attendedClasses, exemptedClasses, totalClasses);
  const status = getAttendanceStatus(percentage);

  return {
    percentage,
    totalClasses,
    attendedClasses,
    exemptedClasses,
    status,
  };
}

/**
 * Format ISO date nicely: e.g. "Aug 29, 2026"
 */
export function formatDateNice(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

/**
 * Format relative time: e.g. "2 hours ago", "Yesterday"
 */
export function formatRelativeTime(dateStr: string): string {
  try {
    const date = new Date(dateStr);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours} hr${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return formatDateNice(dateStr);
  } catch {
    return dateStr;
  }
}
