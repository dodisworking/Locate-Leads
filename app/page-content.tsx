'use client';

import { useEffect, useState, Suspense } from 'react';
import dynamic from 'next/dynamic';
import { useSearchParams } from 'next/navigation';
import SearchPanel from './components/SearchPanel';
import BusinessList from './components/BusinessList';
import ContactInfo from './components/ContactInfo';
import EmailComposer from './components/EmailComposer';
import SearchingAnimation from './components/SearchingAnimation';
import BusinessDetailModal from './components/BusinessDetailModal';
import { MapPin, Loader2, AlertCircle, ExternalLink, Search, Star, X } from 'lucide-react';

const MapView = dynamic(() => import('./components/Map/MapView'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-gray-100 flex items-center justify-center">
      <div className="text-gray-500">Loading map...</div>
    </div>
  ),
});

interface Business {
  id: string;
  name: string;
  address: string;
  phone?: string | null;
  email?: string | null;
  website?: string | null;
  rating?: number | null;
  lat?: number | null;
  lng?: number | null;
}

export default function HomePageContent() {
  const searchParams = useSearchParams();
  const [location, setLocation] = useState({ lat: 37.7749, lng: -122.4194 }); // Default: San Francisco
  const [locationAddress, setLocationAddress] = useState(''); // Store the address string
  const [radius, setRadius] = useState(1);
  const [showRadius, setShowRadius] = useState(true); // Control whether to show radius circle - start with true to show pin
  const [hasSearchedLocation, setHasSearchedLocation] = useState(false); // Track if location has been searched
  const [isExpanded, setIsExpanded] = useState(false); // Track if search panel is expanded
  const [businesses, setBusinesses] = useState<Business[]>([]);
  const [previousBusinesses, setPreviousBusinesses] = useState<Business[]>([]); // Store previous search results
  const [selectedBusinessId, setSelectedBusinessId] = useState<string | undefined>();
  const [selectedBusiness, setSelectedBusiness] = useState<Business | null>(null);
  const [showContactInfo, setShowContactInfo] = useState(false);
  const [showEmailComposer, setShowEmailComposer] = useState(false);
  const [loading, setLoading] = useState(false);
  const [contactLoading, setContactLoading] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [starredSearches, setStarredSearches] = useState<Array<{
    id: string;
    location: string;
    locationAddress: string;
    lat: number;
    lng: number;
    radius: number;
    timestamp: number;
  }>>([]);
  const [showStarredModal, setShowStarredModal] = useState(false);
  const [showBusinessDetailModal, setShowBusinessDetailModal] = useState(false);
  const [starredBusinesses, setStarredBusinesses] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Load starred searches from localStorage
    const stored = localStorage.getItem('starredSearches');
    if (stored) {
      try {
        setStarredSearches(JSON.parse(stored));
      } catch (e) {
        console.error('Error loading starred searches:', e);
      }
    }

    // Load starred businesses from localStorage
    const storedBusinesses = localStorage.getItem('starredBusinesses');
    if (storedBusinesses) {
      try {
        const businessIds = JSON.parse(storedBusinesses);
        setStarredBusinesses(new Set(businessIds));
      } catch (e) {
        console.error('Error loading starred businesses:', e);
      }
    }
  }, [searchParams]);

  const isCurrentSearchStarred = () => {
    if (!locationAddress || !hasSearchedLocation) return false;
    return starredSearches.some(
      (search) =>
        Math.abs(search.lat - location.lat) < 0.0001 &&
        Math.abs(search.lng - location.lng) < 0.0001 &&
        search.locationAddress === locationAddress
    );
  };

  const handleStarSearch = () => {
    if (!locationAddress || !hasSearchedLocation) {
      alert('Please search for a location first');
      return;
    }

    const searchId = `${location.lat}-${location.lng}-${Date.now()}`;
    const newStarredSearch = {
      id: searchId,
      location: locationAddress,
      locationAddress: locationAddress,
      lat: location.lat,
      lng: location.lng,
      radius: radius,
      timestamp: Date.now(),
    };

    const updated = [...starredSearches, newStarredSearch];
    setStarredSearches(updated);
    localStorage.setItem('starredSearches', JSON.stringify(updated));
  };

  const handleUnstarSearch = () => {
    const updated = starredSearches.filter(
      (search) =>
        !(
          Math.abs(search.lat - location.lat) < 0.0001 &&
          Math.abs(search.lng - location.lng) < 0.0001 &&
          search.locationAddress === locationAddress
        )
    );
    setStarredSearches(updated);
    localStorage.setItem('starredSearches', JSON.stringify(updated));
  };

  const handleLoadStarredSearch = (starredSearch: typeof starredSearches[0]) => {
    setLocation({ lat: starredSearch.lat, lng: starredSearch.lng });
    setLocationAddress(starredSearch.locationAddress);
    setRadius(starredSearch.radius);
    setShowRadius(true);
    setHasSearchedLocation(true);
    setShowStarredModal(false);
    // Optionally trigger search automatically
    // handleSearch({...});
  };

  const handleDeleteStarredSearch = (id: string) => {
    const updated = starredSearches.filter((search) => search.id !== id);
    setStarredSearches(updated);
    localStorage.setItem('starredSearches', JSON.stringify(updated));
  };

  const handleSearch = async (data: {
    location: string;
    lat: number;
    lng: number;
    radius: number;
    businessTypes: string[];
    maxResults?: number;
  }) => {
    console.log('handleSearch called with:', data);
    setLoading(true);
    setBusinesses([]);
    setSelectedBusinessId(undefined);
    setSelectedBusiness(null);
    setShowContactInfo(false);
    setShowEmailComposer(false);
    setShowRadius(true); // Show radius circle during search
    setHasSearchedLocation(true); // Mark that location has been searched

    try {
      // Use coordinates from search data if provided (not 0,0), otherwise use current pin location
      let searchLat: number;
      let searchLng: number;
      
      if (data.lat !== 0 && data.lng !== 0 && !isNaN(data.lat) && !isNaN(data.lng)) {
        // Use coordinates from search data and update location state
        searchLat = data.lat;
        searchLng = data.lng;
        // Update location state first, then continue with search
        setLocation({ lat: searchLat, lng: searchLng });
        setRadius(data.radius || radius); // Update radius state
        setShowRadius(true); // Ensure radius is shown
        console.log('📍 Updating pin location to search coordinates:', searchLat, searchLng);
        
        // Update location address if provided
        if (data.location && data.location !== 'Current Pin Location') {
          setLocationAddress(data.location);
        }
      } else {
        // Use current pin location
        searchLat = location.lat;
        searchLng = location.lng;
      }
      
      const searchRadius = data.radius || radius; // Use radius from search data or current radius
      
      console.log('🔍 Searching from location:', { lat: searchLat, lng: searchLng, radius: searchRadius });
      
      // Validate coordinates - ensure they're valid numbers and not 0,0 (which means no location was set)
      if (isNaN(searchLat) || isNaN(searchLng) || (searchLat === 0 && searchLng === 0)) {
        console.error('❌ Invalid location:', { lat: searchLat, lng: searchLng });
        throw new Error('Invalid location. Please click on the map or enter a location first.');
      }

      // Use the location string from data, or create one from coordinates
      const searchLocation = data.location && data.location !== 'Current Pin Location' 
        ? data.location 
        : (locationAddress || `Lat: ${searchLat}, Lng: ${searchLng}`);
      
      console.log('Calling /api/places with:', {
        location: searchLocation,
        lat: searchLat,
        lng: searchLng,
        radius: searchRadius,
        businessTypes: data.businessTypes,
        maxResults: data.maxResults || 150,
      });

      // Show progress message for comprehensive search
      console.log('🔍 Starting comprehensive business search...');
      console.log('   This may take 30-60 seconds as we search through hundreds of business types...');
      
      const response = await fetch('/api/places', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          location: searchLocation, // Use address or coordinates
          lat: searchLat, // Use PIN location
          lng: searchLng, // Use PIN location
          radius: searchRadius, // Use current radius from slider
          businessTypes: data.businessTypes,
          maxResults: data.maxResults || 150,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        console.error('❌ API Error Response:', errorData);
        const errorMessage = errorData.error || errorData.details || 'Failed to search places';
        throw new Error(errorMessage);
      }

      const result = await response.json();
      console.log('✅ Search result received:', {
        total: result.total,
        businesses: result.businesses?.length || 0,
        withWebsite: result.withWebsite || 0,
        withoutWebsite: result.withoutWebsite || 0,
        searchStats: result.searchStats,
      });
      
      // Always set businesses, even if empty - let the UI handle the display
      setBusinesses(result.businesses || []);
      setShowRadius(false); // Hide radius circle after search completes
      
      if (result.businesses && result.businesses.length > 0) {
        const withWebsite = result.withWebsite || 0;
        const withoutWebsite = result.withoutWebsite || 0;
        console.log(`✅ Found ${result.businesses.length} businesses (${withWebsite} with website, ${withoutWebsite} without website)`);
      } else {
        console.log('⚠️ No businesses found in this area after comprehensive search');
        console.log('   Search stats:', result.searchStats);
        // Show helpful message if search completed but found nothing
        if (result.searchStats) {
          const { typesSearched, typesSuccessful, typesFailed } = result.searchStats;
          console.log(`   Searched ${typesSearched} types: ${typesSuccessful} successful, ${typesFailed} failed`);
          if (typesFailed > typesSuccessful) {
            alert(`Search completed but found no businesses.\n\nPossible issues:\n- API key may be invalid\n- Location may have no businesses\n- ${typesFailed} out of ${typesSearched} business type searches failed\n\nCheck the browser console (F12) for detailed error messages.`);
          }
        }
      }
      } catch (error: any) {
        console.error('Search error:', error);
        setLoading(false);
        setShowRadius(true); // Keep radius circle visible on error
        alert(`Failed to search businesses: ${error.message || 'Please check your API keys and ensure Places API (New) is enabled.'}`);
        return; // Don't set loading to false again
      } finally {
        setLoading(false);
      }
  };

  const handleBusinessSelect = (businessId: string) => {
    setSelectedBusinessId(businessId);
    const business = businesses.find((b) => b.id === businessId);
    setSelectedBusiness(business || null);
    setShowContactInfo(false);
    setShowEmailComposer(false);
    setShowBusinessDetailModal(true); // Open the modal
  };

  const isBusinessStarred = (businessId: string) => {
    return starredBusinesses.has(businessId);
  };

  const handleStarBusiness = (businessId: string) => {
    const updated = new Set(starredBusinesses);
    updated.add(businessId);
    setStarredBusinesses(updated);
    localStorage.setItem('starredBusinesses', JSON.stringify(Array.from(updated)));
  };

  const handleUnstarBusiness = (businessId: string) => {
    const updated = new Set(starredBusinesses);
    updated.delete(businessId);
    setStarredBusinesses(updated);
    localStorage.setItem('starredBusinesses', JSON.stringify(Array.from(updated)));
  };

  const handleGetContact = async (businessId: string) => {
    setContactLoading(true);
    setShowContactInfo(true);
    setShowEmailComposer(false);

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ businessId }),
      });

      if (!response.ok) throw new Error('Failed to get contact info');

      const result = await response.json();
      const updatedBusiness = result.business;

      // Update business in list
      setBusinesses((prev) =>
        prev.map((b) => (b.id === businessId ? updatedBusiness : b))
      );

      setSelectedBusiness(updatedBusiness);
    } catch (error) {
      console.error('Contact extraction error:', error);
      alert('Failed to extract contact information.');
    } finally {
      setContactLoading(false);
    }
  };

  const handleSendEmail = async (subject: string, body: string) => {
    if (!selectedBusiness || !selectedBusiness.email) {
      alert('No email address available for this business');
      return;
    }

    setSendingEmail(true);

    try {
      const response = await fetch('/api/email/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessId: selectedBusiness.id,
          subject,
          body,
          to: selectedBusiness.email,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to send email');
      }

      alert('Email sent successfully!');
      setShowEmailComposer(false);
    } catch (error: any) {
      console.error('Send email error:', error);
      alert(error.message || 'Failed to send email. Please try again.');
    } finally {
      setSendingEmail(false);
    }
  };


  return (
    <div className="min-h-screen bg-gray-50 overflow-hidden">
      {/* Header */}
      <header className="bg-gradient-to-r from-blue-600 to-blue-700 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white mb-1">📍 LocateLeads</h1>
              <p className="text-sm text-blue-100">
                Discover businesses without websites • Generate personalized outreach
              </p>
            </div>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setShowStarredModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 text-white rounded-lg backdrop-blur-sm transition-colors"
              >
                <Star className="w-4 h-4" />
                <span>Starred ({starredSearches.length})</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-180px)]">
          {/* Left Column - Search Panel & Results */}
          <div className="lg:col-span-1 flex flex-col space-y-4 overflow-hidden">
            <div className="flex-shrink-0">
              <SearchPanel 
              onSearch={handleSearch} 
              loading={loading}
              hasResults={businesses.length > 0}
              hasSearchedLocation={hasSearchedLocation}
              locationAddress={locationAddress}
              onNewSearch={() => {
                console.log('New Search clicked - resetting search state');
                // Store current results as previous before clearing
                if (businesses.length > 0) {
                  setPreviousBusinesses(businesses);
                }
                setBusinesses([]);
                setSelectedBusinessId(undefined);
                setSelectedBusiness(null);
                setShowContactInfo(false);
                setShowEmailComposer(false);
                setShowRadius(true);
                setIsExpanded(true); // Expand controls when New Search is clicked
              }}
              onViewPreviousSearch={() => {
                console.log('View Previous Search clicked - showing results again');
                // Restore previous results
                if (previousBusinesses.length > 0) {
                  setBusinesses(previousBusinesses);
                }
                setIsExpanded(false); // Collapse panel to show previous results
              }}
              hasPreviousResults={previousBusinesses.length > 0}
              onExpandedChange={(expanded: boolean) => {
                setIsExpanded(expanded);
              }}
              isStarred={isCurrentSearchStarred()}
              onStar={handleStarSearch}
              onUnstar={handleUnstarSearch}
              onRadiusChange={(newRadius) => {
                setRadius(newRadius);
                console.log('Radius changed to:', newRadius, 'miles - circle will update');
              }}
              onLocationChange={(lat, lng) => {
                // Always update location when changed (from autocomplete or pin drag)
                // This allows the pin to move when user types a location
                setLocation({ lat, lng });
                setShowRadius(true);
                setHasSearchedLocation(true);
                console.log('📍 Location changed to:', lat, lng, '- pin and circle will update');
                if (typeof window !== 'undefined' && window.google?.maps?.Geocoder) {
                  const geocoder = new window.google.maps.Geocoder();
                  geocoder.geocode({ location: { lat, lng } }, (results, status) => {
                    if (status === 'OK' && results?.[0]) {
                      setLocationAddress(results[0].formatted_address);
                    }
                  });
                }
              }}
            />
            </div>
            
            {/* Business List - On Left Side, Below Search Panel */}
            {businesses.length > 0 && !isExpanded && (
              <div className="flex-1 min-h-0 overflow-y-auto">
                <BusinessList
                businesses={businesses}
                selectedBusinessId={selectedBusinessId}
                onBusinessSelect={handleBusinessSelect}
                onGetContact={handleGetContact}
                loading={loading}
                showAll={businesses.length > 0 && businesses.some(b => b.website)}
                isBusinessStarred={(businessId: string) => isBusinessStarred(businessId)}
                onStarBusiness={handleStarBusiness}
                onUnstarBusiness={handleUnstarBusiness}
              />
              </div>
            )}
          </div>

          {/* Right Column - Map & Business List */}
          <div className="lg:col-span-2 flex flex-col overflow-hidden h-full">
            {/* Map with Nice Border */}
            <div className="bg-white rounded-xl shadow-xl border-4 border-blue-200 overflow-hidden relative flex-shrink-0 h-full" style={{ height: '100%' }}>
              {loading && (
                <div className="absolute inset-0 bg-white bg-opacity-95 z-10 flex items-center justify-center">
                  <div className="text-center max-w-md px-6">
                    <SearchingAnimation />
                    <p className="text-lg font-medium text-gray-700 mt-6">Finding what you need...</p>
                  </div>
                </div>
              )}
              <MapView
                center={location}
                radius={showRadius ? radius : 0}
                businesses={businesses.map((b) => ({
                  id: b.id,
                  name: b.name,
                  lat: b.lat || location.lat,
                  lng: b.lng || location.lng,
                }))}
                selectedBusinessId={selectedBusinessId}
                onBusinessClick={handleBusinessSelect}
                onMapClick={(lat, lng) => {
                  setLocation({ lat, lng });
                  setShowRadius(true); // Show radius when map is clicked
                  setHasSearchedLocation(true); // Mark location as set so sliders appear
                  // Reverse geocode to get address for display
                  if (typeof window !== 'undefined' && window.google?.maps?.Geocoder) {
                    const geocoder = new window.google.maps.Geocoder();
                    geocoder.geocode({ location: { lat, lng } }, (results, status) => {
                      if (status === 'OK' && results?.[0]) {
                        setLocationAddress(results[0].formatted_address);
                        console.log('Map clicked at:', results[0].formatted_address);
                      }
                    });
                  }
                }}
                onCenterChange={(lat, lng) => {
                  console.log('📍 Pin dragged to:', lat, lng);
                  setLocation({ lat, lng });
                  setShowRadius(true); // Show radius when pin is dragged
                  setHasSearchedLocation(true); // Mark location as set so sliders appear
                  // Reverse geocode to update location input when pin is moved
                  if (typeof window !== 'undefined' && window.google?.maps?.Geocoder) {
                    const geocoder = new window.google.maps.Geocoder();
                    geocoder.geocode({ location: { lat, lng } }, (results, status) => {
                      if (status === 'OK' && results?.[0]) {
                        const address = results[0].formatted_address;
                        setLocationAddress(address);
                        console.log('📍 Pin moved to:', address);
                      }
                    });
                  }
                }}
                showCenterPin={true}
              />
            </div>

          </div>
        </div>

        {/* Contact Info & Email Composer - Below Everything */}
        {selectedBusiness && showContactInfo && (
          <div className="mt-6">
            <ContactInfo business={selectedBusiness} loading={contactLoading} />
          </div>
        )}

        {selectedBusiness && showContactInfo && selectedBusiness.email && (
          <div className="mt-4">
            <button
              onClick={() => {
                setShowEmailComposer(true);
                setShowContactInfo(false);
              }}
              className="w-full bg-blue-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Generate & Send Email
            </button>
          </div>
        )}

        {selectedBusiness && showEmailComposer && (
          <div className="mt-4">
            <EmailComposer
              business={selectedBusiness}
              onSend={handleSendEmail}
              loading={sendingEmail}
            />
          </div>
        )}
      </div>

      {/* Starred Searches Modal */}
      {showStarredModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden flex flex-col">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
                <Star className="w-6 h-6 text-yellow-500 fill-yellow-500" />
                Starred Searches
              </h2>
              <button
                onClick={() => setShowStarredModal(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              {starredSearches.length === 0 ? (
                <div className="text-center py-12">
                  <Star className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg">No starred searches yet</p>
                  <p className="text-gray-400 text-sm mt-2">Star a location to save it for later</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {starredSearches
                    .sort((a, b) => b.timestamp - a.timestamp)
                    .map((search) => (
                      <div
                        key={search.id}
                        className="border border-gray-200 rounded-lg p-4 hover:border-blue-300 hover:shadow-md transition-all"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <MapPin className="w-4 h-4 text-blue-600" />
                              <h3 className="font-semibold text-gray-800">{search.locationAddress}</h3>
                            </div>
                            <div className="text-sm text-gray-600 space-y-1">
                              <p>Radius: {search.radius} {search.radius === 1 ? 'mile' : 'miles'}</p>
                              <p className="text-xs text-gray-400">
                                {new Date(search.timestamp).toLocaleString()}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 ml-4">
                            <button
                              onClick={() => handleLoadStarredSearch(search)}
                              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                            >
                              Load
                            </button>
                            <button
                              onClick={() => handleDeleteStarredSearch(search.id)}
                              className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                              title="Delete"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Business Detail Modal */}
      <BusinessDetailModal
        business={selectedBusiness}
        isOpen={showBusinessDetailModal}
        onClose={() => setShowBusinessDetailModal(false)}
        isStarred={selectedBusiness ? isBusinessStarred(selectedBusiness.id) : false}
        onStar={selectedBusiness ? () => handleStarBusiness(selectedBusiness.id) : undefined}
        onUnstar={selectedBusiness ? () => handleUnstarBusiness(selectedBusiness.id) : undefined}
        onSendAIChatBot={selectedBusiness ? (business: Business) => {
          console.log('Send AI Chat Bot clicked for:', business.name);
          // TODO: Implement AI chat bot functionality
          alert(`AI Chat Bot feature coming soon for ${business.name}!\n\nWebsite: ${business.website || 'N/A'}\nEmail: ${business.email || 'N/A'}`);
        } : undefined}
      />
    </div>
  );
}
