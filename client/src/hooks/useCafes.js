import { useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { cafeApi } from '../utils/api';

const SESSION_CACHE_TTL = 5 * 60 * 1000; // 5 min client-side session cache

function getSessionCacheKey(lat, lng, radius) {
  return `cafes_${parseFloat(lat).toFixed(3)}_${parseFloat(lng).toFixed(3)}_${radius}`;
}

export function useCafes() {
  const { cafes, setCafes, setNextPageToken, setLoading, setError, activeMode } = useApp();

  const fetchNearby = useCallback(
    async (lat, lng, radius = 1500, pagetoken = '') => {
      const key = getSessionCacheKey(lat, lng, radius);
      // Skip cache if we are loading next page
      if (!pagetoken) {
        const cached = sessionStorage.getItem(key);
        if (cached) {
          try {
            const { data, nextPageToken, timestamp } = JSON.parse(cached);
            if (Date.now() - timestamp < SESSION_CACHE_TTL) {
              setCafes(data);
              setNextPageToken(nextPageToken);
              return;
            }
          } catch (_) {}
        }
      }

      // Don't show full loading spinner for pagetoken (handled locally in component usually)
      if (!pagetoken) setLoading(true);
      setError(null);
      try {
        const { data } = await cafeApi.getNearby(lat, lng, radius, '', activeMode, pagetoken);
        
        const newResults = pagetoken ? [...cafes, ...(data.results || [])] : (data.results || []);
        setCafes(newResults);
        setNextPageToken(data.nextPageToken || null);
        
        if (!pagetoken) {
          sessionStorage.setItem(
            key,
            JSON.stringify({ data: data.results, nextPageToken: data.nextPageToken || null, timestamp: Date.now() })
          );
        }
      } catch (err) {
        setError(err.message || 'Failed to load cafes');
      } finally {
        if (!pagetoken) setLoading(false);
      }
    },
    [cafes, setCafes, setNextPageToken, setLoading, setError, activeMode]
  );

  const fetchSearch = useCallback(
    async (query, lat, lng) => {
      if (!query || query.trim().length < 2) return;
      setLoading(true);
      setError(null);
      try {
        const { data } = await cafeApi.search(query, lat, lng);
        setCafes(data.results || []);
      } catch (err) {
        setError(err.message || 'Search failed');
      } finally {
        setLoading(false);
      }
    },
    [setCafes, setLoading, setError]
  );

  const fetchDetail = useCallback(async (placeId, lat, lng) => {
    try {
      const { data } = await cafeApi.getDetails(placeId, lat, lng);
      return data.result;
    } catch (err) {
      console.error('Detail fetch error:', err);
      return null;
    }
  }, []);

  return { fetchNearby, fetchSearch, fetchDetail };
}
