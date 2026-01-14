import { NextResponse } from 'next/server';
import { getAuthUrl } from '@/lib/google/gmail';

export async function GET() {
  try {
    const authUrl = getAuthUrl();
    return NextResponse.json({ authUrl });
  } catch (error: any) {
    console.error('Gmail auth error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to get auth URL' },
      { status: 500 }
    );
  }
}
