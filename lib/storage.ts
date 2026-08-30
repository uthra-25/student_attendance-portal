import {
  User,
  SubjectAttendance,
  LeaveRequest,
  ExemptionNote,
  LowAttendanceAlert,
  Role,
  LeaveStatus,
} from '@/types';
import {
  CURRENT_STUDENT,
  CURRENT_ADVISOR,
  SEMESTER_SUBJECTS_DATA,
  INITIAL_LEAVE_REQUESTS,
  INITIAL_EXEMPTIONS,
  LOW_ATTENDANCE_ALERTS,
} from './mockData';
import { calculatePercentage, getAttendanceStatus, calculateAttendanceMargin } from './utils';

const STORAGE_KEYS = {
  ACTIVE_ROLE: 'uthra_portal_active_role',
  CUSTOM_USER: 'uthra_portal_custom_user',
  SUBJECTS: 'uthra_portal_subjects_data',
  LEAVE_REQUESTS: 'uthra_portal_leave_requests',
  EXEMPTIONS: 'uthra_portal_exemptions',
  ALERTS: 'uthra_portal_alerts',
};

// Safe SSR check
const isClient = typeof window !== 'undefined';

export function getActiveUser(): User {
  if (!isClient) return CURRENT_STUDENT;
  try {
    const customUser = localStorage.getItem(STORAGE_KEYS.CUSTOM_USER);
    if (customUser) {
      return JSON.parse(customUser);
    }
  } catch {}

  const storedRole = localStorage.getItem(STORAGE_KEYS.ACTIVE_ROLE) as Role | null;
  if (storedRole === 'faculty_advisor') {
    return CURRENT_ADVISOR;
  }
  return CURRENT_STUDENT;
}

export function setActiveRole(role: Role): User {
  if (isClient) {
    localStorage.setItem(STORAGE_KEYS.ACTIVE_ROLE, role);
    localStorage.removeItem(STORAGE_KEYS.CUSTOM_USER);
  }
  return role === 'faculty_advisor' ? CURRENT_ADVISOR : CURRENT_STUDENT;
}

export function registerUser(user: User): User {
  if (isClient) {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_USER, JSON.stringify(user));
    localStorage.setItem(STORAGE_KEYS.ACTIVE_ROLE, user.role);
  }
  return user;
}

export function getSubjectsData(semester = 6): SubjectAttendance[] {
  if (!isClient) return SEMESTER_SUBJECTS_DATA[semester] || [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.SUBJECTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(SEMESTER_SUBJECTS_DATA));
      return SEMESTER_SUBJECTS_DATA[semester] || [];
    }
    const parsed = JSON.parse(raw) as Record<number, SubjectAttendance[]>;
    return parsed[semester] || SEMESTER_SUBJECTS_DATA[semester] || [];
  } catch {
    return SEMESTER_SUBJECTS_DATA[semester] || [];
  }
}

export function saveAllSubjectsData(data: Record<number, SubjectAttendance[]>): void {
  if (isClient) {
    localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(data));
  }
}

export function getLeaveRequests(): LeaveRequest[] {
  if (!isClient) return INITIAL_LEAVE_REQUESTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.LEAVE_REQUESTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.LEAVE_REQUESTS, JSON.stringify(INITIAL_LEAVE_REQUESTS));
      return INITIAL_LEAVE_REQUESTS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_LEAVE_REQUESTS;
  }
}

export function saveLeaveRequests(requests: LeaveRequest[]): void {
  if (isClient) {
    localStorage.setItem(STORAGE_KEYS.LEAVE_REQUESTS, JSON.stringify(requests));
  }
}

export function getExemptionNotes(): ExemptionNote[] {
  if (!isClient) return INITIAL_EXEMPTIONS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.EXEMPTIONS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.EXEMPTIONS, JSON.stringify(INITIAL_EXEMPTIONS));
      return INITIAL_EXEMPTIONS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_EXEMPTIONS;
  }
}

export function saveExemptions(exemptions: ExemptionNote[]): void {
  if (isClient) {
    localStorage.setItem(STORAGE_KEYS.EXEMPTIONS, JSON.stringify(exemptions));
  }
}

export function getLowAttendanceAlerts(): LowAttendanceAlert[] {
  if (!isClient) return LOW_ATTENDANCE_ALERTS;
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ALERTS);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(LOW_ATTENDANCE_ALERTS));
      return LOW_ATTENDANCE_ALERTS;
    }
    return JSON.parse(raw);
  } catch {
    return LOW_ATTENDANCE_ALERTS;
  }
}

export function saveLowAttendanceAlerts(alerts: LowAttendanceAlert[]): void {
  if (isClient) {
    localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(alerts));
  }
}

/**
 * Creates a new student leave or OD request
 */
export function createLeaveRequest(
  newRequest: Omit<LeaveRequest, 'id' | 'appliedAt' | 'status' | 'tokenNumber' | 'isOdCredited'>
): LeaveRequest {
  const allRequests = getLeaveRequests();
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const prefix = newRequest.category.includes('On-Duty') || newRequest.category.includes('Symposium') ? 'OD' : 'LV';

  const fullRequest: LeaveRequest = {
    ...newRequest,
    id: `lvr_${Date.now()}`,
    appliedAt: new Date().toISOString(),
    status: 'Pending',
    tokenNumber: `${prefix}-2026-CSE-${randomSuffix}`,
    isOdCredited: false,
  };

  const updated = [fullRequest, ...allRequests];
  saveLeaveRequests(updated);
  return fullRequest;
}

/**
 * Advisor reviews (Approves or Rejects) a leave request and applies OD attendance credit if applicable
 */
export function reviewLeaveRequest(
  requestId: string,
  status: LeaveStatus,
  advisorRemarks: string,
  advisorName: string
): { updatedRequest: LeaveRequest; updatedSubjects: SubjectAttendance[] } {
  const allRequests = getLeaveRequests();
  const targetIndex = allRequests.findIndex((r) => r.id === requestId);

  if (targetIndex === -1) {
    throw new Error('Leave request not found');
  }

  const current = allRequests[targetIndex];
  const isApproving = status === 'Approved';
  const shouldCreditOd = isApproving && !current.isOdCredited;

  const updatedRequest: LeaveRequest = {
    ...current,
    status,
    advisorRemarks,
    reviewedAt: new Date().toISOString(),
    reviewedBy: advisorName,
    isOdCredited: isApproving ? true : current.isOdCredited,
  };

  allRequests[targetIndex] = updatedRequest;
  saveLeaveRequests(allRequests);

  // If approved and has affected subjects, credit OD exemption classes to student's semester subjects!
  const currentSemester = current.studentSemester || 6;
  const subjectsMap: Record<number, SubjectAttendance[]> = isClient
    ? JSON.parse(localStorage.getItem(STORAGE_KEYS.SUBJECTS) || JSON.stringify(SEMESTER_SUBJECTS_DATA))
    : SEMESTER_SUBJECTS_DATA;

  const semesterSubjects = [...(subjectsMap[currentSemester] || [])];

  if (shouldCreditOd && current.affectedSubjects && current.affectedSubjects.length > 0) {
    current.affectedSubjects.forEach((affected) => {
      const subjectIndex = semesterSubjects.findIndex((s) => s.code === affected.code);
      if (subjectIndex !== -1) {
        const sub = semesterSubjects[subjectIndex];
        const newExempted = (sub.exemptedClasses || 0) + (affected.periods || 1);
        const newPercentage = calculatePercentage(sub.attendedClasses, newExempted, sub.totalClasses);
        const newMarginInfo = calculateAttendanceMargin(sub.attendedClasses, newExempted, sub.totalClasses, 75);

        semesterSubjects[subjectIndex] = {
          ...sub,
          exemptedClasses: newExempted,
          percentage: newPercentage,
          status: getAttendanceStatus(newPercentage),
          margin: newMarginInfo.margin,
        };
      }
    });

    subjectsMap[currentSemester] = semesterSubjects;
    saveAllSubjectsData(subjectsMap);

    // Also auto-record into exemptions log for full audit trail!
    const allExemptions = getExemptionNotes();
    current.affectedSubjects.forEach((aff) => {
      const newExemption: ExemptionNote = {
        id: `exm_${Date.now()}_${aff.code}`,
        studentId: current.studentId,
        studentName: current.studentName,
        studentRegNo: current.studentRegNo,
        subjectCode: aff.code,
        subjectName: aff.name,
        exemptionClasses: aff.periods || 1,
        category: current.category === 'Medical' ? 'Medical Certificate' : 'Symposium OD',
        grantedBy: advisorName,
        grantedAt: new Date().toISOString(),
        notes: `OD exemption credited on approval of request ${updatedRequest.tokenNumber}. Remarks: ${advisorRemarks}`,
        referenceLeaveId: updatedRequest.id,
      };
      allExemptions.unshift(newExemption);
    });
    saveExemptions(allExemptions);
  }

  return {
    updatedRequest,
    updatedSubjects: semesterSubjects,
  };
}

/**
 * Adds an official exemption note directly from Faculty Advisor and adjusts attendance calculations
 */
export function addExemptionNote(
  noteData: Omit<ExemptionNote, 'id' | 'grantedAt'>
): { note: ExemptionNote; updatedSubjects: SubjectAttendance[] } {
  const allExemptions = getExemptionNotes();
  const newNote: ExemptionNote = {
    ...noteData,
    id: `exm_${Date.now()}`,
    grantedAt: new Date().toISOString(),
  };

  saveExemptions([newNote, ...allExemptions]);

  // Adjust subject attendance for Semester 6
  const subjectsMap: Record<number, SubjectAttendance[]> = isClient
    ? JSON.parse(localStorage.getItem(STORAGE_KEYS.SUBJECTS) || JSON.stringify(SEMESTER_SUBJECTS_DATA))
    : SEMESTER_SUBJECTS_DATA;

  const sem6 = [...(subjectsMap[6] || [])];
  const targetSubIndex = sem6.findIndex((s) => s.code === noteData.subjectCode);

  if (targetSubIndex !== -1) {
    const sub = sem6[targetSubIndex];
    const newExempted = (sub.exemptedClasses || 0) + noteData.exemptionClasses;
    const newPercentage = calculatePercentage(sub.attendedClasses, newExempted, sub.totalClasses);
    const newMarginInfo = calculateAttendanceMargin(sub.attendedClasses, newExempted, sub.totalClasses, 75);

    sem6[targetSubIndex] = {
      ...sub,
      exemptedClasses: newExempted,
      percentage: newPercentage,
      status: getAttendanceStatus(newPercentage),
      margin: newMarginInfo.margin,
    };

    subjectsMap[6] = sem6;
    saveAllSubjectsData(subjectsMap);
  }

  return {
    note: newNote,
    updatedSubjects: sem6,
  };
}

/**
 * Resets local storage back to realistic default state
 */
export function resetDemoData(): void {
  if (!isClient) return;
  localStorage.setItem(STORAGE_KEYS.ACTIVE_ROLE, 'student');
  localStorage.removeItem(STORAGE_KEYS.CUSTOM_USER);
  localStorage.setItem(STORAGE_KEYS.SUBJECTS, JSON.stringify(SEMESTER_SUBJECTS_DATA));
  localStorage.setItem(STORAGE_KEYS.LEAVE_REQUESTS, JSON.stringify(INITIAL_LEAVE_REQUESTS));
  localStorage.setItem(STORAGE_KEYS.EXEMPTIONS, JSON.stringify(INITIAL_EXEMPTIONS));
  localStorage.setItem(STORAGE_KEYS.ALERTS, JSON.stringify(LOW_ATTENDANCE_ALERTS));
}
