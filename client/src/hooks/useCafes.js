import { useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { cafeApi } from '../utils/api';

const SESSION_CACHE_TTL = 5 * 60 * 1000; // 5 min client-side session cache

function getSessionCacheKey(lat, lng, radius) {
  return `cafes_${parseFloat(lat).toFixed(3)}_${parseFloat(lng).toFixed(3)}_${radius}`;
}

export function useCafes() {
  const { setCafes, setLoading, setError, activeMode } = useApp();

  const fetchNearby = useCallback(
    async (lat, lng, radius = 1500) => {
      const key = getSessionCacheKey(lat, lng, radius);
      const cached = sessionStorage.getItem(key);

      if (cached) {
        try {
          const { data, timestamp } = JSON.parse(cached);
          if (Date.now() - timestamp < SESSION_CACHE_TTL) {
            setCafes(data);
            return;
          }
        } catch (_) {
          // Stale/corrupt cache — fall through
        }
      }

      setLoading(true);
      setError(null);
      try {
        const { data } = await cafeApi.getNearby(lat, lng, radius, '', activeMode);
        setCafes(data.results || []);
        sessionStorage.setItem(
          key,
          JSON.stringify({ data: data.results, timestamp: Date.now() })
        );
      } catch (err) {
        setError(err.message || 'Failed to load cafes');
      } finally {
        setLoading(false);
      }
    },
    [setCafes, setLoading, setError, activeMode]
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
