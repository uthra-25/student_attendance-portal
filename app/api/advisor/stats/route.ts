import { NextResponse } from 'next/server';
import { getLowAttendanceAlerts, getLeaveRequests, getExemptionNotes } from '@/lib/storage';
import { ApiResponse, BatchStats } from '@/types';

export async function GET() {
  try {
    const alerts = getLowAttendanceAlerts();
    const leaves = getLeaveRequests();
    const exemptions = getExemptionNotes();

    const pendingLeaves = leaves.filter((l) => l.status === 'Pending').length;
    const criticalCount = alerts.filter((a) => a.severity === 'critical').length;
    const atRiskCount = alerts.filter((a) => a.severity === 'alert' || a.severity === 'watchlist').length;
    const totalStudents = 64;
    const safeCount = totalStudents - criticalCount - atRiskCount;

    const stats: BatchStats = {
      totalStudents,
      averageAttendance: 83.6,
      safeCount,
      atRiskCount,
      criticalCount,
      pendingLeavesCount: pendingLeaves,
      exemptionsGrantedCount: exemptions.length,
    };

    const payload: ApiResponse<BatchStats> = {
      success: true,
      data: stats,
      meta: {
        timestamp: new Date().toISOString(),
      },
    };

    return NextResponse.json(payload, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to fetch advisor metrics',
      },
      { status: 500 }
    );
  }
}
