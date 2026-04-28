import { useState } from 'react'
import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

export default function AssignmentCard({ assignment, index = 0 }) {
  const navigate  = useNavigate()
  const [hovered, setHovered] = useState(false)
  const deadline  = assignment.deadline ? new Date(assignment.deadline) : null
  const isOverdue = deadline && deadline < new Date()
  const daysLeft  = deadline ? Math.ceil((deadline - new Date()) / (1000 * 60 * 60 * 24)) : null

  const accentColor = isOverdue ? '#f45c43' : daysLeft <= 3 ? '#f7971e' : '#38ef7d'

  return (
    <motion.div
      initial={{ opacity: 0, y: 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: index * 0.07, ease: [0.4, 0, 0.2, 1] }}
      whileHover={{ y: -5 }}
      onHoverStart={() => setHovered(true)}
      onHoverEnd={() => setHovered(false)}
      onClick={() => navigate(`/assignments/${assignment.id}`)}
      style={{
        ...styles.card,
        boxShadow: hovered
          ? `0 20px 50px rgba(0,0,0,0.5), 0 0 0 1px ${accentColor}33`
          : 'var(--shadow-card)',
        borderColor: hovered ? `${accentColor}44` : 'rgba(255,255,255,0.1)',
      }}
    >
      {/* Animated top accent bar */}
      <div style={{ ...styles.accentBar, background: `linear-gradient(90deg, ${accentColor}, ${accentColor}66, transparent)` }} />

      <div style={styles.body}>
        {/* Header */}
        <div style={styles.header}>
          <motion.h3
            animate={{ color: hovered ? '#fff' : 'var(--text-primary)' }}
            transition={{ duration: 0.2 }}
            style={styles.title}
          >
            {assignment.title}
          </motion.h3>
          {deadline && (
            <span className={`badge ${isOverdue ? 'badge-danger' : daysLeft <= 3 ? 'badge-warning' : 'badge-success'}`}>
              {isOverdue ? 'Overdue' : `${daysLeft}d left`}
            </span>
          )}
        </div>

        <p style={styles.description}>
          {assignment.description?.length > 110
            ? assignment.description.slice(0, 110) + '…'
            : assignment.description ?? 'No description provided.'}
        </p>

        {/* Footer */}
        <div style={styles.footer}>
          <div style={styles.meta}>
            <span style={styles.metaIcon}>👤</span>
            <span style={styles.metaText}>{assignment.createdBy?.name ?? 'Instructor'}</span>
          </div>
          {deadline && (
            <div style={styles.meta}>
              <span style={styles.metaIcon}>📅</span>
              <span style={styles.metaText}>{deadline.toLocaleDateString()}</span>
            </div>
          )}
          <motion.div
            animate={{ x: hovered ? 5 : 0, color: hovered ? '#fff' : 'var(--accent-light)' }}
            transition={{ duration: 0.2 }}
            style={styles.viewLink}
          >
            View →
          </motion.div>
        </div>
      </div>
    </motion.div>
  )
}

// Reusable shimmer skeleton that matches the card shape
export function AssignmentCardSkeleton({ index = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      style={styles.skeleton}
    >
      <div style={styles.skeletonAccent} className="skeleton" />
      <div style={styles.skeletonBody}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 10 }}>
          <div className="skeleton" style={{ height: 16, width: '60%', borderRadius: 6 }} />
          <div className="skeleton" style={{ height: 20, width: 60, borderRadius: 20 }} />
        </div>
        <div className="skeleton" style={{ height: 12, width: '90%', borderRadius: 6, marginTop: 4 }} />
        <div className="skeleton" style={{ height: 12, width: '75%', borderRadius: 6 }} />
        <div style={{ display: 'flex', gap: 12, paddingTop: 8, borderTop: '1px solid rgba(255,255,255,0.05)', marginTop: 4 }}>
          <div className="skeleton" style={{ height: 11, width: 80, borderRadius: 6 }} />
          <div className="skeleton" style={{ height: 11, width: 70, borderRadius: 6 }} />
          <div className="skeleton" style={{ height: 11, width: 40, borderRadius: 6, marginLeft: 'auto' }} />
        </div>
      </div>
    </motion.div>
  )
}

const styles = {
  card: {
    background: 'rgba(255,255,255,0.04)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 'var(--radius-lg)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    overflow: 'hidden',
    cursor: 'pointer',
    transition: 'box-shadow 0.25s ease, border-color 0.25s ease',
  },
  accentBar: { height: 3, transition: 'background 0.3s ease' },
  body:        { padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 12 },
  header:      { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10 },
  title:       { fontSize: '1rem', fontWeight: 700, lineHeight: 1.3, margin: 0 },
  description: { fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.6 },
  footer:      { display: 'flex', alignItems: 'center', gap: 16, paddingTop: 8, borderTop: '1px solid rgba(255,255,255,0.06)', flexWrap: 'wrap' },
  meta:        { display: 'flex', alignItems: 'center', gap: 5 },
  metaIcon:    { fontSize: '0.8rem' },
  metaText:    { fontSize: '0.78rem', color: 'var(--text-muted)' },
  viewLink:    { marginLeft: 'auto', fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer' },
  // Skeleton
  skeleton:     { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' },
  skeletonAccent: { height: 3 },
  skeletonBody:   { padding: '20px 22px', display: 'flex', flexDirection: 'column', gap: 10 },
}
