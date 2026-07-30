import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { useSavedLocations } from '../hooks/useSavedLocations';

export default function SavedLocationsPanel() {
  const { activePanel, setActivePanel, setMapCenter } = useApp();
  const { locations, loading, deleteLocation, updateLocation, refetch } = useSavedLocations();
  
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ label: '', notes: '' });

  const isOpen = activePanel === 'saved-locations';

  useEffect(() => {
    if (isOpen) refetch();
  }, [isOpen, refetch]);

  const handleBack = useCallback(() => {
    setActivePanel(null);
  }, [setActivePanel]);

  const handleGoThere = (lat, lng) => {
    setMapCenter({ lat, lng });
    setActivePanel(null);
  };

  const startEdit = (loc) => {
    setEditingId(loc._id);
    setEditForm({ label: loc.label, notes: loc.notes });
  };

  const saveEdit = async () => {
    await updateLocation(editingId, editForm);
    setEditingId(null);
  };

  return (
    <div className={`drawer ${isOpen ? 'open' : ''}`}>
      <div className="drawer-header">
        <div className="flex items-center gap-12">
          <button 
            className="btn-icon" 
            onClick={handleBack}
            style={{ width: 32, height: 32, fontSize: '0.9rem', color: 'var(--brown-light)' }}
            title="Go back"
          >
            ←
          </button>
          <h2 className="flex items-center gap-8">
            <span className="text-amber">📍</span> Saved Locations
          </h2>
        </div>
        <button 
          className="btn-icon" 
          onClick={handleBack}
        >✕</button>
      </div>

      <div className="drawer-body">
        {loading && locations.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 20px' }}>
            <div className="loading-spinner">
              <span className="spinner-icon">📍</span>
              Loading locations...
            </div>
          </div>
        ) : locations.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 16px', color: 'var(--brown-light)' }}>
            <div style={{ fontSize: '3rem', marginBottom: 16 }} className="animate-float">🗺️</div>
            <h3 style={{ color: 'var(--cream)', marginBottom: 8 }}>No saved locations yet!</h3>
            <p style={{ fontSize: '0.88rem', lineHeight: 1.6 }}>
              Use the "Pin Map Center" button on the map to save any spot.
            </p>
            <button 
              className="btn btn-ghost mt-16"
              onClick={handleBack}
              style={{ fontSize: '0.82rem' }}
            >
              ← Back to Map
            </button>
          </div>
        ) : (
          <div>
            <div className="flex items-center justify-between" style={{ marginBottom: 16 }}>
              <p className="text-sm" style={{ color: 'var(--brown-light)' }}>
                <span style={{ color: 'var(--cream)', fontWeight: 600 }}>{locations.length}</span> pinned{' '}
                {locations.length === 1 ? 'location' : 'locations'}
              </p>
              <span className="badge badge-amber" style={{ fontSize: '0.65rem' }}>
                📍 Saved
              </span>
            </div>
            <div className="stagger-children">
              {locations.map(loc => (
                <div key={loc._id} className="card-dark" style={{ 
                  padding: 14, marginBottom: 12, borderRadius: 'var(--radius-md)', 
                  border: '1px solid var(--glass-border)' 
                }}>
                  {editingId === loc._id ? (
                    <div className="flex-col gap-8">
                      <input 
                        className="input" 
                        value={editForm.label} 
                        onChange={e => setEditForm({ ...editForm, label: e.target.value })}
                        placeholder="Location Name"
                      />
                      <textarea 
                        className="input" 
                        value={editForm.notes} 
                        onChange={e => setEditForm({ ...editForm, notes: e.target.value })}
                        placeholder="Notes (optional)"
                        rows="2"
                      />
                      <div className="flex gap-8 mt-8">
                        <button className="btn btn-primary flex-1" onClick={saveEdit}>Save</button>
                        <button className="btn btn-ghost flex-1" onClick={() => setEditingId(null)}>Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between items-start mb-8">
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <h3 className="truncate" style={{ color: 'var(--amber)', fontSize: '0.9rem', fontWeight: 600 }}>{loc.label}</h3>
                          <div className="text-xs text-muted truncate mt-4">
                            {loc.address || `${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)}`}
                          </div>
                        </div>
                        <div className="flex gap-8 flex-shrink-0">
                          <button className="btn-icon text-muted" onClick={() => startEdit(loc)} style={{ width: 28, height: 28, fontSize: '0.85rem' }} title="Edit">✎</button>
                          <button className="btn-icon text-red" onClick={() => deleteLocation(loc._id)} style={{ width: 28, height: 28, fontSize: '0.85rem' }} title="Delete">🗑</button>
                        </div>
                      </div>
                      {loc.notes && (
                        <div className="text-sm mt-8 p-8" style={{ background: 'rgba(255,255,255,0.04)', borderRadius: 6, fontSize: '0.8rem', color: 'var(--cream-dark)' }}>
                          {loc.notes}
                        </div>
                      )}
                      <button 
                        className="btn btn-outline w-full mt-12" 
                        onClick={() => handleGoThere(loc.lat, loc.lng)}
                        style={{ fontSize: '0.8rem', padding: '8px 14px' }}
                      >
                        🗺 Show on Map
                      </button>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
