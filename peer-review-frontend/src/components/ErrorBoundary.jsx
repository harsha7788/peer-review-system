import React from 'react'
import { motion } from 'framer-motion'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null, errorInfo: null }
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    // Log the error details
    console.error('Error Boundary caught an error:', error, errorInfo)
    this.setState({
      error: error,
      errorInfo: errorInfo
    })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="page-wrapper" style={styles.wrapper}>
          <div className="content-layer" style={styles.center}>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-strong"
              style={styles.errorCard}
            >
              <div style={styles.errorIcon}>⚠️</div>
              <h1 style={styles.errorTitle}>Something went wrong</h1>
              <p style={styles.errorMessage}>
                The application encountered an unexpected error. Please try refreshing the page.
              </p>
              
              {process.env.NODE_ENV === 'development' && (
                <details style={styles.errorDetails}>
                  <summary style={styles.errorSummary}>Error Details (Development)</summary>
                  <pre style={styles.errorStack}>
                    {this.state.error && this.state.error.toString()}
                    <br />
                    {this.state.errorInfo.componentStack}
                  </pre>
                </details>
              )}
              
              <div style={styles.errorActions}>
                <button 
                  className="btn btn-primary"
                  onClick={() => window.location.reload()}
                  style={styles.refreshButton}
                >
                  Refresh Page
                </button>
                <button 
                  className="btn btn-ghost"
                  onClick={() => window.location.href = '/login'}
                  style={styles.homeButton}
                >
                  Go to Login
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

const styles = {
  wrapper: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
  },
  center: {
    width: '100%',
    display: 'flex',
    justifyContent: 'center',
    padding: '24px 16px',
  },
  errorCard: {
    width: '100%',
    maxWidth: 500,
    padding: '48px 40px',
    borderRadius: 'var(--radius-2xl)',
    textAlign: 'center',
    boxShadow: 'var(--shadow-xl)',
  },
  errorIcon: {
    fontSize: '4rem',
    marginBottom: '24px',
  },
  errorTitle: {
    fontSize: '1.5rem',
    fontWeight: 700,
    color: 'var(--text-primary)',
    marginBottom: '16px',
  },
  errorMessage: {
    fontSize: '1rem',
    color: 'var(--text-secondary)',
    marginBottom: '32px',
    lineHeight: 1.6,
  },
  errorDetails: {
    textAlign: 'left',
    marginBottom: '32px',
    background: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    borderRadius: 'var(--radius-md)',
    padding: '16px',
  },
  errorSummary: {
    cursor: 'pointer',
    fontWeight: 600,
    color: 'var(--danger-light)',
    marginBottom: '12px',
  },
  errorStack: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    whiteSpace: 'pre-wrap',
    overflow: 'auto',
    maxHeight: '200px',
  },
  errorActions: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
  refreshButton: {
    minWidth: '120px',
  },
  homeButton: {
    minWidth: '120px',
  },
}

export default ErrorBoundary