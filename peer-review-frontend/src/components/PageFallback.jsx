import { motion } from 'framer-motion'

export default function PageFallback({ error, retry }) {
  return (
    <div className="page-wrapper" style={styles.wrapper}>
      <div className="content-layer" style={styles.center}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-strong"
          style={styles.card}
        >
          <div style={styles.icon}>📄</div>
          <h2 style={styles.title}>Page Load Error</h2>
          <p style={styles.message}>
            This page failed to load properly. This might be due to a network issue or server problem.
          </p>
          
          {error && (
            <div style={styles.errorBox}>
              <strong>Error:</strong> {error.message || 'Unknown error'}
            </div>
          )}
          
          <div style={styles.actions}>
            {retry && (
              <button className="btn btn-primary" onClick={retry}>
                Try Again
              </button>
            )}
            <button 
              className="btn btn-ghost" 
              onClick={() => window.location.href = '/'}
            >
              Go Home
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  )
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
  card: {
    width: '100%',
    maxWidth: 400,
    padding: '40px 32px',
    borderRadius: 'var(--radius-2xl)',
    textAlign: 'center',
    boxShadow: 'var(--shadow-xl)',
  },
  icon: {
    fontSize: '3rem',
    marginBottom: '20px',
  },
  title: {
    fontSize: '1.25rem',
    fontWeight: 700,
    color: 'var(--text-primary)',
    marginBottom: '12px',
  },
  message: {
    fontSize: '0.95rem',
    color: 'var(--text-secondary)',
    marginBottom: '24px',
    lineHeight: 1.5,
  },
  errorBox: {
    background: 'rgba(239, 68, 68, 0.1)',
    border: '1px solid rgba(239, 68, 68, 0.2)',
    borderRadius: 'var(--radius-md)',
    padding: '12px 16px',
    marginBottom: '24px',
    fontSize: '0.85rem',
    color: 'var(--danger-light)',
    textAlign: 'left',
  },
  actions: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
}