import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../App'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <motion.nav
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      style={styles.nav}
      className="glass-subtle"
    >
      <div style={styles.inner}>
        {/* Logo */}
        <motion.div 
          style={styles.logo} 
          onClick={() => navigate('/')}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <motion.div 
            style={styles.logoIcon}
            whileHover={{ rotate: 5 }}
            transition={{ type: 'spring', stiffness: 400, damping: 15 }}
          >
            P
          </motion.div>
          <span style={styles.logoText} className="text-gradient">PeerReview</span>
        </motion.div>

        {/* Right side */}
        {user && (
          <div style={styles.right}>
            <motion.div 
              style={styles.userChip}
              whileHover={{ scale: 1.02, y: -1 }}
              className="glass-subtle"
            >
              <div style={styles.avatar}>{user.name?.[0]?.toUpperCase() ?? 'U'}</div>
              <div style={styles.userInfo}>
                <span style={styles.userName}>{user.name}</span>
                <span style={styles.userRole}>{user.role}</span>
              </div>
            </motion.div>
            <motion.button
              whileHover={{ scale: 1.05, y: -1 }}
              whileTap={{ scale: 0.95 }}
              className="btn btn-ghost"
              style={styles.logoutBtn}
              onClick={handleLogout}
            >
              <span>🚪</span>
              Logout
            </motion.button>
          </div>
        )}
      </div>
    </motion.nav>
  )
}

const styles = {
  nav: {
    position: 'sticky',
    top: 0,
    zIndex: 100,
    borderBottom: '1px solid rgba(255,255,255,0.08)',
  },
  inner: {
    maxWidth: 1280,
    margin: '0 auto',
    padding: '0 24px',
    height: 68,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    cursor: 'pointer',
  },
  logoIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    background: 'var(--gradient-accent)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 800,
    fontSize: '1.1rem',
    color: '#fff',
    boxShadow: 'var(--shadow-glow)',
  },
  logoText: {
    fontSize: '1.2rem',
    fontWeight: 800,
  },
  right: {
    display: 'flex',
    alignItems: 'center',
    gap: 16,
  },
  userChip: {
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '8px 16px 8px 8px',
    borderRadius: 'var(--radius-xl)',
    cursor: 'pointer',
    transition: 'var(--transition)',
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: '50%',
    background: 'var(--gradient-accent)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: '0.9rem',
    color: '#fff',
    boxShadow: 'var(--shadow-sm)',
  },
  userInfo: {
    display: 'flex',
    flexDirection: 'column',
    lineHeight: 1.2,
  },
  userName: {
    fontSize: '0.9rem',
    fontWeight: 600,
    color: 'var(--text-primary)',
  },
  userRole: {
    fontSize: '0.75rem',
    color: 'var(--accent-light)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
    fontWeight: 600,
  },
  logoutBtn: {
    padding: '8px 16px',
    fontSize: '0.85rem',
    display: 'flex',
    alignItems: 'center',
    gap: 6,
  },
}
