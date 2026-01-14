'use client';

import { useState, useEffect, useRef } from 'react';
import { Search, MapPin, SlidersHorizontal, Sparkles, Star } from 'lucide-react';

interface SearchPanelProps {
  onSearch: (data: {
    location: string;
    lat: number;
    lng: number;
    radius: number;
    businessTypes: string[];
    maxResults?: number;
  }) => void;
  loading?: boolean;
  onRadiusChange?: (radius: number) => void;
  onLocationChange?: (lat: number, lng: number) => void;
  onNewSearch?: () => void;
  onViewPreviousSearch?: () => void; // Callback to view previous search results
  hasPreviousResults?: boolean; // Whether there are previous results to view
  hasResults?: boolean;
  hasSearchedLocation?: boolean;
  locationAddress?: string; // Current location address to display in input
  onLocationInputUpdate?: (address: string) => void; // Callback to update location input
  onExpandedChange?: (expanded: boolean) => void; // Callback when expanded state changes
  isStarred?: boolean; // Whether current search is starred
  onStar?: () => void; // Callback to star current search
  onUnstar?: () => void; // Callback to unstar current search
}

const BUSINESS_TYPES = [
  'restaurant',
  'cafe',
  'food',
  'retail',
  'store',
  'business',
  'establishment',
];

export default function SearchPanel({ 
  onSearch, 
  loading, 
  onRadiusChange, 
  onLocationChange, 
  onNewSearch,
  onViewPreviousSearch,
  hasPreviousResults = false,
  hasResults,
  hasSearchedLocation = false,
  locationAddress = '',
  onExpandedChange,
  isStarred = false,
  onStar,
  onUnstar
}: SearchPanelProps) {
  const [location, setLocation] = useState('');
  const [isExpanded, setIsExpanded] = useState(false); // Control collapsed/expanded state
  
  // Update location input when locationAddress prop changes (from pin drag)
  useEffect(() => {
    if (locationAddress && locationAddress.trim() !== '') {
      setLocation(locationAddress);
    }
  }, [locationAddress]);
  
  // When hasResults changes, collapse the panel
  useEffect(() => {
    if (hasResults) {
      setIsExpanded(false);
      if (onExpandedChange) {
        onExpandedChange(false);
      }
    }
  }, [hasResults, onExpandedChange]);
  
  // Notify parent when expanded state changes
  useEffect(() => {
    if (onExpandedChange) {
      onExpandedChange(isExpanded);
    }
  }, [isExpanded, onExpandedChange]);
  
  const [radius, setRadius] = useState(1);
  const [maxResults, setMaxResults] = useState(150);
  const [selectedTypes, setSelectedTypes] = useState<string[]>(['restaurant']);
  const [showTypes, setShowTypes] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const autocompleteRef = useRef<google.maps.places.Autocomplete | null>(null);
  const onSearchRef = useRef(onSearch);
  const radiusRef = useRef(radius);
  const maxResultsRef = useRef(maxResults);
  const selectedTypesRef = useRef(selectedTypes);

  useEffect(() => {
    onSearchRef.current = onSearch;
    radiusRef.current = radius;
    maxResultsRef.current = maxResults;
    selectedTypesRef.current = selectedTypes;
  }, [onSearch, radius, maxResults, selectedTypes]);

  const handleSearch = () => {
    console.log('Search button clicked');
    
    const locationValue = location?.trim() || '';
    
    if (typeof window !== 'undefined' && window.google?.maps?.Geocoder) {
      if (locationValue) {
        console.log('Geocoding location:', locationValue);
        const geocoder = new window.google.maps.Geocoder();
        geocoder.geocode({ address: locationValue }, (results, status) => {
          console.log('Geocode status:', status, 'Results count:', results?.length);
          if (status === 'OK' && results?.[0]) {
            const loc = results[0].geometry.location;
            const lat = loc.lat();
            const lng = loc.lng();
            console.log('Geocoded coordinates:', lat, lng);
            // When user types a location and clicks search, move the pin to that location first
            // This ensures the pin and radius appear at the typed location
            if (onLocationChange) {
              console.log('📍 Moving pin to typed location:', lat, lng);
              onLocationChange(lat, lng);
            }
            // Wait a bit for the pin to move, then search
            setTimeout(() => {
              onSearch({
                location: locationValue,
                lat,
                lng,
                radius,
                businessTypes: selectedTypes,
                maxResults: maxResults,
              });
            }, 500);
          } else {
            console.error('Geocode failed:', status);
            alert(`Could not find location: ${status}. Please try a more specific address.`);
          }
        });
      } else {
        // No location input - search will use current pin location from parent
        console.log('No location input - searching from current pin location');
        // Call onSearch with placeholder values - parent will use current pin location
        onSearch({
          location: 'Current Pin Location',
          lat: 0, // Parent will use current pin location instead
          lng: 0, // Parent will use current pin location instead
          radius,
          businessTypes: selectedTypes,
          maxResults: maxResults,
        });
      }
    } else {
      console.error('Google Maps API not loaded');
      alert('Google Maps API not loaded. Please refresh the page and wait for the map to load.');
    }
  };

  useEffect(() => {
    let observer: MutationObserver | null = null;

    const initAutocomplete = () => {
      if (typeof window !== 'undefined' && window.google?.maps?.places && inputRef.current) {
        // Clear any existing autocomplete
        if (autocompleteRef.current) {
          window.google?.maps?.event?.clearInstanceListeners(autocompleteRef.current);
        }

        const autocomplete = new window.google.maps.places.Autocomplete(inputRef.current, {
          types: ['geocode', 'establishment'],
          fields: ['formatted_address', 'geometry', 'name', 'place_id'],
          componentRestrictions: undefined, // Allow all countries
        });

        autocompleteRef.current = autocomplete;

        // Style the autocomplete dropdown when it appears
        const stylePacContainer = () => {
          const pacContainer = document.querySelector('.pac-container') as HTMLElement;
          if (pacContainer) {
            pacContainer.style.zIndex = '9999';
            pacContainer.style.borderRadius = '8px';
            pacContainer.style.boxShadow = '0 4px 6px rgba(0, 0, 0, 0.1)';
            pacContainer.style.marginTop = '4px';
          }
        };

        // Style immediately and also watch for when dropdown appears
        stylePacContainer();
        observer = new MutationObserver(stylePacContainer);
        observer.observe(document.body, { childList: true, subtree: true });

        autocomplete.addListener('place_changed', () => {
          const place = autocomplete.getPlace();
          console.log('Place selected from autocomplete:', place);
          
          if (place.geometry && place.geometry.location) {
            const address = place.formatted_address || place.name || '';
            const lat = place.geometry.location.lat();
            const lng = place.geometry.location.lng();
            
            console.log('📍 Autocomplete selected - moving pin to:', address, lat, lng);
            setLocation(address);
            
            // Always update location when autocomplete place is selected
            if (onLocationChange) {
              console.log('Calling onLocationChange to move pin');
              onLocationChange(lat, lng);
            }
            
            // Just move the pin when autocomplete is selected, don't auto-search
            // User can click "Locate on Map" or "Search Businesses" button
          } else {
            console.error('Place has no geometry:', place);
          }
        });
      }
    };

    if (typeof window !== 'undefined' && window.google?.maps?.places) {
      initAutocomplete();
    } else {
      const checkInterval = setInterval(() => {
        if (typeof window !== 'undefined' && window.google?.maps?.places) {
          clearInterval(checkInterval);
          initAutocomplete();
        }
      }, 100);

      setTimeout(() => clearInterval(checkInterval), 10000);
    }

    return () => {
      if (autocompleteRef.current) {
        window.google?.maps?.event?.clearInstanceListeners(autocompleteRef.current);
      }
      if (observer) {
        observer.disconnect();
      }
    };
  }, [onLocationChange]);

  const handleLocate = () => {
    const locationValue = location?.trim() || '';
    
    if (!locationValue) {
      alert('Please enter a location first');
      return;
    }

    if (typeof window !== 'undefined' && window.google?.maps?.Geocoder) {
      console.log('Locating location on map:', locationValue);
      const geocoder = new window.google.maps.Geocoder();
      geocoder.geocode({ address: locationValue }, (results, status) => {
        if (status === 'OK' && results?.[0]) {
          const loc = results[0].geometry.location;
          const lat = loc.lat();
          const lng = loc.lng();
          const address = results[0].formatted_address || locationValue;
          
          console.log('📍 Locating pin to:', address, lat, lng);
          setLocation(address);
          
          if (onLocationChange) {
            onLocationChange(lat, lng);
          }
        } else {
          console.error('Geocode failed:', status);
          alert(`Could not find location: ${status}. Please try a more specific address.`);
        }
      });
    } else {
      console.error('Google Maps API not loaded');
      alert('Google Maps API not loaded. Please refresh the page and wait for the map to load.');
    }
  };

  const toggleType = (type: string) => {
    setSelectedTypes((prev) =>
      prev.includes(type) ? prev.filter((t) => t !== type) : [...prev, type]
    );
  };

  return (
    <div className="bg-white rounded-xl shadow-xl border border-blue-100 p-6 space-y-6">
      {/* Location Input - Hide when results are shown */}
      {!hasResults && (
        <div className="relative z-50">
        <div className="flex items-center justify-between mb-2">
          <label className="block text-sm font-semibold text-gray-700">
            <MapPin className="w-4 h-4 inline mr-1.5 text-blue-600" />
            Location
          </label>
          {hasSearchedLocation && (onStar || onUnstar) && (
            <button
              onClick={(e) => {
                e.preventDefault();
                if (isStarred && onUnstar) {
                  onUnstar();
                } else if (!isStarred && onStar) {
                  onStar();
                }
              }}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
              title={isStarred ? 'Unstar this location' : 'Star this location'}
            >
              <Star
                className={`w-5 h-5 ${
                  isStarred
                    ? 'text-yellow-500 fill-yellow-500'
                    : 'text-gray-400 hover:text-yellow-500'
                } transition-colors`}
              />
            </button>
          )}
        </div>
        <input
          ref={inputRef}
          type="text"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder="Enter address or place name"
          className="w-full px-4 py-3 border-2 border-blue-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-800 placeholder-gray-400"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              handleSearch();
            }
          }}
        />
        {/* Google Places Autocomplete dropdown will appear here automatically */}
        </div>
      )}

      {/* Locate Button - Show when location has text */}
      {!hasResults && location.trim() && !hasSearchedLocation && (
        <button
          onClick={(e) => {
            e.preventDefault();
            handleLocate();
          }}
          className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 px-4 rounded-lg font-semibold hover:from-blue-600 hover:to-blue-700 transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
        >
          <MapPin className="w-5 h-5" />
          <span>Locate on Map</span>
        </button>
      )}

      {/* Collapsible Controls - Show only after search is clicked or when expanded, but hide when results are shown */}
      {!hasResults && (hasSearchedLocation || isExpanded) && (
        <div className="space-y-5 pt-4 border-t border-blue-100">
          {/* Radius Slider */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Search Radius: <span className="text-blue-600 font-bold">{radius}</span> {radius === 1 ? 'mile' : 'miles'}
            </label>
            <input
              type="range"
              min="1"
              max="25"
              value={radius}
              onChange={(e) => {
                const newRadius = Number(e.target.value);
                setRadius(newRadius);
                onRadiusChange?.(newRadius);
              }}
              className="w-full h-2 bg-gradient-to-r from-blue-100 to-blue-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>1 mi</span>
              <span>25 mi</span>
            </div>
          </div>

          {/* Max Businesses Slider */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-3">
              Max Businesses: <span className="text-blue-600 font-bold">{maxResults.toLocaleString()}</span>
            </label>
            <input
              type="range"
              min="18"
              max="18000"
              step="18"
              value={maxResults}
              onChange={(e) => {
                const newMax = Number(e.target.value);
                setMaxResults(newMax);
                maxResultsRef.current = newMax;
              }}
              className="w-full h-2 bg-gradient-to-r from-purple-100 to-purple-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>18</span>
              <span>18,000</span>
            </div>
          </div>

          {/* Additional Filters */}
          <div>
            <button
              onClick={() => setShowTypes(!showTypes)}
              className="flex items-center gap-2 text-sm font-semibold text-gray-700 hover:text-blue-600 transition-colors"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Additional Filters
            </button>
            {showTypes && (
              <div className="mt-3 flex flex-wrap gap-2">
                {BUSINESS_TYPES.map((type) => (
                  <button
                    key={type}
                    onClick={() => toggleType(type)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                      selectedTypes.includes(type)
                        ? 'bg-blue-600 text-white shadow-md'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Button Section - Only show after first search */}
      {hasSearchedLocation && (
        <>
          {hasResults && !loading ? (
            /* After Search - Show New Search Button */
            <>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  const newExpanded = !isExpanded;
                  setIsExpanded(newExpanded);
                  if (onNewSearch && newExpanded) {
                    // When expanding, hide results and show controls
                    onNewSearch();
                  }
                }}
                className="w-full bg-gradient-to-r from-blue-600 to-blue-700 text-white py-3 px-4 rounded-lg font-semibold hover:from-blue-700 hover:to-blue-800 transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2"
              >
                <MapPin className="w-5 h-5" />
                <span>New Search</span>
              </button>
              
              {/* See Most Recent Searches - Only show when expanded */}
              {isExpanded && (
                <div className="pt-4 border-t border-blue-100">
                  <button
                    onClick={() => {
                      // TODO: Implement recent searches functionality
                      console.log('See most recent searches clicked');
                    }}
                    className="w-full text-blue-600 hover:text-blue-700 text-sm font-medium py-2 text-left"
                  >
                    ← See most recent searches
                  </button>
                </div>
              )}
            </>
          ) : (
            /* Before Search - Show Search Button */
            <>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  console.log('Search button clicked - location:', location, 'loading:', loading);
                  handleSearch();
                }}
                disabled={loading || !location.trim()}
                className={`w-full py-4 px-6 rounded-xl font-bold text-lg transition-all shadow-lg flex items-center justify-center gap-3 ${
                  loading || !location.trim()
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed opacity-60'
                    : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:from-blue-700 hover:to-blue-800 hover:shadow-xl transform hover:scale-[1.02] active:scale-[0.98]'
                }`}
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-white"></div>
                    <span>Searching...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-6 h-6" />
                    <span>Search Businesses</span>
                  </>
                )}
              </button>
              
              {/* View Previous Search - Show in separate bubble when expanded (after New Search clicked) */}
              {isExpanded && hasPreviousResults && onViewPreviousSearch && (
                <div className="mt-3">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      setIsExpanded(false);
                      if (onExpandedChange) {
                        onExpandedChange(false);
                      }
                      onViewPreviousSearch();
                    }}
                    className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700 py-3 px-4 rounded-lg font-medium transition-colors shadow-sm hover:shadow-md flex items-center justify-center gap-2 border border-gray-200"
                  >
                    <span>View Previous Search</span>
                  </button>
                </div>
              )}
            </>
          )}
        </>
      )}
      
      {loading && (
        <div className="text-sm text-blue-600 text-center animate-pulse">
          🔍 Comprehensive search in progress...
          <br />
          <span className="text-xs text-gray-500">Scanning up to {maxResults.toLocaleString()} businesses</span>
        </div>
      )}
    </div>
  );
}
