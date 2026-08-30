import { NextRequest, NextResponse } from 'next/server';
import { setActiveRole } from '@/lib/storage';
import { ApiResponse, Role, User } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { role } = body as { role: Role };

    if (!role || !['student', 'faculty_advisor'].includes(role)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid role provided',
        },
        { status: 400 }
      );
    }

    const updatedUser = setActiveRole(role);

    const payload: ApiResponse<User> = {
      success: true,
      data: updatedUser,
      message: `Switched role to ${role === 'faculty_advisor' ? 'Faculty Advisor' : 'Student'}`,
    };

    return NextResponse.json(payload, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to switch role',
      },
      { status: 500 }
    );
  }
}
