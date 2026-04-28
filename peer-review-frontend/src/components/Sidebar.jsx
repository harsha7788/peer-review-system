import { motion } from 'framer-motion'
import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../App'

const studentLinks = [
  { label: 'Dashboard',    path: '/dashboard', icon: '⊞' },
  { label: 'My Feedback',  path: '/feedback',  icon: '💬' },
]

const adminLinks = [
  { label: 'Overview', path: '/admin', icon: '⊞' },
  { label: 'Assignments', path: '/assignments', icon: '📋' },
]

export default function Sidebar() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const links = user?.role === 'INSTRUCTOR' ? adminLinks : studentLinks

  return (
    <motion.aside
      initial={{ x: -80, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      style={styles.sidebar}
    >
      <div style={styles.section}>
        <p style={styles.sectionLabel}>Navigation</p>
        {links.map((link) => {
          const active = location.pathname === link.path
          return (
            <motion.button
              key={link.path}
              whileHover={{ x: 4 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => navigate(link.path)}
              style={{
                ...styles.link,
                ...(active ? styles.linkActive : {}),
              }}
            >
              <span style={styles.linkIcon}>{link.icon}</span>
              <span>{link.label}</span>
              {active && <motion.div layoutId="sidebar-indicator" style={styles.indicator} />}
            </motion.button>
          )
        })}
      </div>

      <div style={styles.bottomCard}>
        <div style={styles.bottomAvatar}>{user?.name?.[0]?.toUpperCase() ?? 'U'}</div>
        <div>
          <p style={styles.bottomName}>{user?.name}</p>
          <p style={styles.bottomRole}>{user?.role}</p>
        </div>
      </div>
    </motion.aside>
  )
}

const styles = {
  sidebar: {
    width: 220,
    minHeight: '100%',
    background: 'rgba(255,255,255,0.03)',
    borderRight: '1px solid rgba(255,255,255,0.07)',
    padding: '28px 14px',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    flexShrink: 0,
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: 4,
  },
  sectionLabel: {
    fontSize: '0.68rem',
    fontWeight: 700,
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.1em',
    padding: '0 10px',
    marginBottom: 8,
  },
  link: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '10px 12px',
    borderRadius: 'var(--radius-sm)',
    border: 'none',
    background: 'transparent',
    color: 'var(--text-secondary)',
    fontSize: '0.9rem',
    fontWeight: 500,
    cursor: 'pointer',
    textAlign: 'left',
    width: '100%',
    transition: 'var(--transition)',
    fontFamily: 'var(--font)',
  },
  linkActive: {
    background: 'rgba(102,126,234,0.15)',
    color: 'var(--text-primary)',
    fontWeight: 600,
    border: '1px solid rgba(102,126,234,0.25)',
  },
  linkIcon: {
    fontSize: '1rem',
    width: 20,
    textAlign: 'center',
  },
  indicator: {
    position: 'absolute',
    right: 10,
    width: 6,
    height: 6,
    borderRadius: '50%',
    background: 'var(--accent)',
    boxShadow: '0 0 8px var(--accent)',
  },
  bottomCard: {
    display: 'flex',
    alignItems: 'center',
    gap: 10,
    padding: '12px',
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 'var(--radius-md)',
  },
  bottomAvatar: {
    width: 34,
    height: 34,
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #667eea, #764ba2)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: '0.9rem',
    color: '#fff',
    flexShrink: 0,
  },
  bottomName: {
    fontSize: '0.82rem',
    fontWeight: 600,
    color: 'var(--text-primary)',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    maxWidth: 120,
  },
  bottomRole: {
    fontSize: '0.7rem',
    color: 'var(--accent-light)',
    textTransform: 'uppercase',
    letterSpacing: '0.05em',
  },
}
