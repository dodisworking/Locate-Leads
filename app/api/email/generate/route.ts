import { NextRequest, NextResponse } from 'next/server';
import { generateEmail } from '@/lib/ai/email';
import { prisma } from '@/lib/db/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { businessId } = body;

    if (!businessId) {
      return NextResponse.json(
        { error: 'Business ID is required' },
        { status: 400 }
      );
    }

    // Get business from database
    const business = await prisma.business.findUnique({
      where: { id: businessId },
    });

    if (!business) {
      return NextResponse.json(
        { error: 'Business not found' },
        { status: 404 }
      );
    }

    // Generate email using AI
    const email = await generateEmail({
      name: business.name,
      address: business.address,
      phone: business.phone || undefined,
    });

    return NextResponse.json({
      subject: email.subject,
      body: email.body,
    });
  } catch (error: any) {
    console.error('Email generation error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate email' },
      { status: 500 }
    );
  }
}
