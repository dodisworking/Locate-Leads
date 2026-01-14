import { NextRequest, NextResponse } from 'next/server';
import { searchPlaces } from '@/lib/google/places';
import { prisma } from '@/lib/db/prisma';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { location, radius, businessTypes, lat, lng, maxResults } = body;

    console.log('📥 Received search request:', {
      location,
      lat,
      lng,
      radius,
      businessTypes,
      maxResults,
    });

    if (!location || !lat || !lng) {
      console.error('❌ Missing required parameters');
      return NextResponse.json(
        { error: 'Location, lat, and lng are required' },
        { status: 400 }
      );
    }

    // Check API key
    const apiKey = process.env.GOOGLE_PLACES_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY;
    if (!apiKey) {
      console.error('❌ Google Places API key is MISSING from environment variables!');
      return NextResponse.json(
        { 
          error: 'Google Places API key not configured',
          details: 'Please add GOOGLE_PLACES_API_KEY to your .env file'
        },
        { status: 500 }
      );
    }
    console.log(`✅ API Key found: ${apiKey.substring(0, 10)}...`);

    // COMPREHENSIVE SEARCH - Find up to maxResults businesses nearby
    // Search MANY business types (each returns max 20) and combine to get desired amount
    const searchRadius = parseFloat(radius) || 5;
    const targetMaxResults = parseInt(maxResults) || 150; // Default to 150 if not provided
    
    console.log(`🔍 COMPREHENSIVE SEARCH: Finding up to ${targetMaxResults} businesses...`);
    console.log(`📍 Location: ${location}, Radius: ${searchRadius} miles`);
    console.log(`🔑 API Key: ${apiKey ? 'Present' : 'MISSING'}`);
    
    // Search MANY business types to get up to 1000 results
    // Each type can return up to 20 results, so we need 50+ types to get 1000
    const typesToSearch = [
      // Food & Dining (10 types)
      'restaurant', 'cafe', 'bakery', 'bar', 'fast_food_restaurant', 
      'ice_cream_shop', 'meal_takeaway', 'meal_delivery',
      // Retail & Shopping (20 types)
      'supermarket', 'grocery_store', 'clothing_store', 'shoe_store', 'book_store',
      'jewelry_store', 'convenience_store', 'department_store', 'shopping_mall',
      'electronics_store', 'furniture_store', 'hardware_store', 'toy_store',
      'sporting_goods_store', 'pet_store', 'florist', 'gift_shop',
      // Services (15 types)
      'pharmacy', 'beauty_salon', 'hair_care', 'spa', 'gym',
      'car_repair', 'gas_station', 'bank', 'atm', 'post_office',
      'laundry', 'dry_cleaning', 'real_estate_agency', 'insurance_agency',
      // Professional Services (10 types)
      'dentist', 'doctor', 'hospital', 'veterinary_care', 'lawyer',
      'accounting', 'plumber', 'electrician', 'general_contractor',
      // Entertainment & Recreation (10 types)
      'movie_theater', 'museum', 'art_gallery', 'library', 'park',
      'bowling_alley', 'amusement_center', 'zoo', 'stadium',
      // More Services (10 types)
      'car_wash', 'car_dealer', 'bicycle_store', 'travel_agency',
      'moving_company', 'storage', 'funeral_home', 'cemetery',
      'locksmith', 'roofer',
      // More Retail (10 types)
      'liquor_store', 'cannabis_store', 'tobacco_shop', 'pawn_shop',
      'antique_store', 'vintage_store', 'thrift_store', 'consignment_store',
      'market', 'farmers_market',
      // More Food (5 types)
      'food', 'meal_delivery_service', 'food_court', 'food_truck',
      // More Services (5 types)
      'nail_salon', 'tanning_salon', 'massage', 'chiropractor',
      'physical_therapy',
    ];
    
    let places: any[] = [];
    let successCount = 0;
    let errorCount = 0;
    
    // Calculate how many types we need to search based on target maxResults
    // Each type returns max 20, so we need (maxResults / 20) types, plus some buffer
    const typesNeeded = Math.ceil(targetMaxResults / 20) + 5; // Add buffer for duplicates
    const typesToSearchLimited = typesToSearch.slice(0, Math.min(typesNeeded, typesToSearch.length));
    
    console.log(`📊 Will search ${typesToSearchLimited.length} business types to find up to ${targetMaxResults} businesses`);
    
    for (const type of typesToSearchLimited) {
      // Stop if we already have enough places
      if (places.length >= targetMaxResults) {
        console.log(`✅ Already have ${places.length} places (target: ${targetMaxResults}), stopping search`);
        break;
      }
      
      try {
        console.log(`Searching for: ${type}... (Current total: ${places.length})`);
        const typePlaces = await searchPlaces(
          location,
          { lat: parseFloat(lat), lng: parseFloat(lng) },
          searchRadius,
          type
        );
        
        console.log(`✅ Found ${typePlaces.length} places of type ${type}`);
        places = [...places, ...typePlaces];
        successCount++;
        
        // Small delay to avoid rate limiting
        await new Promise(resolve => setTimeout(resolve, 100));
      } catch (error: any) {
        errorCount++;
        console.error(`⚠️ Error searching for ${type}:`, error.message);
        // Continue with other types even if one fails
        await new Promise(resolve => setTimeout(resolve, 50));
      }
    }
    
    // Remove duplicates by place_id
    places = places.filter((place, index, self) =>
      index === self.findIndex((p) => p.place_id === place.place_id)
    );
    
    // Limit to target maxResults
    places = places.slice(0, targetMaxResults);
    
    console.log(`✅ Search complete: ${successCount} successful, ${errorCount} errors`);
    console.log(`✅ Total unique places found: ${places.length}`);

    // Check website status for each business
    // IMPORTANT: Some businesses might not have websiteUri in the initial search response
    // We mark them as "no website" if the field is missing, null, empty, or just whitespace
    const businessesWithWebsites = places.filter((place) => {
      const website = place.website;
      // Consider it "has website" only if website exists and is not empty
      return website && typeof website === 'string' && website.trim() !== '';
    });
    
    const businessesWithoutWebsites = places.filter((place) => {
      const website = place.website;
      // Consider it "no website" if:
      // - No website field (undefined)
      // - Null value
      // - Empty string
      // - Just whitespace
      return !website || (typeof website === 'string' && website.trim() === '');
    });
    
    console.log(`📊 Website status: ${businessesWithWebsites.length} with website, ${businessesWithoutWebsites.length} without website`);
    console.log(`📊 Total places checked: ${places.length}`);
    
    // Log some examples to verify we're getting website data
    if (places.length > 0) {
      const sampleWithWebsite = places.find(p => p.website && typeof p.website === 'string' && p.website.trim() !== '');
      const sampleWithoutWebsite = places.find(p => !p.website || (typeof p.website === 'string' && p.website.trim() === ''));
      console.log(`📊 Sample with website:`, sampleWithWebsite ? { name: sampleWithWebsite.name, website: sampleWithWebsite.website } : 'None found');
      console.log(`📊 Sample without website:`, sampleWithoutWebsite ? { name: sampleWithoutWebsite.name, website: sampleWithoutWebsite.website } : 'None found');
    }
    
    // Return ALL businesses found (up to targetMaxResults, or whatever we found)
    const resultsToReturn = places;

    // Save search to database - create search first, then upsert businesses to avoid duplicates
    const search = await prisma.search.create({
      data: {
        location,
        radius: parseFloat(radius) || 5,
        businessTypes: JSON.stringify(businessTypes || []),
      },
    });
    
    // Upsert each business to avoid duplicate placeId errors
    const savedBusinesses = [];
    for (const place of resultsToReturn) {
      try {
        const business = await prisma.business.upsert({
          where: { placeId: place.place_id },
          update: {
            name: place.name,
            address: place.formatted_address,
            phone: place.formatted_phone_number,
            rating: place.rating,
            website: place.website || null,
            lat: place.geometry.location.lat,
            lng: place.geometry.location.lng,
          },
          create: {
            placeId: place.place_id,
            name: place.name,
            address: place.formatted_address,
            phone: place.formatted_phone_number,
            rating: place.rating,
            website: place.website || null,
            lat: place.geometry.location.lat,
            lng: place.geometry.location.lng,
            searchId: search.id,
          },
        });
        savedBusinesses.push(business);
      } catch (error: any) {
        // If business already exists in another search, create a new entry for this search
        if (error.code === 'P2002') {
          const existingBusiness = await prisma.business.findUnique({
            where: { placeId: place.place_id },
          });
          if (existingBusiness) {
            // Create a new business entry linked to this search
            const newBusiness = await prisma.business.create({
              data: {
                placeId: `${place.place_id}_${search.id}`, // Make unique for this search
                name: place.name,
                address: place.formatted_address,
                phone: place.formatted_phone_number,
                rating: place.rating,
                website: place.website || null,
                lat: place.geometry.location.lat,
                lng: place.geometry.location.lng,
                searchId: search.id,
              },
            });
            savedBusinesses.push(newBusiness);
          }
        } else {
          console.error('Error saving business:', error);
        }
      }
    }

    // Count businesses with and without websites
    const withWebsite = savedBusinesses.filter(b => b.website && b.website.trim() !== '').length;
    const withoutWebsite = savedBusinesses.length - withWebsite;

    // Log final results
    console.log(`✅ Search complete! Returning ${savedBusinesses.length} businesses`);
    console.log(`   - ${withWebsite} with website`);
    console.log(`   - ${withoutWebsite} without website`);

    return NextResponse.json({
      searchId: search.id,
      businesses: savedBusinesses,
      total: savedBusinesses.length,
      filtered: businessesWithoutWebsites.length,
      totalFound: places.length,
      withWebsite,
      withoutWebsite,
      searchStats: {
        typesSearched: typesToSearch.length,
        typesSuccessful: successCount,
        typesFailed: errorCount,
      },
    });
  } catch (error: any) {
    console.error('Places API error:', error);
    console.error('Error details:', {
      message: error.message,
      stack: error.stack,
    });
    return NextResponse.json(
      { 
        error: error.message || 'Failed to search places',
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      },
      { status: 500 }
    );
  }
}
