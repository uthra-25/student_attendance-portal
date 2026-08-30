import { NextRequest, NextResponse } from 'next/server';
import { getLeaveRequests, createLeaveRequest } from '@/lib/storage';
import { ApiResponse, LeaveRequest } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('studentId');

    let allRequests = getLeaveRequests();
    if (studentId) {
      allRequests = allRequests.filter((r) => r.studentId === studentId);
    }

    const payload: ApiResponse<LeaveRequest[]> = {
      success: true,
      data: allRequests,
      meta: {
        total: allRequests.length,
        timestamp: new Date().toISOString(),
      },
    };

    return NextResponse.json(payload, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to fetch leave requests',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    if (!body.category || !body.startDate || !body.endDate || !body.reason) {
      return NextResponse.json(
        {
          success: false,
          message: 'Please provide category, start date, end date, and justification reason.',
        },
        { status: 400 }
      );
    }

    const newRequest = createLeaveRequest(body);

    const payload: ApiResponse<LeaveRequest> = {
      success: true,
      data: newRequest,
      message: 'Leave / On-Duty request submitted successfully and queued for Faculty Advisor review.',
    };

    return NextResponse.json(payload, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to submit leave request',
      },
      { status: 500 }
    );
  }
}
