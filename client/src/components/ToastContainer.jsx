import React, { useEffect } from 'react';
import { useApp } from '../context/AppContext';

const TOAST_ICONS = {
  success: '✓',
  error: '✕',
  info: 'ℹ',
};

const TOAST_COLORS = {
  success: { bg: 'rgba(26, 10, 0, 0.95)', border: 'var(--amber)', accent: 'var(--amber)' },
  error: { bg: 'rgba(50, 10, 10, 0.95)', border: '#e05c5c', accent: '#e05c5c' },
  info: { bg: 'rgba(26, 10, 0, 0.95)', border: 'var(--brown-light)', accent: 'var(--cream)' },
};

function Toast({ toast, onDismiss }) {
  const colors = TOAST_COLORS[toast.type] || TOAST_COLORS.info;

  useEffect(() => {
    const timer = setTimeout(() => onDismiss(toast.id), 3000);
    return () => clearTimeout(timer);
  }, [toast.id, onDismiss]);

  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '12px 16px',
        background: colors.bg,
        border: `1px solid ${colors.border}`,
        borderRadius: 'var(--radius-md)',
        boxShadow: 'var(--shadow-lg)',
        backdropFilter: 'var(--glass-blur)',
        maxWidth: 320,
        animation: 'popIn 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
        cursor: 'pointer',
      }}
      onClick={() => onDismiss(toast.id)}
    >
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
    </div>
  );
}

export default function ToastContainer() {
  const { toasts, dismissToast } = useApp();

  if (!toasts || toasts.length === 0) return null;

  return (
    <div
      style={{
        position: 'fixed',
        bottom: 24,
        right: 24,
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
        pointerEvents: 'none',
      }}
    >
      {toasts.map((toast) => (
        <div key={toast.id} style={{ pointerEvents: 'auto' }}>
          <Toast toast={toast} onDismiss={dismissToast} />
        </div>
      ))}
    </div>
  );
}
