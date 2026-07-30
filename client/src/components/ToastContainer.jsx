import React, { useEffect } from 'react';
import { useApp } from '../context/AppContext';

const TOAST_ICONS = {
  success: '✓',
  error: '✕',
  info: 'ℹ',
};

const TOAST_COLORS = {
  success: { border: 'var(--green)', accent: 'var(--green)' },
  error: { border: 'var(--red)', accent: 'var(--red)' },
  info: { border: 'var(--amber)', accent: 'var(--amber)' },
};

function Toast({ toast, onDismiss }) {
  const colors = TOAST_COLORS[toast.type] || TOAST_COLORS.info;

  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 3000);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  return (
    <div className={`toast ${toast.type}`} style={{ position: 'relative', overflow: 'hidden' }} onClick={() => onDismiss(toast.id)}>
      <span
        style={{
          width: 24,
          height: 24,
          borderRadius: '50%',
          background: `${colors.accent}22`,
          border: `1px solid ${colors.accent}`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '0.75rem',
          color: colors.accent,
          fontWeight: 700,
          flexShrink: 0,
        }}
      >
        {TOAST_ICONS[toast.type]}
      </span>
      <span style={{ fontSize: '0.85rem', color: 'var(--cream)', flex: 1, lineHeight: 1.4 }}>
        {toast.message}
      </span>
      {/* Animated progress bar */}
      <div 
        className="toast-progress" 
        style={{ 
          background: `linear-gradient(90deg, ${colors.accent}, ${colors.accent}88)`,
        }} 
      />
    </div>
  );
}

export default function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onDismiss={dismissToast} />
      ))}
    </div>
  );
}
