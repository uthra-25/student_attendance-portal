import { NextResponse } from 'next/server';
import { getActiveUser } from '@/lib/storage';
import { ApiResponse, User } from '@/types';

export async function GET() {
  try {
    const user = getActiveUser();
    const payload: ApiResponse<User> = {
      success: true,
      data: user,
    };
    return NextResponse.json(payload, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to fetch current user',
      },
      { status: 500 }
    );
  }
}
