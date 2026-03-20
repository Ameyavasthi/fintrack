/**
 * @fileoverview ErrorBoundary — catches runtime React errors.
 *
 * Strategy:
 * - Wraps the full app tree to prevent white-screen crashes
 * - Also used around individual chart components
 * - Shows a friendly fallback UI with a "Reload app" button
 *
 * Must be a class component (React lifecycle requirement for error boundaries).
 */

import { Component } from 'react'

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, errorMessage: '' }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, errorMessage: error?.message || 'Unknown error' }
  }

  componentDidCatch(error, info) {
    // Log to console for debugging — no external service in Phase 1
    console.error('[ErrorBoundary] Caught error:', error, info.componentStack)
  }

  render() {
    if (!this.state.hasError) return this.props.children

    // Inline styles fallback — Tailwind may not load if the crash is early
    return (
      <div style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: '#0f172a',
        fontFamily: 'Inter, sans-serif',
        padding: '2rem',
      }}>
        <div style={{
          maxWidth: '480px',
          textAlign: 'center',
          background: '#1e293b',
          borderRadius: '12px',
          padding: '2.5rem',
          border: '1px solid #334155',
        }}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
          <h1 style={{ color: '#f1f5f9', fontSize: '1.5rem', marginBottom: '0.5rem' }}>
            Something went wrong
          </h1>
          <p style={{ color: '#94a3b8', marginBottom: '1.5rem', fontSize: '0.875rem' }}>
            {this.props.fallbackMessage || 'An unexpected error occurred. Your data is safe in LocalStorage.'}
          </p>
          {process.env.NODE_ENV === 'development' && (
            <pre style={{
              color: '#f43f5e',
              fontSize: '0.75rem',
              textAlign: 'left',
              background: '#0f172a',
              padding: '1rem',
              borderRadius: '8px',
              marginBottom: '1.5rem',
              overflow: 'auto',
              maxHeight: '200px',
            }}>
              {this.state.errorMessage}
            </pre>
          )}
          <button
            onClick={() => window.location.reload()}
            style={{
              background: '#6366f1',
              color: '#fff',
              border: 'none',
              borderRadius: '8px',
              padding: '0.75rem 1.5rem',
              fontSize: '0.875rem',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Reload App
          </button>
        </div>
      </div>
    )
  }
}

export default ErrorBoundary
