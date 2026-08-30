import { NextResponse } from 'next/server';
import { resetDemoData } from '@/lib/storage';
import { ApiResponse } from '@/types';

export async function POST() {
  try {
    resetDemoData();
    const payload: ApiResponse<{ reset: boolean }> = {
      success: true,
      data: { reset: true },
      message: 'Demo data has been reset to pristine initial state.',
    };
    return NextResponse.json(payload, { status: 200 });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error.message || 'Failed to reset demo data',
      },
      { status: 500 }
    );
  }
}
