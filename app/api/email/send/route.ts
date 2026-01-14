import { NextRequest, NextResponse } from 'next/server';
import { createGmailClient, sendEmail } from '@/lib/google/gmail';
import { prisma } from '@/lib/db/prisma';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { businessId, subject, body: emailBody, to } = body;

    if (!businessId || !subject || !emailBody || !to) {
      return NextResponse.json(
        { error: 'Business ID, subject, body, and recipient email are required' },
        { status: 400 }
      );
    }

    const cookieStore = await cookies();
    const accessToken = cookieStore.get('gmail_access_token')?.value;
    const refreshToken = cookieStore.get('gmail_refresh_token')?.value;

    if (!accessToken || !refreshToken) {
      return NextResponse.json(
        { error: 'Gmail not connected. Please connect your Gmail account first.' },
        { status: 401 }
      );
    }

    // Create Gmail client
    const gmail = await createGmailClient({
      access_token: accessToken,
      refresh_token: refreshToken,
    });

    // Send email
    const messageId = await sendEmail(gmail, to, subject, emailBody);

    // Get thread ID (simplified - in production, extract from message)
    const threadId = messageId; // Gmail uses message ID as thread ID for new threads

    // Save email to database
    const email = await prisma.email.create({
      data: {
        businessId,
        subject,
        body: emailBody,
        gmailThreadId: threadId,
        status: 'sent',
      },
      include: {
        business: true,
      },
    });

    return NextResponse.json({
      success: true,
      email,
      messageId,
    });
  } catch (error: any) {
    console.error('Email send error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to send email' },
      { status: 500 }
    );
  }
}
