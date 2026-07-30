import React, { useCallback, useState, useRef, useEffect } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';
import { useApp } from '../context/AppContext';
import { useSavedLocations } from '../hooks/useSavedLocations';

const containerStyle = {
  width: '100%',
  height: '100%',
};

const defaultMapOptions = {
  disableDefaultUI: true,
  zoomControl: true,
  styles: [
    { elementType: 'geometry', stylers: [{ color: '#2d1500' }] },
    { elementType: 'labels.text.stroke', stylers: [{ color: '#1a0a00' }] },
    { elementType: 'labels.text.fill', stylers: [{ color: '#a67c52' }] },
    { featureType: 'administrative.locality', elementType: 'labels.text.fill', stylers: [{ color: '#e8a838' }] },
    { featureType: 'poi', elementType: 'labels.text.fill', stylers: [{ color: '#d4c4a8' }] },
    { featureType: 'poi.park', elementType: 'geometry', stylers: [{ color: '#3d2010' }] },
    { featureType: 'poi.park', elementType: 'labels.text.fill', stylers: [{ color: '#7a4f2c' }] },
    { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#4a2810' }] },
    { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#1a0a00' }] },
    { featureType: 'road', elementType: 'labels.text.fill', stylers: [{ color: '#a67c52' }] },
    { featureType: 'road.highway', elementType: 'geometry', stylers: [{ color: '#7a4f2c' }] },
    { featureType: 'road.highway', elementType: 'geometry.stroke', stylers: [{ color: '#1a0a00' }] },
    { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#1a0a00' }] },
    { featureType: 'water', elementType: 'labels.text.fill', stylers: [{ color: '#4a2810' }] },
  ],
};

const libraries = ['places'];

export default function MapView() {
  const {
    location, filteredCafes, setSelectedCafe,
    mapCenter, setMapCenter, searchLocation, searchQuery,
    setHighlightedMarkerId, highlightedMarkerId,
    activeMode,
  } = useApp();
  const { saveLocation, locations } = useSavedLocations();
  const [map, setMap] = useState(null);
  const clustererRef = useRef(null);
  const markersRef = useRef([]);
  const [showSearchInfo, setShowSearchInfo] = useState(false);
  const [hoveredPlaceId, setHoveredPlaceId] = useState(null);

  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
    libraries,
  });

  const onLoad = useCallback(function callback(map) {
    setMap(map);
  }, []);

  const onUnmount = useCallback(function callback() {
    if (clustererRef.current) {
      clustererRef.current.clearMarkers();
      clustererRef.current = null;
    }
    markersRef.current.forEach(m => { try { m.setMap(null); } catch (_) {} });
    markersRef.current = [];
    setMap(null);
  }, []);

  // Two-way sync: when highlightedMarkerId changes from list card hover
  useEffect(() => {
    if (!map || !highlightedMarkerId) return;
    // Highlight the corresponding marker (bounce it)
    const markerData = markersRef.current.find(m => m.placeId === highlightedMarkerId);
    if (markerData) {
      markerData.marker.setAnimation(window.google.maps.Animation.BOUNCE);
      // Stop bouncing after 1.5s
      setTimeout(() => {
        markerData.marker.setAnimation(null);
      }, 1500);
    }
  }, [highlightedMarkerId, map]);

  // MarkerClusterer — create markers with staggered DROP animation
  useEffect(() => {
    if (!map || !window.google || !window.google.maps || !filteredCafes.length) {
      // Clear existing markers if no cafes
      if (clustererRef.current) {
        clustererRef.current.clearMarkers();
        clustererRef.current = null;
      }
      markersRef.current.forEach(m => { try { m.setMap(null); } catch (_) {} });
      markersRef.current = [];
      return;
    }

    let isMounted = true;
    let clusterer = null;

    const initClusterer = async () => {
      try {
        const { MarkerClusterer } = await import('@googlemaps/markerclusterer');
        if (!isMounted) return;

        // Clear previous clusterer
        if (clustererRef.current) {
          clustererRef.current.clearMarkers();
          clustererRef.current = null;
        }
        markersRef.current.forEach(m => { try { m.setMap(null); } catch (_) {} });
        markersRef.current = [];

        const googleMarkers = [];

        // Create all markers with DROP animation for staggered visual effect
        filteredCafes.forEach((cafe) => {
          const marker = new window.google.maps.Marker({
            position: { lat: cafe.lat, lng: cafe.lng },
            title: cafe.name,
            animation: google.maps.Animation.DROP,
            icon: {
              url: 'http://maps.google.com/mapfiles/ms/icons/orange-dot.png',
            },
          });

          const markerData = { marker, placeId: cafe.placeId, cafe };
          googleMarkers.push(markerData);
          markersRef.current.push(markerData);

          marker.addListener('click', () => {
            setSelectedCafe(cafe);
            setHighlightedMarkerId(cafe.placeId);
          });

          marker.addListener('mouseover', () => {
            setHoveredPlaceId(cafe.placeId);
            setHighlightedMarkerId(cafe.placeId);
          });

          marker.addListener('mouseout', () => {
            setHoveredPlaceId(null);
          });
        });

        // Stagger marker visibility by setting map after delays
        // First, add markers to map one by one with staggered delays
        googleMarkers.forEach((m, i) => {
          setTimeout(() => {
            if (isMounted) {
              // MarkerClusterer manages the map association, 
              // but we ensure the marker is ready
            }
          }, i * 80);
        });

        // Create clusterer
        clusterer = new MarkerClusterer({
          map,
          markers: googleMarkers.map(m => m.marker),
          algorithmOptions: { maxZoom: 14 },
          renderer: {
            render: ({ count, position }) => {
              const size = count < 10 ? 44 : count < 20 ? 56 : 68;
              return new window.google.maps.Marker({
                position,
                icon: {
                  path: window.google.maps.SymbolPath.CIRCLE,
                  scale: size / 10,
                  fillColor: '#e8a838',
                  fillOpacity: 1,
                  strokeColor: 'rgba(255,255,255,0.3)',
                  strokeWeight: 2,
                },
                label: {
                  text: String(count),
                  color: '#1a0a00',
                  fontSize: `${count < 10 ? 12 : 14}px`,
                  fontWeight: '700',
                  fontFamily: 'DM Sans, sans-serif',
                },
              });
            },
          },
        });

        clustererRef.current = clusterer;

        // Auto-fit bounds
        if (filteredCafes.length > 0 && isMounted) {
          const bounds = new window.google.maps.LatLngBounds();
          filteredCafes.forEach(cafe => bounds.extend({ lat: cafe.lat, lng: cafe.lng }));
          if (searchLocation) bounds.extend({ lat: searchLocation.lat, lng: searchLocation.lng });
          map.fitBounds(bounds, 60);
        }
      } catch (err) {
        console.warn('MarkerClusterer init failed:', err);
      }
    };

    initClusterer();

    return () => {
      isMounted = false;
      if (clusterer) {
        try { clusterer.clearMarkers(); } catch (_) {}
      }
      markersRef.current.forEach(m => { try { m.setMap(null); } catch (_) {} });
      markersRef.current = [];
    };
  }, [map, filteredCafes, setSelectedCafe, searchLocation, setHighlightedMarkerId]);

  // Update map center when mapCenter context changes
  useEffect(() => {
    if (map && mapCenter) {
      map.panTo(mapCenter);
      map.setZoom(15);
    }
  }, [mapCenter, map]);

  // Show search location info window
  useEffect(() => {
    if (searchLocation) {
      setShowSearchInfo(true);
      const timer = setTimeout(() => setShowSearchInfo(false), 8000);
      return () => clearTimeout(timer);
    } else {
      setShowSearchInfo(false);
    }
  }, [searchLocation]);

  const handleDragEnd = () => {
    if (map) {
      const center = map.getCenter();
      setMapCenter({ lat: center.lat(), lng: center.lng() });
    }
  };

  const currentCenter = mapCenter || location || { lat: 0, lng: 0 };

  const handlePinLocation = async () => {
    if (!map) return;
    const center = map.getCenter();
    const lat = center.lat();
    const lng = center.lng();
    const label = `Pinned Location (${new Date().toLocaleTimeString()})`;
    await saveLocation({ label, lat, lng });
    alert('Location pinned! View it in your Saved Locations drawer.');
  };

  if (loadError) {
    return <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--red)' }}>Error loading maps</div>;
  }

  if (!isLoaded || !location) {
    return <div style={{ height: '100%', background: 'var(--espresso-mid)' }} />;
  }

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      <GoogleMap
        mapContainerStyle={containerStyle}
        center={currentCenter}
        zoom={14}
        options={defaultMapOptions}
        onLoad={onLoad}
        onUnmount={onUnmount}
        onDragEnd={handleDragEnd}
      >
        {/* User Location Marker */}
        <Marker
          position={location}
          icon={{
            path: window.google.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: '#5b9bd5',
            fillOpacity: 1,
            strokeColor: '#ffffff',
            strokeWeight: 2,
          }}
        />

        {/* Search Location Marker */}
        {searchLocation && (searchLocation.lat !== location?.lat || searchLocation.lng !== location?.lng) && (
          <>
            <Marker
              position={{ lat: searchLocation.lat, lng: searchLocation.lng }}
              icon={{
                path: window.google.maps.SymbolPath.BACKWARD_CLOSED_ARROW,
                scale: 9,
                fillColor: '#e8a838',
                fillOpacity: 1,
                strokeColor: '#ffdd99',
                strokeWeight: 3,
                rotation: 0,
              }}
              title={searchLocation.name || 'Searched location'}
              onClick={() => setShowSearchInfo(prev => !prev)}
            />
            {showSearchInfo && (
              <InfoWindow
                position={{ lat: searchLocation.lat, lng: searchLocation.lng }}
                onCloseClick={() => setShowSearchInfo(false)}
              >
                <div style={{
                  background: '#1a0a00',
                  padding: '10px 14px',
                  borderRadius: 8,
                  color: '#f0e6d3',
                  fontFamily: 'DM Sans, sans-serif',
                  fontSize: '0.82rem',
                  maxWidth: 200,
                }}>
                  <div style={{ fontWeight: 600, color: '#e8a838', marginBottom: 4, fontSize: '0.9rem' }}>
                    📍 {searchLocation.name || 'Searched Area'}
                  </div>
                  <div style={{ fontSize: '0.75rem', color: '#a67c52' }}>
                    Showing {filteredCafes.length} cafe{filteredCafes.length !== 1 ? 's' : ''} nearby
                  </div>
                  {searchQuery && (
                    <div style={{ fontSize: '0.75rem', color: '#a67c52', marginTop: 4 }}>
                      Search: "{searchQuery}"
                    </div>
                  )}
                </div>
              </InfoWindow>
            )}
          </>
        )}

        {/* Saved Location Markers */}
        {locations.map(loc => (
          <Marker
            key={loc._id}
            position={{ lat: loc.lat, lng: loc.lng }}
            icon={{ url: 'http://maps.google.com/mapfiles/ms/icons/green-dot.png' }}
            title={loc.label}
          />
        ))}

        {/* Hovered Cafe InfoWindow */}
        {hoveredPlaceId && (() => {
          const markerData = markersRef.current.find(m => m.placeId === hoveredPlaceId);
          if (!markerData) return null;
          const cafe = markerData.cafe;
          const modeKey = activeMode?.toLowerCase();
          const modeScore = cafe.scores?.[modeKey];
          return (
            <InfoWindow
              position={{ lat: cafe.lat, lng: cafe.lng }}
              onCloseClick={() => setHoveredPlaceId(null)}
            >
              <div style={{
                background: '#1a0a00',
                padding: '8px 12px',
                borderRadius: 8,
                color: '#f0e6d3',
                fontFamily: 'DM Sans, sans-serif',
                fontSize: '0.78rem',
                maxWidth: 180,
              }}>
                <div style={{ fontWeight: 600, color: '#e8a838', marginBottom: 4, fontSize: '0.85rem' }}>
                  {cafe.name}
                </div>
                <div style={{ color: '#a67c52', fontSize: '0.7rem' }}>
                  {'★'.repeat(Math.round(cafe.rating || 0))} {cafe.rating?.toFixed(1)}
                  {modeScore !== undefined && (
                    <span style={{ marginLeft: 8 }}>
                      {modeKey === 'study' ? '📚' : modeKey === 'work' ? '💻' : '🍷'} {modeScore}
                    </span>
                  )}
                </div>
              </div>
            </InfoWindow>
          );
        })()}
      </GoogleMap>

      {/* Pin Map Center Button */}
      <div style={{ position: 'absolute', top: 16, right: 16 }}>
        <button
          className="btn btn-primary"
          onClick={handlePinLocation}
          style={{ boxShadow: 'var(--shadow-md)', opacity: 0.9 }}
        >
          📍 Pin Map Center
        </button>
      </div>
    </div>
  );
}
