import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import axios from 'axios';

const AppContext = createContext(null);

const API_BASE = '/api';

export function AppProvider({ children }) {
  // Location & map
  const [location, setLocation] = useState(null);
  const [searchLocation, setSearchLocation] = useState(null);
  const [mapCenter, setMapCenter] = useState(null);

  // Cafes
  const [cafes, setCafesRaw] = useState([]);
  const [filteredCafes, setFilteredCafes] = useState([]);
  const [selectedCafe, setSelectedCafe] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [nextPageToken, setNextPageToken] = useState(null);

  // View Mode
  const [viewMode, setViewMode] = useState('compact'); // 'compact' | 'card'

  // Mode
  const [activeMode, setActiveMode] = useState(null); // null | 'Study' | 'Work' | 'Chill'

  // Panels
  const [activePanel, setActivePanel] = useState(null); // 'favorites' | 'saved-locations' | null

  // Favorites inline view (Issue 3)
  const [showingFavorites, setShowingFavorites] = useState(false);

  // Map marker sync (Issue 2)
  const [highlightedMarkerId, setHighlightedMarkerId] = useState(null);

  // Mobile menu
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Favorites
  const [favorites, setFavorites] = useState([]);
  const [favoritePlaceIds, setFavoritePlaceIds] = useState(new Set());

  // Toasts
  const [toasts, setToasts] = useState([]);
  const toastIdRef = useRef(0);

  // Filters
  const [filters, setFilters] = useState({
    minRating: 0,
    maxDistance: 5, // km
    openNow: false,
    priceLevel: [1, 2, 3, 4],
  });

  // ── Filtering ─────────────────────────────────────────────────────────────
  const applyFilters = useCallback((cafeList, activeFilters) => {
    return cafeList.filter((cafe) => {
      if (activeFilters.openNow && !cafe.openNow) return false;
      if (cafe.rating && cafe.rating < activeFilters.minRating) return false;
      if (
        cafe.distance !== null &&
        cafe.distance !== undefined &&
        cafe.distance > activeFilters.maxDistance
      )
        return false;
      if (cafe.priceLevel && !activeFilters.priceLevel.includes(cafe.priceLevel)) return false;
      return true;
    });
  }, []);

  const updateFilters = useCallback(
    (newFilters) => {
      const updated = { ...filters, ...newFilters };
      setFilters(updated);
      setFilteredCafes(applyFilters(cafes, updated));
    },
    [filters, cafes, applyFilters]
  );

  const setCafes = useCallback(
    (data) => {
      setCafesRaw(data);
      setFilteredCafes(applyFilters(data, filters));
    },
    [filters, applyFilters]
  );

  // ── Toasts ────────────────────────────────────────────────────────────────
  const showToast = useCallback((message, type = 'info') => {
    const id = ++toastIdRef.current;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // ── Favorites ─────────────────────────────────────────────────────────────
  const loadFavorites = useCallback(async () => {
    try {
      const { data } = await axios.get(`${API_BASE}/favorites`, { withCredentials: true });
      const favs = data.favorites || [];
      setFavorites(favs);
      setFavoritePlaceIds(new Set(favs.map((f) => f.placeId)));
    } catch (err) {
      console.error('Failed to load favorites:', err);
    }
  }, []);

  const toggleFavorite = useCallback(
    async (cafe) => {
      const isFav = favoritePlaceIds.has(cafe.placeId);

      // Optimistic update
      if (isFav) {
        setFavoritePlaceIds((prev) => {
          const s = new Set(prev);
          s.delete(cafe.placeId);
          return s;
        });
        setFavorites((prev) => prev.filter((f) => f.placeId !== cafe.placeId));

        try {
          await axios.delete(`${API_BASE}/favorites/${cafe.placeId}`, {
            withCredentials: true,
          });
          showToast(`Removed "${cafe.name}" from favorites`, 'info');
        } catch (err) {
          // Rollback
          setFavoritePlaceIds((prev) => new Set([...prev, cafe.placeId]));
          setFavorites((prev) => [cafe, ...prev]);
          showToast('Failed to remove favorite', 'error');
        }
      } else {
        const newFav = { ...cafe, savedAt: new Date().toISOString() };
        setFavoritePlaceIds((prev) => new Set([...prev, cafe.placeId]));
        setFavorites((prev) => [newFav, ...prev]);

        try {
          await axios.post(
            `${API_BASE}/favorites`,
            {
              placeId: cafe.placeId,
              name: cafe.name,
              vicinity: cafe.vicinity,
              rating: cafe.rating,
              photo: cafe.photo,
              lat: cafe.lat,
              lng: cafe.lng,
              priceLevel: cafe.priceLevel,
            },
            { withCredentials: true }
          );
          showToast(`Saved "${cafe.name}" to favorites ♥`, 'success');
        } catch (err) {
          // Rollback
          setFavoritePlaceIds((prev) => {
            const s = new Set(prev);
            s.delete(cafe.placeId);
            return s;
          });
          setFavorites((prev) => prev.filter((f) => f.placeId !== cafe.placeId));
          showToast('Failed to save favorite', 'error');
        }
      }
    },
    [favoritePlaceIds, showToast]
  );

  return (
    <AppContext.Provider
      value={{
        // Location
        location,
        setLocation,
        searchLocation,
        setSearchLocation,
        mapCenter,
        setMapCenter,

        // Cafes
        cafes,
        setCafes,
        filteredCafes,
        setFilteredCafes,
        selectedCafe,
        setSelectedCafe,
        loading,
        setLoading,
        error,
        setError,
        searchQuery,
        setSearchQuery,
        nextPageToken,
        setNextPageToken,

        // View
        viewMode,
        setViewMode,

        // Mode
        activeMode,
        setActiveMode,

        // Panels
        activePanel,
        setActivePanel,

        // Favorites inline view
        showingFavorites,
        setShowingFavorites,

        // Map sync
        highlightedMarkerId,
        setHighlightedMarkerId,

        // Mobile
        mobileMenuOpen,
        setMobileMenuOpen,

        // Favorites
        favorites,
        favoritePlaceIds,
        loadFavorites,
        toggleFavorite,

        // Toasts
        toasts,
        showToast,
        dismissToast,

        // Filters
        filters,
        updateFilters,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
}
