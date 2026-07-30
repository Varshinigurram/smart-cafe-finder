import React, { useEffect, useRef, useCallback } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { useGeolocation } from './hooks/useGeolocation';
import { useCafes } from './hooks/useCafes';
import MapView from './components/MapView';
import SearchBar from './components/SearchBar';
import FloatingDeck from './components/FloatingDeck';
import FavoritesPanel from './components/FavoritesPanel';
import SavedLocationsPanel from './components/SavedLocationsPanel';
import CafeDetailModal from './components/CafeDetailModal';
import ToastContainer from './components/ToastContainer';
import ErrorBoundary from './components/ErrorBoundary';
import BackgroundParticles from './components/BackgroundParticles';
import FilterPanel from './components/FilterPanel';
import { CoffeeLoader } from './components/LoadingSpinner';

function CoffeeLogoSvg() {
  return (
    <svg width="24" height="28" viewBox="0 0 28 32" fill="none" xmlns="http://www.w3.org/2000/svg" style={{ flexShrink: 0 }}>
      <g>
        <path d="M10 2 Q11 -1 12 2" stroke="#e8a838" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.7">
          <animate attributeName="d" values="M10 2 Q11 -1 12 2;M10 0 Q11 -3 12 0;M10 2 Q11 -1 12 2" dur="1.5s" repeatCount="indefinite" />
        </path>
        <path d="M16 1 Q17 -2 18 1" stroke="#e8a838" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.5">
          <animate attributeName="d" values="M16 1 Q17 -2 18 1;M16 -1 Q17 -4 18 -1;M16 1 Q17 -2 18 1" dur="1.8s" repeatCount="indefinite" />
        </path>
        <path d="M13 0 Q14 -3 15 0" stroke="#e8a838" strokeWidth="1.5" strokeLinecap="round" fill="none" opacity="0.6">
          <animate attributeName="d" values="M13 0 Q14 -3 15 0;M13 -2 Q14 -5 15 -2;M13 0 Q14 -3 15 0" dur="1.3s" repeatCount="indefinite" />
        </path>
      </g>
      <rect x="7" y="6" width="14" height="18" rx="3" fill="#e8a838" opacity="0.9" />
      <rect x="9" y="10" width="10" height="12" rx="2" fill="#3d2010" />
      <path d="M21 10 Q26 10 26 16 Q26 22 21 22" stroke="#e8a838" strokeWidth="1.5" fill="none" opacity="0.7" />
    </svg>
  );
}

function MainLayout() {
  const { location, loading: geoLoading, error: geoError } = useGeolocation();
  const { fetchNearby, fetchSearch } = useCafes();
  const {
    setLocation, setActivePanel, loadFavorites, searchLocation, setSearchQuery,
    activeMode, setActiveMode, showingFavorites, setShowingFavorites,
    favorites, setHighlightedMarkerId,
    mobileMenuOpen, setMobileMenuOpen, filteredCafes, loading, searchQuery, cafes,
  } = useApp();

  const deckRef = useRef(null);

  // Load favorites on mount
  useEffect(() => { loadFavorites(); }, [loadFavorites]);

  // Set global location once found
  useEffect(() => { if (location) setLocation(location); }, [location, setLocation]);

  // Initial fetch when location resolves
  useEffect(() => {
    const targetLoc = searchLocation || location;
    if (targetLoc) fetchNearby(targetLoc.lat, targetLoc.lng);
  }, [location, searchLocation, fetchNearby]);

  const handleSearch = useCallback((query) => {
    setSearchQuery(query);
    const targetLoc = searchLocation || location;
    if (targetLoc) fetchSearch(query, targetLoc.lat, targetLoc.lng);
  }, [setSearchQuery, searchLocation, location, fetchSearch]);

  const handleClearSearch = useCallback(() => {
    setSearchQuery('');
    const targetLoc = searchLocation || location;
    if (targetLoc) fetchNearby(targetLoc.lat, targetLoc.lng);
  }, [setSearchQuery, searchLocation, location, fetchNearby]);

  const handleModeClick = useCallback((mode) => {
    setActiveMode(activeMode === mode ? null : mode);
    const targetLoc = searchLocation || location;
    if (targetLoc) fetchNearby(targetLoc.lat, targetLoc.lng);
  }, [activeMode, setActiveMode, searchLocation, location, fetchNearby]);

  const handleCardHover = useCallback((placeId) => {
    setHighlightedMarkerId(placeId);
  }, [setHighlightedMarkerId]);

  const handleFavoritesClick = useCallback(() => {
    if (showingFavorites) {
      setShowingFavorites(false);
    } else {
      setShowingFavorites(true);
      loadFavorites();
    }
  }, [showingFavorites, setShowingFavorites, loadFavorites]);

  // Location clearing is handled inside SearchBar via context

  // ── Loading State ──
  if (geoLoading && !searchLocation) {
    return (
      <div style={{
        display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center',
        flexDirection: 'column', gap: 20, color: 'var(--amber)',
        background: 'radial-gradient(ellipse at center, rgba(232,168,56,0.06) 0%, transparent 70%)',
      }}>
        <div style={{ fontSize: '4rem', animation: 'float 3s ease-in-out infinite' }}>☕</div>
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.2rem', fontWeight: 600 }}>
            Finding your perfect cafe spot
          </p>
          <p style={{ fontSize: '0.85rem', color: 'var(--brown-light)', marginTop: 8 }}>
            Detecting your location…
          </p>
        </div>
        <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
          {[0, 0.2, 0.4].map((d, i) => (
            <div key={i} style={{
              width: 8, height: 8, borderRadius: '50%', background: 'var(--brown-light)',
              animation: `pulse 1.2s ease-in-out ${d}s infinite`,
            }} />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="app-layout">
      <BackgroundParticles />

      {/* ── FULL-SCREEN MAP ── */}
      <main className="map-area">
        <MapView />
      </main>

      {/* ── FLOATING HEADER ── */}
      <header className="topbar">
        <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 6 }}>
          <CoffeeLogoSvg />
          <h1 className="font-serif" style={{
            fontSize: 'clamp(0.85rem, 1.8vw, 1.1rem)', whiteSpace: 'nowrap',
            color: 'var(--amber)', fontWeight: 700,
          }}>
            Smart Cafe Finder
          </h1>
        </div>

        <SearchBar onSearch={handleSearch} onClear={handleClearSearch} />

        <div style={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 4 }}>
          {/* Mode Buttons */}
          <div className="desktop-only" style={{ display: 'flex', gap: 3 }}>
            {[
              { id: 'Study', icon: '📚', label: 'Study' },
              { id: 'Work', icon: '💻', label: 'Work' },
              { id: 'Chill', icon: '🍷', label: 'Chill' },
            ].map(mode => (
              <button
                key={mode.id}
                className={`mode-btn ${activeMode === mode.id ? 'active' : ''}`}
                onClick={() => handleModeClick(mode.id)}
                style={{ padding: '4px 10px', fontSize: '0.72rem' }}
              >
                <span>{mode.icon}</span>
                <span className="desktop-only" style={{ marginLeft: 2 }}>{mode.label}</span>
              </button>
            ))}
          </div>

          {/* Favorites */}
          <button
            className={`btn-icon fav-btn ${showingFavorites ? 'text-amber' : ''}`}
            onClick={handleFavoritesClick}
            title="Favorites"
            style={{
              background: showingFavorites ? 'var(--amber-glow)' : 'transparent',
              color: showingFavorites ? 'var(--amber)' : 'var(--cream)',
              width: 32, height: 32, fontSize: '0.95rem',
            }}
          >
            ♥
            {favorites.length > 0 && (
              <span className="fav-badge">{favorites.length > 9 ? '9+' : favorites.length}</span>
            )}
          </button>

          {/* Saved Locations */}
          <button
            className="btn-icon desktop-only"
            onClick={() => setActivePanel('saved-locations')}
            title="Saved Locations"
            style={{ color: 'var(--cream)', width: 32, height: 32 }}
          >
            📍
          </button>

          {/* Hamburger */}
          <button
            className="hamburger"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Menu"
          >
            <span /><span /><span />
          </button>
        </div>
      </header>

      {/* ── FLOATING FILTERS ── */}
      {!showingFavorites && (
        <div className="floating-filters animate-fade-in">
          <FilterPanel />
        </div>
      )}

      {/* ── FLOATING CARD DECK (bottom) ── */}
      {!showingFavorites && !loading && (searchQuery ? cafes.length > 0 : true) && (
        <div className="floating-deck animate-slide-up" style={{
          animationDelay: '0.15s', opacity: 0,
          animation: 'slideUp 0.4s cubic-bezier(0.16, 1, 0.3, 1) 0.15s forwards',
        }}>
          <FloatingDeck onCardHover={handleCardHover} deckRef={deckRef} />
        </div>
      )}

      {/* ── Loading indicator when no cafes but loading ── */}
      {loading && filteredCafes.length === 0 && (
        <div style={{
          position: 'absolute', bottom: '50%', left: '50%', transform: 'translate(-50%, 50%)',
          zIndex: 25,
        }}>
          <CoffeeLoader text="Brewing results..." />
        </div>
      )}

      {/* ── Drawers & Modals ── */}
      <FavoritesPanel />
      <SavedLocationsPanel />
      <CafeDetailModal />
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
