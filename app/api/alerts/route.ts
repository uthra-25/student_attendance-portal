import { NextResponse } from 'next/server';
import { getLowAttendanceAlerts } from '@/lib/storage';
import { ApiResponse, LowAttendanceAlert } from '@/types';

export async function GET() {
  try {
    const alerts = getLowAttendanceAlerts();
    const payload: ApiResponse<LowAttendanceAlert[]> = {
      success: true,
      data: alerts,
      meta: {
        total: alerts.length,
        timestamp: new Date().toISOString(),
      },
    };
    return NextResponse.json(payload, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to fetch low attendance alerts',
      },
      { status: 500 }
    );
  }
}
