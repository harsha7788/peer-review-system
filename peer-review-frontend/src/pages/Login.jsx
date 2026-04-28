import { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { authService } from '../services/api'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await authService.login(form)
      const userData = response.data
      
      // Login through auth context
      login(userData)
      
      // Navigate based on role — ADMIN goes to /admin, STUDENT goes to /dashboard
      const role = userData.role
      navigate(role === 'ADMIN' ? '/admin' : '/dashboard')
    } catch (err) {
      console.error('Login error:', err)
      setError(err.response?.data?.message || 'Invalid email or password')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-wrapper" style={styles.wrapper}>
      <div className="content-layer" style={styles.center}>
        <motion.div
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          className="glass-strong"
          style={styles.card}
        >
          {/* Header */}
          <motion.div 
            style={styles.cardHeader}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <motion.div 
              style={styles.logoIcon}
              whileHover={{ scale: 1.05, rotate: 5 }}
              transition={{ type: 'spring', stiffness: 400, damping: 15 }}
            >
              P
            </motion.div>
            <h1 style={styles.title}>
              <span className="text-gradient">Welcome back</span>
            </h1>
            <p style={styles.subtitle}>Sign in to your PeerReview account</p>
          </motion.div>

          {/* Demo hint */}
          <motion.div 
            style={styles.demoHint}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.4 }}
          >
            <span style={styles.demoLabel}>Demo credentials</span>
            <code style={styles.demoCode}>student@demo.com / demo123</code>
            <code style={styles.demoCode}>instructor@demo.com / demo123</code>
          </motion.div>

          <motion.form 
            onSubmit={handleSubmit} 
            style={styles.form}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
          >
            <div style={styles.field}>
              <label style={styles.label}>Email</label>
              <input
                className="input"
                type="email"
                name="email"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>

            <div style={styles.field}>
              <label style={styles.label}>Password</label>
              <input
                className="input"
                type="password"
                name="password"
                placeholder="••••••••"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                style={styles.error}
                className="toast toast-error"
              >
                <span style={{ fontSize: '1.1rem' }}>⚠️</span>
                {error}
              </motion.div>
            )}

            <motion.button
              whileHover={{ scale: 1.02, y: -1 }}
              whileTap={{ scale: 0.98 }}
              className="btn btn-primary"
              type="submit"
              disabled={loading}
              style={styles.submitBtn}
            >
              {loading ? (
                <div style={styles.loadingContainer}>
                  <div className="loading-spinner" />
                  <span>Signing in...</span>
                </div>
              ) : (
                <>
                  <span>Sign In</span>
                  <motion.span
                    animate={{ x: [0, 4, 0] }}
                    transition={{ repeat: Infinity, duration: 1.5 }}
                  >
                    →
                  </motion.span>
                </>
              )}
            </motion.button>
          </motion.form>

          <motion.p 
            style={styles.footer}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6, duration: 0.4 }}
          >
            Don't have an account?{' '}
            <Link to="/register" style={styles.link}>Create one</Link>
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
    padding: '24px 16px',
  },
  card: {
    width: '100%',
    maxWidth: 440,
    padding: '48px 40px',
    borderRadius: 'var(--radius-2xl)',
    boxShadow: 'var(--shadow-xl), 0 0 0 1px rgba(255,255,255,0.05)',
  },
  cardHeader: {
    textAlign: 'center',
    marginBottom: 32,
  },
  logoIcon: {
    width: 56,
    height: 56,
    borderRadius: 18,
    background: 'var(--gradient-accent)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 800,
    fontSize: '1.5rem',
    color: '#fff',
    margin: '0 auto 20px',
    boxShadow: 'var(--shadow-glow)',
    cursor: 'pointer',
  },
  title: {
    fontSize: '1.75rem',
    fontWeight: 800,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: '0.95rem',
    color: 'var(--text-secondary)',
  },
  demoHint: {
    background: 'rgba(102,126,234,0.08)',
    border: '1px solid rgba(102,126,234,0.2)',
    borderRadius: 'var(--radius-md)',
    padding: '16px 18px',
    marginBottom: 24,
    display: 'flex',
    flexDirection: 'column',
    gap: 6,
    backdropFilter: 'var(--blur-sm)',
  },
  demoLabel: {
    fontSize: '0.75rem',
    fontWeight: 700,
    color: 'var(--accent-light)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
    marginBottom: 4,
  },
  demoCode: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    fontFamily: 'monospace',
    background: 'rgba(255,255,255,0.05)',
    padding: '4px 8px',
    borderRadius: 'var(--radius-xs)',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: 20,
  },
  field: {
    display: 'flex',
    flexDirection: 'column',
    gap: 8,
  },
  label: {
    fontSize: '0.85rem',
    fontWeight: 600,
    color: 'var(--text-secondary)',
  },
  error: {
    fontSize: '0.85rem',
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  submitBtn: {
    width: '100%',
    padding: '14px',
    fontSize: '0.95rem',
    marginTop: 8,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  loadingContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
  },
  footer: {
    textAlign: 'center',
    marginTop: 24,
    fontSize: '0.9rem',
    color: 'var(--text-secondary)',
  },
  link: {
    color: 'var(--accent-light)',
    fontWeight: 600,
    textDecoration: 'none',
    transition: 'var(--transition-fast)',
  },
}
