import { useState, useEffect } from 'react';

// Default fallback: New Delhi, India
const DEFAULT_LOCATION = { lat: 28.6139, lng: 77.2090 };

export function useGeolocation() {
  const [location, setLocation] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      setLocation(DEFAULT_LOCATION);
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setError(null);
        setLoading(false);
      },
      (err) => {
        setError(err.message || 'Location permission denied');
        setLocation(DEFAULT_LOCATION);
        setLoading(false);
      },
      { timeout: 8000, enableHighAccuracy: true }
    );
  }, []);

  return { location, error, loading };
}
