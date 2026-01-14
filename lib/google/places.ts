export interface PlaceResult {
  place_id: string;
  name: string;
  formatted_address: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  rating?: number;
  website?: string;
  formatted_phone_number?: string;
  business_status?: string;
  types?: string[];
}

export async function searchPlaces(
  query: string,
  location: { lat: number; lng: number },
  radius: number,
  type?: string
): Promise<PlaceResult[]> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    console.error('❌ Google Places API key is MISSING!');
    console.error('   Checked: GOOGLE_PLACES_API_KEY and NEXT_PUBLIC_GOOGLE_PLACES_API_KEY');
    throw new Error('Google Places API key not configured. Please add GOOGLE_PLACES_API_KEY to your .env file');
  }

  console.log(`🔑 API Key found: ${apiKey.substring(0, 10)}...${apiKey.substring(apiKey.length - 4)}`);
  console.log(`📍 Searching for type "${type}" at location: ${location.lat}, ${location.lng}, radius: ${radius} miles (${radius * 1609.34}m)`);

  const url = new URL('https://places.googleapis.com/v1/places:searchNearby');
  
  const requestBody = {
    includedTypes: type ? [type] : ['restaurant', 'cafe', 'food'],
    maxResultCount: 20, // Maximum allowed by Google Places API (New) is 20, not 50!
    locationRestriction: {
      circle: {
        center: {
          latitude: location.lat,
          longitude: location.lng,
        },
        radius: radius * 1609.34, // Convert miles to meters
      },
    },
  };

  console.log(`📤 Sending request to Google Places API:`, JSON.stringify(requestBody, null, 2));
  
  const response = await fetch(url.toString(), {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Goog-Api-Key': apiKey,
      'X-Goog-FieldMask': 'places.id,places.displayName,places.formattedAddress,places.location,places.rating,places.websiteUri,places.nationalPhoneNumber,places.businessStatus,places.types',
    },
    body: JSON.stringify(requestBody),
  });

  console.log(`📥 Response status: ${response.status} ${response.statusText}`);

  if (!response.ok) {
    const errorText = await response.text();
    let errorMessage = `Places API error: ${errorText}`;
    let errorDetails: any = {};
    
    try {
      const errorJson = JSON.parse(errorText);
      errorMessage = errorJson.error?.message || errorJson.error || errorMessage;
      errorDetails = errorJson;
      console.error('❌ Google Places API Error (JSON):', JSON.stringify(errorJson, null, 2));
    } catch {
      console.error('❌ Google Places API Error (Text):', errorText);
    }
    
    console.error('❌ Places API Error Details:', {
      status: response.status,
      statusText: response.statusText,
      error: errorMessage,
      apiKey: apiKey ? `${apiKey.substring(0, 10)}...${apiKey.substring(apiKey.length - 4)}` : 'MISSING',
      url: url.toString(),
      requestBody: JSON.stringify(requestBody, null, 2),
      fullError: errorDetails,
    });
    
    // Provide more helpful error messages
    if (response.status === 403) {
      throw new Error(`API Key Error (403): ${errorMessage}. Check if Places API (New) is enabled and API key has correct permissions.`);
    } else if (response.status === 400) {
      throw new Error(`Invalid Request (400): ${errorMessage}. Check request parameters.`);
    } else {
      throw new Error(`Places API Error (${response.status}): ${errorMessage}`);
    }
  }

  const data = await response.json();
  console.log(`✅ Google Places API Response: Found ${data.places?.length || 0} places`);
  console.log(`   Full response:`, JSON.stringify(data, null, 2));
  
  // Transform to our format
  const transformed = (data.places || []).map((place: any) => ({
    place_id: place.id,
    name: place.displayName?.text || '',
    formatted_address: place.formattedAddress || '',
    geometry: {
      location: {
        lat: place.location?.latitude || 0,
        lng: place.location?.longitude || 0,
      },
    },
    rating: place.rating,
    website: place.websiteUri || undefined,
    formatted_phone_number: place.nationalPhoneNumber || undefined,
    business_status: place.businessStatus,
    types: place.types || [],
  }));
  
  console.log(`✅ Transformed ${transformed.length} places for type "${type}"`);
  return transformed;
}

export async function getPlaceDetails(placeId: string): Promise<PlaceResult | null> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    throw new Error('Google Places API key not configured');
  }

  const url = `https://places.googleapis.com/v1/places/${placeId}`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'X-Goog-Api-Key': apiKey,
      'Content-Type': 'application/json',
      'X-Goog-FieldMask': 'id,displayName,formattedAddress,location,rating,websiteUri,nationalPhoneNumber,businessStatus,types',
    },
  });

  if (!response.ok) {
    return null;
  }

  const place = await response.json();
  
  return {
    place_id: place.id,
    name: place.displayName?.text || '',
    formatted_address: place.formattedAddress || '',
    geometry: {
      location: {
        lat: place.location?.latitude || 0,
        lng: place.location?.longitude || 0,
      },
    },
    rating: place.rating,
    website: place.websiteUri || undefined,
    formatted_phone_number: place.nationalPhoneNumber || undefined,
    business_status: place.businessStatus,
    types: place.types || [],
  };
}
