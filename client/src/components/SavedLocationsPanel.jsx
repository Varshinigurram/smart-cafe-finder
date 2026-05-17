import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { useSavedLocations } from '../hooks/useSavedLocations';

export default function SavedLocationsPanel() {
  const { activePanel, setActivePanel, setMapCenter } = useApp();
  const { locations, loading, deleteLocation, updateLocation, refetch } = useSavedLocations();
  
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({ label: '', notes: '' });

  const isOpen = activePanel === 'saved-locations';

  React.useEffect(() => {
    if (isOpen) refetch();
  }, [isOpen, refetch]);

  const handleGoThere = (lat, lng) => {
    setMapCenter({ lat, lng });
    setActivePanel(null); // Close panel to see map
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
        <h2 className="flex items-center gap-8">
          <span className="text-amber">📍</span> Saved Locations
        </h2>
        <button 
          className="btn-icon" 
          onClick={() => setActivePanel(null)}
        >✕</button>
      </div>

      <div className="drawer-body">
        {loading && locations.length === 0 ? (
          <div style={{ textAlign: 'center', padding: 20 }}>Loading...</div>
        ) : locations.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--brown-light)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 16 }}>🗺️</div>
            <p>No saved locations yet!</p>
            <p style={{ fontSize: '0.85rem', marginTop: 8 }}>Use the "Pin this location" button on the map to save any spot.</p>
          </div>
        ) : (
          <div>
            <p className="text-sm text-muted" style={{ marginBottom: 16 }}>
              {locations.length} pinned {locations.length === 1 ? 'location' : 'locations'}.
            </p>
            {locations.map(loc => (
              <div key={loc._id} className="card p-16" style={{ marginBottom: 12 }}>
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
                      <div>
                        <h3 className="text-amber truncate" style={{ maxWidth: 220 }}>{loc.label}</h3>
                        <div className="text-xs text-muted truncate mt-4">{loc.address || `${loc.lat.toFixed(4)}, ${loc.lng.toFixed(4)}`}</div>
                      </div>
                      <div className="flex gap-8">
                        <button className="btn-icon text-muted" onClick={() => startEdit(loc)} style={{ width: 28, height: 28 }}>✎</button>
                        <button className="btn-icon text-red" onClick={() => deleteLocation(loc._id)} style={{ width: 28, height: 28 }}>🗑</button>
                      </div>
                    </div>
                    {loc.notes && (
                      <div className="text-sm mt-8 p-8" style={{ background: 'rgba(255,255,255,0.05)', borderRadius: 6 }}>
                        {loc.notes}
                      </div>
                    )}
                    <button 
                      className="btn btn-ghost w-full mt-12" 
                      onClick={() => handleGoThere(loc.lat, loc.lng)}
                    >
                      Show on Map ➔
                    </button>
                  </>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
