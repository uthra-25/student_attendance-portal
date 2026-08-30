import { NextRequest, NextResponse } from 'next/server';
import { getSubjectsData } from '@/lib/storage';
import { calculateOverallAttendance } from '@/lib/utils';
import { ApiResponse, SubjectAttendance } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const semester = parseInt(searchParams.get('semester') || '6', 10);

    const subjects = getSubjectsData(semester);
    const overall = calculateOverallAttendance(subjects);

    const payload: ApiResponse<{
      subjects: SubjectAttendance[];
      overall: typeof overall;
      semester: number;
    }> = {
      success: true,
      data: {
        subjects,
        overall,
        semester,
      },
      meta: {
        total: subjects.length,
        timestamp: new Date().toISOString(),
      },
    };

    return NextResponse.json(payload, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to fetch attendance data',
      },
      { status: 500 }
    );
  }
}
