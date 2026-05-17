import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          height: '100%', gap: 16, padding: 32, textAlign: 'center'
        }}>
          <div style={{ fontSize: '3rem' }}>☕</div>
          <h2 className="font-serif" style={{ color: 'var(--amber)' }}>Something went wrong</h2>
          <p style={{ color: 'var(--brown-light)', maxWidth: 300 }}>
            The cafe finder hit a snag. Try refreshing the page.
          </p>
          <button className="btn btn-primary" onClick={() => window.location.reload()}>
            Refresh
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
