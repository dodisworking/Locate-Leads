'use client';

import { GoogleMap, useJsApiLoader, Marker } from '@react-google-maps/api';
import { useMemo, useEffect, useState, useRef } from 'react';

const containerStyle = {
  width: '100%',
  height: '100%',
};

interface MapViewProps {
  center: { lat: number; lng: number };
  radius?: number; // in miles
  businesses?: Array<{
    id: string;
    name: string;
    lat: number;
    lng: number;
  }>;
  selectedBusinessId?: string;
  onBusinessClick?: (businessId: string) => void;
  onMapClick?: (lat: number, lng: number) => void; // Callback when map is clicked
  onCenterChange?: (lat: number, lng: number) => void; // Callback when center pin is dragged
  showCenterPin?: boolean; // Whether to show the draggable center pin
}

export default function MapView({
  center,
  radius = 5,
  businesses = [],
  selectedBusinessId,
  onBusinessClick,
  onMapClick,
  onCenterChange,
  showCenterPin = true,
}: MapViewProps) {
  const libraries: ('places')[] = ['places'];
  
  const { isLoaded } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
    libraries,
  });

  const [map, setMap] = useState<google.maps.Map | null>(null);
  const [centerPin, setCenterPin] = useState<google.maps.Marker | null>(null);
  const [pinEmojiMarker, setPinEmojiMarker] = useState<google.maps.Marker | null>(null);
  const circleRef = useRef<google.maps.Circle | null>(null);
  const circleInstanceRef = useRef<google.maps.Circle | null>(null); // Track the actual circle instance
  const [pinJustDropped, setPinJustDropped] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const circleOptions = useMemo(
    () => ({
      fillColor: '#3b82f6',
      fillOpacity: 0.2,
      strokeColor: '#2563eb',
      strokeOpacity: 0.8,
      strokeWeight: 2,
      clickable: false,
      draggable: false,
      editable: false,
      visible: true,
      zIndex: 0, // Lower z-index so it's behind the pin
    }),
    []
  );

  const radiusInMeters = useMemo(() => radius * 1609.34, [radius]); // Convert miles to meters

  // Calculate zoom level based on radius
  const getZoomLevel = (r: number) => {
    if (r <= 1) return 15;
    if (r <= 3) return 14;
    if (r <= 5) return 13;
    if (r <= 10) return 12;
    if (r <= 15) return 11;
    return 10;
  };

  const [zoomLevel, setZoomLevel] = useState(12); // Start more zoomed out
  const [initialRadius, setInitialRadius] = useState(true); // Track if this is the initial load

  // Function to animate circle expansion
  const animateCircleExpansion = () => {
    if (!circleInstanceRef.current || radius <= 0) return;
    
    setPinJustDropped(true);
    // Show circle
    circleInstanceRef.current.setOptions({ visible: true });
    
    // Animate from 0 to full radius
    const startRadius = 0;
    const endRadius = radiusInMeters;
    const duration = 600; // 600ms animation
    const startTime = Date.now();
    
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Easing function (ease-out)
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const currentRadius = startRadius + (endRadius - startRadius) * easeOut;
      
      if (circleInstanceRef.current) {
        circleInstanceRef.current.setRadius(currentRadius);
      }
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setPinJustDropped(false);
      }
    };
    
    requestAnimationFrame(animate);
  };

  // Create circle when map loads or when radius becomes > 0
  useEffect(() => {
    if (!map || !isLoaded) {
      return;
    }

    // If circle doesn't exist and radius > 0, create it
    if (!circleInstanceRef.current && radius > 0) {
      console.log('🆕 Creating new circle with radius:', radius, 'miles');
      circleInstanceRef.current = new google.maps.Circle({
        center: center,
        radius: radiusInMeters,
        ...circleOptions,
        map: map,
        visible: true,
      });
      // Animate circle expansion when first created
      setTimeout(() => {
        if (circleInstanceRef.current) {
          animateCircleExpansion();
        }
      }, 100);
    } else if (circleInstanceRef.current && radius <= 0) {
      // Remove circle if radius is 0
      circleInstanceRef.current.setMap(null);
      circleInstanceRef.current = null;
    } else if (circleInstanceRef.current && radius > 0) {
      // Ensure circle is visible and on the map
      if (!circleInstanceRef.current.getMap()) {
        circleInstanceRef.current.setMap(map);
      }
      circleInstanceRef.current.setOptions({ visible: true });
    }
  }, [map, isLoaded, radius, radiusInMeters, center, circleOptions]); // Create/update when needed

  // Update circle radius when radius changes (but NOT during drag)
  useEffect(() => {
    if (circleInstanceRef.current && radius > 0 && map && isLoaded) {
      if (!isDragging) {
        console.log('🔄 Updating circle radius to:', radius, 'miles (', radiusInMeters, 'meters)');
        circleInstanceRef.current.setRadius(radiusInMeters);
        circleInstanceRef.current.setCenter(center);
      }
      // Always ensure circle is visible when radius > 0
      circleInstanceRef.current.setOptions({ visible: true });
    }
  }, [radius, radiusInMeters, isDragging, map, isLoaded, center]);

  // Update circle center when center changes (but NOT during drag - drag handler does this)
  useEffect(() => {
    if (circleInstanceRef.current && !isDragging && !pinJustDropped) {
      circleInstanceRef.current.setCenter(center);
    }
  }, [center, isDragging, pinJustDropped]);

      // Only set initial zoom, don't change it when radius changes
      useEffect(() => {
        if (map && isLoaded && !map.getZoom()) {
          // Start more zoomed out to show the radius nicely
          const initialZoom = 12; // More zoomed out for better initial view
          setZoomLevel(initialZoom);
          map.setZoom(initialZoom);
        }
      }, [map, isLoaded]); // Removed radius from dependencies

  // Pan map to center when center changes (for programmatic updates like search)
  useEffect(() => {
    if (map && !isDragging) {
      const currentCenter = map.getCenter();
      if (currentCenter) {
        const currentLat = currentCenter.lat();
        const currentLng = currentCenter.lng();
        // Only pan if center has changed significantly (more than 0.001 degrees)
        const latDiff = Math.abs(currentLat - center.lat);
        const lngDiff = Math.abs(currentLng - center.lng);
        if (latDiff > 0.001 || lngDiff > 0.001) {
          console.log('🗺️ Panning map to new center:', center);
          map.panTo(center);
          // Update zoom based on radius
          const newZoom = getZoomLevel(radius);
          const currentZoom = map.getZoom();
          if (currentZoom && Math.abs(currentZoom - newZoom) > 1) {
            map.setZoom(newZoom);
          }
          // Trigger pin drop animation after pan
          if (!pinJustDropped) {
            setPinJustDropped(true);
            setTimeout(() => setPinJustDropped(false), 1000);
          }
        }
      } else {
        // If map center is not available, set it directly
        map.setCenter(center);
        const newZoom = getZoomLevel(radius);
        map.setZoom(newZoom);
      }
    }
  }, [center, map, isDragging, radius, pinJustDropped]);

  // Update center pin position, pin emoji, and circle center when center changes
  useEffect(() => {
    if (centerPin) {
      centerPin.setPosition(center);
      console.log('📍 Center pin updated to:', center);
    }
    // Update pin emoji position
    if (pinEmojiMarker && !isDragging) {
      pinEmojiMarker.setPosition(center);
      console.log('📍 Pin emoji updated to:', center);
    }
    // Update circle center when pin moves (but don't animate on programmatic moves or during drag)
    if (circleInstanceRef.current && !isDragging) {
      circleInstanceRef.current.setCenter(center);
      // Ensure circle is visible when radius > 0
      if (radius > 0) {
        circleInstanceRef.current.setOptions({ visible: true });
        // Animate circle if it was just dropped
        if (pinJustDropped) {
          setTimeout(() => {
            if (circleInstanceRef.current) {
              animateCircleExpansion();
            }
          }, 100);
        }
      }
      console.log('📍 Circle center updated to:', center);
    }
  }, [center, centerPin, pinEmojiMarker, isDragging, radius, pinJustDropped]);

  // Cleanup: Remove circle when component unmounts
  useEffect(() => {
    return () => {
      if (circleInstanceRef.current) {
        console.log('🧹 Cleaning up circle on unmount');
        circleInstanceRef.current.setMap(null);
        circleInstanceRef.current = null;
      }
    };
  }, []);

  // Cleanup circle when radius becomes 0
  useEffect(() => {
    if (radius <= 0 && circleInstanceRef.current) {
      console.log('🧹 Removing circle (radius is 0)');
      circleInstanceRef.current.setMap(null);
      circleInstanceRef.current = null;
    }
  }, [radius]);

  // Debug logging - MUST be before any conditional returns
  useEffect(() => {
    if (isLoaded) {
      console.log('🗺️ MapView state - showCenterPin:', showCenterPin, 'isLoaded:', isLoaded, 'map:', !!map, 'center:', center);
    }
  }, [showCenterPin, isLoaded, map, center]);

  // Handle map click to drop pin
  const handleMapClick = (e: google.maps.MapMouseEvent) => {
    if (e.latLng && onMapClick) {
      const lat = e.latLng.lat();
      const lng = e.latLng.lng();
      setPinJustDropped(true);
      onMapClick(lat, lng);
      // Trigger animation after a short delay
      setTimeout(() => {
        if (circleInstanceRef.current && radius > 0) {
          animateCircleExpansion();
        }
      }, 200);
    }
  };

  // Handle center pin drag
  const handleCenterPinDragEnd = (e: google.maps.MapMouseEvent | any) => {
    // Get position from the marker itself, not the event
    if (centerPin && onCenterChange) {
      const position = centerPin.getPosition();
      if (position) {
        const lat = position.lat();
        const lng = position.lng();
        onCenterChange(lat, lng);
      }
    } else if (e?.latLng && onCenterChange) {
      // Fallback to event latLng if available
      const lat = e.latLng.lat();
      const lng = e.latLng.lng();
      onCenterChange(lat, lng);
    }
  };

  if (!isLoaded) {
    return (
      <div className="w-full h-full bg-gray-100 flex items-center justify-center">
        <div className="text-gray-500">Loading map...</div>
      </div>
    );
  }

  return (
    <GoogleMap
      mapContainerStyle={containerStyle}
      center={center}
      zoom={zoomLevel}
      onLoad={(map) => {
        setMap(map);
        // Set initial center and zoom
        map.setCenter(center);
        map.setZoom(getZoomLevel(radius));
        // Add click listener to map
        map.addListener('click', handleMapClick);
      }}
      onClick={handleMapClick}
      options={{
        disableDefaultUI: false,
        zoomControl: true,
        streetViewControl: false,
        mapTypeControl: false,
        fullscreenControl: true,
      }}
    >
      {/* Circle is managed manually via useEffect - no Circle component needed */}

      {/* Draggable Center Pin - Invisible but draggable, with animated pin emoji */}
      {showCenterPin && isLoaded && (
        <>
          {/* Invisible draggable marker */}
          <Marker
            position={center}
            title="Search Center - Drag to move location"
            draggable={true}
            cursor="move"
            zIndex={1000}
            onLoad={(marker) => {
              console.log('🎯 Draggable marker loaded at:', center);
              setCenterPin(marker);
              // Add drag listeners to the marker
              marker.addListener('dragstart', () => {
                setIsDragging(true);
                // Store current radius to preserve it during drag
                if (circleInstanceRef.current) {
                  const currentRadius = circleInstanceRef.current.getRadius();
                  console.log('🎯 Drag start - preserving radius:', currentRadius, 'meters');
                  // Keep circle visible and at same radius during drag
                  circleInstanceRef.current.setOptions({ visible: true });
                  // Ensure radius doesn't change
                  circleInstanceRef.current.setRadius(currentRadius);
                }
              });
              marker.addListener('drag', () => {
                // Update pin emoji position and circle center while dragging
                const position = marker.getPosition();
                if (position && circleInstanceRef.current) {
                  // Update pin emoji to follow the drag
                  if (pinEmojiMarker) {
                    pinEmojiMarker.setPosition(position);
                  }
                  // Update ONLY the circle center - radius stays the same
                  const currentRadius = circleInstanceRef.current.getRadius();
                  circleInstanceRef.current.setCenter({
                    lat: position.lat(),
                    lng: position.lng(),
                  });
                  // Force radius to stay the same (safety check)
                  circleInstanceRef.current.setRadius(currentRadius);
                }
              });
              marker.addListener('dragend', () => {
                setIsDragging(false);
                const position = marker.getPosition();
                if (position && onCenterChange) {
                  const lat = position.lat();
                  const lng = position.lng();
                  console.log('📍 Pin dragged to:', lat, lng);
                  
                  // Ensure radius is preserved
                  if (circleInstanceRef.current) {
                    const currentRadius = circleInstanceRef.current.getRadius();
                    circleInstanceRef.current.setCenter({ lat, lng });
                    circleInstanceRef.current.setRadius(currentRadius); // Keep radius
                    circleInstanceRef.current.setOptions({ visible: true });
                    console.log('✅ Circle updated - radius preserved:', currentRadius, 'meters');
                  }
                  
                  onCenterChange(lat, lng);
                }
              });
            }}
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              scale: 30, // Large invisible hit area
              fillColor: '#000000',
              fillOpacity: 0,
              strokeColor: '#000000',
              strokeOpacity: 0,
            }}
          />
          
          {/* Visible animated pin emoji marker (not draggable, follows drag) */}
          <Marker
            position={center}
            draggable={false}
            zIndex={999}
            onLoad={(marker) => {
              console.log('📍 Pin emoji marker loaded at:', center);
              setPinEmojiMarker(marker);
            }}
            label={{
              text: '📍',
              fontSize: '36px',
              fontWeight: 'bold',
            }}
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              scale: 0.1,
              fillOpacity: 0,
              strokeOpacity: 0,
            }}
            optimized={false}
          />
        </>
      )}

      {/* Business Markers */}
      {businesses.map((business) => (
        <Marker
          key={business.id}
          position={{ lat: business.lat, lng: business.lng }}
          title={business.name}
          onClick={() => onBusinessClick?.(business.id)}
          icon={{
            url: selectedBusinessId === business.id
              ? 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png'
              : 'http://maps.google.com/mapfiles/ms/icons/red-dot.png',
            scaledSize: new window.google.maps.Size(32, 32),
          }}
        />
      ))}
    </GoogleMap>
  );
}
