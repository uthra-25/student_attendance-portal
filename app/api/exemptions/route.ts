import { NextRequest, NextResponse } from 'next/server';
import { getExemptionNotes, addExemptionNote } from '@/lib/storage';
import { ApiResponse, ExemptionNote, SubjectAttendance } from '@/types';

export async function GET() {
  try {
    const exemptions = getExemptionNotes();
    const payload: ApiResponse<ExemptionNote[]> = {
      success: true,
      data: exemptions,
      meta: {
        total: exemptions.length,
        timestamp: new Date().toISOString(),
      },
    };
    return NextResponse.json(payload, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to fetch exemption notes',
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { studentId, studentName, studentRegNo, subjectCode, subjectName, exemptionClasses, category, notes, grantedBy } = body;

    if (!studentId || !subjectCode || !exemptionClasses || !notes) {
      return NextResponse.json(
        {
          success: false,
          message: 'Student ID, Subject code, number of exemption classes, and justification notes are required.',
        },
        { status: 400 }
      );
    }

    const { note, updatedSubjects } = addExemptionNote({
      studentId,
      studentName: studentName || 'Uthra S',
      studentRegNo: studentRegNo || '717822P101',
      subjectCode,
      subjectName: subjectName || subjectCode,
      exemptionClasses: Number(exemptionClasses),
      category: category || 'Medical Certificate',
      grantedBy: grantedBy || 'Dr. K. Ramanathan',
      notes,
    });

    const payload: ApiResponse<{ note: ExemptionNote; updatedSubjects: SubjectAttendance[] }> = {
      success: true,
      data: {
        note,
        updatedSubjects,
      },
      message: `Exemption of ${exemptionClasses} class(es) successfully added to ${subjectCode}. Attendance recalculated.`,
    };

    return NextResponse.json(payload, { status: 201 });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to add exemption note',
      },
      { status: 500 }
    );
  }
}
