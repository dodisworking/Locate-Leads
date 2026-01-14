import { NextRequest, NextResponse } from 'next/server';
import { createGmailClient, getEmailThread, listEmails } from '@/lib/google/gmail';
import { prisma } from '@/lib/db/prisma';
import { cookies } from 'next/headers';

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const accessToken = cookieStore.get('gmail_access_token')?.value;
    const refreshToken = cookieStore.get('gmail_refresh_token')?.value;

    if (!accessToken || !refreshToken) {
      return NextResponse.json(
        { error: 'Gmail not connected' },
        { status: 401 }
      );
    }

    const gmail = await createGmailClient({
      access_token: accessToken,
      refresh_token: refreshToken,
    });

    // Get all sent emails from database
    const emails = await prisma.email.findMany({
      where: {
        gmailThreadId: { not: null },
      },
      include: {
        business: true,
        replies: true,
      },
    });

    const updatedEmails = [];

    for (const email of emails) {
      if (!email.gmailThreadId) continue;

      try {
        const thread = await getEmailThread(gmail, email.gmailThreadId);
        const messages = thread.messages || [];

        // Check if there are replies (messages after the first one)
        if (messages.length > 1) {
          const latestMessage = messages[messages.length - 1];
          const hasExistingReply = email.replies.some(
            (reply) => reply.body === latestMessage.snippet
          );

          if (!hasExistingReply && latestMessage) {
            // Extract reply body (simplified - in production, decode properly)
            const replyBody = latestMessage.snippet || '';

            // Simple positive detection (in production, use AI)
            const isPositive = /interested|yes|sounds good|let's talk|yes please/i.test(replyBody);

            await prisma.reply.create({
              data: {
                emailId: email.id,
                body: replyBody,
                isPositive,
              },
            });

            await prisma.email.update({
              where: { id: email.id },
              data: { status: 'replied' },
            });

            updatedEmails.push({
              emailId: email.id,
              hasReply: true,
              isPositive,
            });
          }
        }
      } catch (error) {
        console.error(`Error checking thread ${email.gmailThreadId}:`, error);
      }
    }

    return NextResponse.json({
      checked: emails.length,
      updated: updatedEmails.length,
      emails: updatedEmails,
    });
  } catch (error: any) {
    console.error('Check replies error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to check replies' },
      { status: 500 }
    );
  }
}
