export type Role = 'student' | 'faculty_advisor';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  registerNumber?: string;
  department: string;
  semester?: number;
  section?: string;
  avatarUrl?: string;
  advisorName?: string;
  designation?: string;
  phone?: string;
}

export type SubjectCategory = 'Theory' | 'Lab' | 'Professional Elective' | 'Open Elective';
export type AttendanceStatus = 'safe' | 'warning' | 'critical';

export interface SubjectAttendance {
  id: string;
  code: string;
  name: string;
  faculty: string;
  category: SubjectCategory;
  totalClasses: number;
  attendedClasses: number;
  exemptedClasses: number;
  percentage: number;
  targetPercentage: number;
  margin: number;
  status: AttendanceStatus;
  semester: number;
  credit: number;
}

export interface DailyAttendanceRecord {
  id: string;
  date: string;
  day: string;
  period: number;
  timeSlot: string;
  subjectCode: string;
  subjectName: string;
  faculty: string;
  status: 'Present' | 'Absent' | 'On-Duty' | 'Exempted';
}

export type LeaveCategory =
  | 'Medical'
  | 'On-Duty Symposium'
  | 'Sports / Culturals'
  | 'Hackathon / Conference'
  | 'Personal / Family'
  | 'Internship Interview';

export type LeaveStatus = 'Pending' | 'Approved' | 'Rejected';

export interface AffectedSubjectSummary {
  code: string;
  name: string;
  periods: number;
}

export interface LeaveRequest {
  id: string;
  studentId: string;
  studentName: string;
  studentRegNo: string;
  studentSemester: number;
  category: LeaveCategory;
  startDate: string;
  endDate: string;
  totalDays: number;
  affectedSubjects: AffectedSubjectSummary[];
  reason: string;
  documentName?: string;
  documentSize?: string;
  status: LeaveStatus;
  appliedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  advisorRemarks?: string;
  tokenNumber: string;
  isOdCredited?: boolean;
}

export interface ExemptionNote {
  id: string;
  studentId: string;
  studentName: string;
  studentRegNo: string;
  subjectCode: string;
  subjectName: string;
  exemptionClasses: number;
  category: 'Medical Certificate' | 'Sports Tournament' | 'Symposium OD' | 'Dean Special Sanction';
  grantedBy: string;
  grantedAt: string;
  notes: string;
  referenceLeaveId?: string;
}

export interface LowAttendanceAlert {
  id: string;
  studentId: string;
  studentName: string;
  studentRegNo: string;
  semester: number;
  section: string;
  overallAttendance: number;
  criticalSubjects: {
    code: string;
    name: string;
    percentage: number;
    deficitHours: number;
  }[];
  severity: 'critical' | 'alert' | 'watchlist'; // critical <65%, alert 65-74%, watchlist 75-80%
  lastWarningSent?: string;
  parentName: string;
  parentContact: string;
  parentEmail: string;
}

export interface BatchStats {
  totalStudents: number;
  averageAttendance: number;
  safeCount: number;
  atRiskCount: number;
  criticalCount: number;
  pendingLeavesCount: number;
  exemptionsGrantedCount: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: {
    total?: number;
    timestamp?: string;
    page?: number;
  };
}
