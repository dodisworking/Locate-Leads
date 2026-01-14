import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db/prisma';

export async function GET() {
  try {
    const emails = await prisma.email.findMany({
      include: {
        business: true,
        replies: {
          orderBy: {
            receivedAt: 'desc',
          },
        },
      },
      orderBy: {
        sentAt: 'desc',
      },
    });

    return NextResponse.json({ emails });
  } catch (error: any) {
    console.error('Get emails error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to fetch emails' },
      { status: 500 }
    );
  }
}
