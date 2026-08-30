import { NextRequest, NextResponse } from 'next/server';
import { reviewLeaveRequest } from '@/lib/storage';
import { ApiResponse, LeaveRequest, SubjectAttendance } from '@/types';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const requestId = params.id;
    const body = await request.json();
    const { status, advisorRemarks, advisorName } = body;

    if (!status || !['Approved', 'Rejected'].includes(status)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Status must be either "Approved" or "Rejected"',
        },
        { status: 400 }
      );
    }

    const { updatedRequest, updatedSubjects } = reviewLeaveRequest(
      requestId,
      status,
      advisorRemarks || (status === 'Approved' ? 'Approved by Class Advisor.' : 'Rejected per policy.'),
      advisorName || 'Dr. K. Ramanathan'
    );

    const payload: ApiResponse<{
      updatedRequest: LeaveRequest;
      updatedSubjects: SubjectAttendance[];
    }> = {
      success: true,
      data: {
        updatedRequest,
        updatedSubjects,
      },
      message: `Leave request ${status.toLowerCase()} successfully.${
        status === 'Approved' ? ' Attendance metrics updated with OD credits.' : ''
      }`,
    };

    return NextResponse.json(payload, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to update leave request',
      },
      { status: 500 }
    );
  }
}
