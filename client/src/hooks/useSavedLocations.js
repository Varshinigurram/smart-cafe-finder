import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

const API_BASE = '/api';

export function useSavedLocations() {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchLocations = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await axios.get(`${API_BASE}/saved-locations`, { withCredentials: true });
      setLocations(data.locations);
    } catch (err) {
      console.error('Fetch saved locations error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchLocations(); }, [fetchLocations]);

  const saveLocation = useCallback(async (payload) => {
    // payload: { label, lat, lng, address, notes }
    try {
      const { data } = await axios.post(`${API_BASE}/saved-locations`, payload, { withCredentials: true });
      setLocations(prev => [data.location, ...prev]);
      return data.location;
    } catch (err) {
      console.error('Save location error:', err);
      return null;
    }
  }, []);

  const updateLocation = useCallback(async (id, updates) => {
    try {
      const { data } = await axios.put(`${API_BASE}/saved-locations/${id}`, updates, { withCredentials: true });
      setLocations(prev => prev.map(l => l._id === id ? data.location : l));
    } catch (err) {
      console.error('Update location error:', err);
    }
  }, []);

  const deleteLocation = useCallback(async (id) => {
    // Optimistic
    setLocations(prev => prev.filter(l => l._id !== id));
    try {
      await axios.delete(`${API_BASE}/saved-locations/${id}`, { withCredentials: true });
    } catch (err) {
      fetchLocations(); // Rollback
    }
  }, [fetchLocations]);

  return { locations, loading, saveLocation, updateLocation, deleteLocation, refetch: fetchLocations };
}
