import React, { useCallback, useState, useRef, useEffect } from 'react';
import { GoogleMap, useJsApiLoader, Marker, InfoWindow } from '@react-google-maps/api';
import { useApp } from '../context/AppContext';
import { useSavedLocations } from '../hooks/useSavedLocations';

const containerStyle = {
  width: '100%',
  height: '100%',
};

// Dark theme map styles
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

export default function MapView() {
  const { location, filteredCafes, setSelectedCafe, mapCenter, setMapCenter } = useApp();
  const { saveLocation, locations } = useSavedLocations();
  const [map, setMap] = useState(null);
  
  const { isLoaded, loadError } = useJsApiLoader({
    id: 'google-map-script',
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '',
  });

  const onLoad = useCallback(function callback(map) {
    setMap(map);
  }, []);

  const onUnmount = useCallback(function callback(map) {
    setMap(null);
  }, []);

  // Update map center when mapCenter context changes (e.g., from SavedLocationsPanel)
  useEffect(() => {
    if (map && mapCenter) {
      map.panTo(mapCenter);
      map.setZoom(15);
    }
  }, [mapCenter, map]);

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
    return <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>Error loading maps</div>;
  }

  if (!isLoaded || !location) {
    return <div style={{ height: '100%', background: 'var(--espresso-mid)' }}></div>;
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

        {/* Saved Locations Markers */}
        {locations.map(loc => (
          <Marker
            key={loc._id}
            position={{ lat: loc.lat, lng: loc.lng }}
            icon={{ url: 'http://maps.google.com/mapfiles/ms/icons/green-dot.png' }}
            title={loc.label}
          />
        ))}

        {/* Cafe Markers */}
        {filteredCafes.map(cafe => (
          <Marker
            key={cafe.placeId}
            position={{ lat: cafe.lat, lng: cafe.lng }}
            onClick={() => setSelectedCafe(cafe)}
            icon={{ url: 'http://maps.google.com/mapfiles/ms/icons/orange-dot.png' }}
          />
        ))}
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
