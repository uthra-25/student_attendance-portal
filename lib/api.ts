import axios, { AxiosInstance, AxiosResponse } from 'axios';
import {
  ApiResponse,
  Role,
  SubjectAttendance,
  LeaveRequest,
  ExemptionNote,
  LowAttendanceAlert,
  BatchStats,
  User,
  LeaveStatus,
} from '@/types';

// Create base Axios instance
const axiosInstance: AxiosInstance = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
    'X-Client-App': 'Uthra-Attendance-Portal-Round2',
  },
  timeout: 10000,
});

// Response interceptor for consistent unwrapping and error handling
axiosInstance.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error) => {
    const customError = {
      message: error.response?.data?.message || error.message || 'An unexpected error occurred',
      status: error.response?.status || 500,
      data: error.response?.data,
    };
    return Promise.reject(customError);
  }
);

export const api = {
  /**
   * Fetch subject-wise attendance metrics for a specific semester
   */
  async getAttendance(semester = 6): Promise<
    ApiResponse<{
      subjects: SubjectAttendance[];
      overall: {
        percentage: number;
        totalClasses: number;
        attendedClasses: number;
        exemptedClasses: number;
        status: 'safe' | 'warning' | 'critical';
      };
      semester: number;
    }>
  > {
    const response = await axiosInstance.get(`/attendance?semester=${semester}`);
    return response.data;
  },

  /**
   * Fetch list of leave / OD requests
   */
  async getLeaveRequests(studentId?: string): Promise<ApiResponse<LeaveRequest[]>> {
    const url = studentId ? `/leave-requests?studentId=${studentId}` : '/leave-requests';
    const response = await axiosInstance.get(url);
    return response.data;
  },

  /**
   * Submit a new leave or OD request
   */
  async submitLeaveRequest(
    payload: Omit<LeaveRequest, 'id' | 'appliedAt' | 'status' | 'tokenNumber' | 'isOdCredited'>
  ): Promise<ApiResponse<LeaveRequest>> {
    const response = await axiosInstance.post('/leave-requests', payload);
    return response.data;
  },

  /**
   * Faculty Advisor action: Approve or Reject a leave request with remarks
   */
  async reviewLeaveRequest(
    requestId: string,
    payload: { status: LeaveStatus; advisorRemarks: string; advisorName: string }
  ): Promise<ApiResponse<{ updatedRequest: LeaveRequest; updatedSubjects: SubjectAttendance[] }>> {
    const response = await axiosInstance.patch(`/leave-requests/${requestId}`, payload);
    return response.data;
  },

  /**
   * Fetch all exemption notes
   */
  async getExemptions(): Promise<ApiResponse<ExemptionNote[]>> {
    const response = await axiosInstance.get('/exemptions');
    return response.data;
  },

  /**
   * Faculty Advisor: Add an official exemption note
   */
  async addExemption(
    payload: Omit<ExemptionNote, 'id' | 'grantedAt'>
  ): Promise<ApiResponse<{ note: ExemptionNote; updatedSubjects: SubjectAttendance[] }>> {
    const response = await axiosInstance.post('/exemptions', payload);
    return response.data;
  },

  /**
   * Faculty Advisor: Fetch low attendance alerts (<75% threshold)
   */
  async getLowAttendanceAlerts(): Promise<ApiResponse<LowAttendanceAlert[]>> {
    const response = await axiosInstance.get('/alerts');
    return response.data;
  },

  /**
   * Fetch aggregate batch overview metrics
   */
  async getBatchStats(): Promise<ApiResponse<BatchStats>> {
    const response = await axiosInstance.get('/advisor/stats');
    return response.data;
  },

  /**
   * Role management: fetch current user & switch role
   */
  async getActiveUser(): Promise<ApiResponse<User>> {
    const response = await axiosInstance.get('/auth/me');
    return response.data;
  },

  async switchRole(role: Role): Promise<ApiResponse<User>> {
    const response = await axiosInstance.post('/auth/switch-role', { role });
    return response.data;
  },

  /**
   * Reset demo data to clean seed state
   */
  async resetDemo(): Promise<ApiResponse<{ reset: boolean }>> {
    const response = await axiosInstance.post('/auth/reset');
    return response.data;
  },
};

export default api;
