import { motion } from 'framer-motion'

export default function LoadingScreen({ message = 'Loading...' }) {
  return (
    <div className="page-wrapper" style={styles.wrapper}>
      <div className="content-layer" style={styles.center}>
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          style={styles.container}
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
            style={styles.spinner}
          />
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            style={styles.message}
          >
            {message}
          </motion.p>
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
    alignItems: 'center',
  },
  container: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '24px',
  },
  spinner: {
    width: 48,
    height: 48,
    border: '3px solid rgba(102, 126, 234, 0.2)',
    borderTop: '3px solid var(--accent)',
    borderRadius: '50%',
  },
  message: {
    fontSize: '1rem',
    color: 'var(--text-secondary)',
    fontWeight: 500,
  },
}