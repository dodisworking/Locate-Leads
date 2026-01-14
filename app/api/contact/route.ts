import { NextRequest, NextResponse } from 'next/server';
import { getPlaceDetails } from '@/lib/google/places';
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

    // Get detailed place information
    const placeDetails = await getPlaceDetails(business.placeId);

    // Update business with contact info
    const updatedBusiness = await prisma.business.update({
      where: { id: businessId },
      data: {
        phone: placeDetails?.formatted_phone_number || business.phone,
        email: business.email, // Email might need to be scraped separately
        website: placeDetails?.website || business.website,
      },
    });

    return NextResponse.json({
      business: updatedBusiness,
      contactInfo: {
        phone: updatedBusiness.phone,
        email: updatedBusiness.email,
        website: updatedBusiness.website,
      },
    });
  } catch (error: any) {
    console.error('Contact extraction error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to extract contact info' },
      { status: 500 }
    );
  }
}
