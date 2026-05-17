import React, { useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { useGeolocation } from './hooks/useGeolocation';
import { useCafes } from './hooks/useCafes';
import MapView from './components/MapView';
import SearchBar from './components/SearchBar';
import FilterPanel from './components/FilterPanel';
import RecommendationPanel from './components/RecommendationPanel';
import CafeList from './components/CafeList';
import FavoritesPanel from './components/FavoritesPanel';
import SavedLocationsPanel from './components/SavedLocationsPanel';
import CafeDetailModal from './components/CafeDetailModal';
import ToastContainer from './components/ToastContainer';
import ErrorBoundary from './components/ErrorBoundary';

function MainLayout() {
  const { location, loading: geoLoading, error: geoError } = useGeolocation();
  const { fetchNearby, fetchSearch } = useCafes();
  const { setLocation, setActivePanel, loadFavorites } = useApp();

  // Load favorites on mount
  useEffect(() => {
    loadFavorites();
  }, [loadFavorites]);

  // Set global location once found
  useEffect(() => {
    if (location) setLocation(location);
  }, [location, setLocation]);

  // Initial fetch when location resolves (lazy map init per PRD)
  useEffect(() => {
    if (location) fetchNearby(location.lat, location.lng);
  }, [location, fetchNearby]);

  const handleSearch = (query) => {
    if (location) fetchSearch(query, location.lat, location.lng);
  };

  const handleClearSearch = () => {
    if (location) fetchNearby(location.lat, location.lng);
  };

  if (geoLoading) {
    return (
      <div
        style={{
          display: 'flex',
          height: '100%',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column',
          gap: 16,
          color: 'var(--amber)',
        }}
      >
        <div style={{ fontSize: '3rem', animation: 'spin 1.5s linear infinite' }}>☕</div>
        <p style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.1rem' }}>
          Detecting your location…
        </p>
      </div>
    );
  }

  return (
    <div className="app-layout animate-fade-in">
      {/* ── Top bar ── */}
      <header className="topbar">
        <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '1.5rem' }}>☕</span>
          <h1
            className="text-amber"
            style={{
              fontSize: 'clamp(1rem, 2.5vw, 1.25rem)',
              whiteSpace: 'nowrap',
              fontFamily: 'Playfair Display, serif',
            }}
          >
            Smart Cafe Finder
          </h1>
        </div>

        <SearchBar onSearch={handleSearch} onClear={handleClearSearch} />

        <div style={{ flexShrink: 0, display: 'flex', gap: 10 }}>
          <button
            className="btn btn-ghost"
            onClick={() => setActivePanel('saved-locations')}
            title="Saved Locations"
          >
            📍 <span style={{ display: 'none' }}>Saved</span>
          </button>
          <button
            className="btn btn-primary"
            onClick={() => setActivePanel('favorites')}
            title="Favorites"
          >
            ♥ Favorites
          </button>
        </div>
      </header>

      {/* ── Sidebar ── */}
      <aside className="sidebar">
        <div style={{ padding: '14px 14px 0', overflowY: 'auto', flexShrink: 0 }}>
          <RecommendationPanel />
          <div style={{ paddingBottom: 14 }}>
            <FilterPanel />
          </div>
          <div className="divider" />
        </div>

        <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 24 }}>
          {geoError && (
            <div
              style={{
                padding: '10px 16px',
                color: 'var(--amber)',
                fontSize: '0.82rem',
                borderBottom: '1px solid var(--glass-border)',
              }}
            >
              📍 Using default location — enable location for accurate results.
            </div>
          )}
          <CafeList />
        </div>
      </aside>

      {/* ── Map ── */}
      <main className="map-area">
        <MapView />
      </main>

      {/* ── Panels & Modals ── */}
      <FavoritesPanel />
      <SavedLocationsPanel />
      <CafeDetailModal />

      {/* ── Toast Notifications ── */}
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <ErrorBoundary>
        <MainLayout />
      </ErrorBoundary>
    </AppProvider>
  );
}
