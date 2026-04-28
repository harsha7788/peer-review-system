import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { reviewService } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

// ─── Shared nav tabs used across all student pages ───────────────────────────
export function StudentNav({ active }) {
  const navigate = useNavigate()
  const tabs = [
    { key: 'dashboard', label: '📋 Assignments', path: '/dashboard' },
    { key: 'review',    label: '⭐ Peer Review',  path: '/review'    },
    { key: 'feedback',  label: '📊 My Feedback',  path: '/feedback'  },
  ]
  return (
    <div className="nav-tabs">
      {tabs.map(t => (
        <button
          key={t.key}
          className={active === t.key ? 'btn btn-primary' : 'btn btn-ghost'}
          style={{ fontSize: '0.875rem', padding: '8px 16px' }}
          onClick={() => navigate(t.path)}
        >
          {t.label}
        </button>
      ))}
    </div>
  )
}

const nav = {
  bar: { display: 'flex', gap: '8px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '4px' },
  btn: { fontSize: '0.9rem' },
}

// ─── Star display ─────────────────────────────────────────────────────────────
function Stars({ rating, size = '1.25rem' }) {
  return (
    <div style={{ display: 'flex', gap: '2px', alignItems: 'center' }}>
      {[1, 2, 3, 4, 5].map(n => (
        <span key={n} style={{ fontSize: size, color: n <= rating ? '#f59e0b' : '#374151', lineHeight: 1 }}>★</span>
      ))}
      <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginLeft: '6px' }}>
        {rating}/5
      </span>
    </div>
  )
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function FeedbackDashboard() {
  const { user, logout } = useAuth()
  const [feedback, setFeedback]   = useState([])
  const [summary, setSummary]     = useState(null)
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(null)

  const load = async () => {
    if (!user?.id) return
    try {
      setLoading(true)
      setError(null)
      const [fbRes, sumRes] = await Promise.all([
        reviewService.getReceived(user.id),
        reviewService.getAverageRatings(user.id),
      ])
      setFeedback(Array.isArray(fbRes.data) ? fbRes.data : [])
      setSummary(sumRes.data ?? null)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load feedback')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { load() }, [user?.id])

  const avg   = summary?.overallAverageRating ?? 0
  const total = summary?.totalReviewsReceived ?? 0
  const perAssignment = summary?.assignmentRatings ?? []

  return (
    <div className="page-wrapper">
      <div className="content-layer page-enter" style={s.layout}>

        {/* Header */}
        <div style={s.header}>
          <div>
            <h1 style={s.title}>📊 My Feedback</h1>
            <p style={s.subtitle}>Reviews you have received from peers</p>
          </div>
          <button className="btn btn-ghost" onClick={logout}>Logout</button>
        </div>

        {/* Nav */}
        <StudentNav active="feedback" />

        {/* ── Loading ── */}
        {loading && (
          <div className="glass" style={s.center}>
            <div className="loading-spinner" />
            <p style={{ color: 'var(--text-secondary)', marginTop: '12px' }}>Loading feedback...</p>
          </div>
        )}

        {/* ── Error ── */}
        {!loading && error && (
          <div className="glass" style={s.center}>
            <p style={{ fontSize: '1.5rem' }}>⚠️</p>
            <p style={{ color: '#ef4444' }}>{error}</p>
            <button className="btn btn-ghost" onClick={load} style={{ marginTop: '8px' }}>Retry</button>
          </div>
        )}

        {/* ── Content ── */}
        {!loading && !error && (
          <>
            {/* Analytics summary */}
            <div style={s.statsGrid}>
              <div className="glass" style={s.statCard}>
                <span style={s.statIcon}>⭐</span>
                <div>
                  <div style={s.statValue}>{avg > 0 ? avg.toFixed(1) : '—'}</div>
                  <div style={s.statLabel}>Overall Average</div>
                  {avg > 0 && <Stars rating={Math.round(avg)} size="1rem" />}
                </div>
              </div>

              <div className="glass" style={s.statCard}>
                <span style={s.statIcon}>💬</span>
                <div>
                  <div style={s.statValue}>{total}</div>
                  <div style={s.statLabel}>Total Reviews</div>
                </div>
              </div>

              <div className="glass" style={s.statCard}>
                <span style={s.statIcon}>📋</span>
                <div>
                  <div style={s.statValue}>{perAssignment.length}</div>
                  <div style={s.statLabel}>Assignments Reviewed</div>
                </div>
              </div>
            </div>

            {/* Per-assignment breakdown */}
            {perAssignment.length > 0 && (
              <div className="glass" style={s.breakdownCard}>
                <h3 style={s.sectionTitle}>Rating by Assignment</h3>
                <div style={s.breakdownList}>
                  {perAssignment.map((a) => (
                    <div key={a.assignmentId} style={s.breakdownRow}>
                      <div style={{ flex: 1 }}>
                        <p style={s.breakdownTitle}>{a.assignmentTitle}</p>
                        <p style={s.breakdownMeta}>{a.reviewCount} review{a.reviewCount !== 1 ? 's' : ''}</p>
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '4px' }}>
                        <Stars rating={Math.round(a.averageRating)} size="1rem" />
                        <span style={s.avgBadge}>{a.averageRating.toFixed(1)} avg</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Feedback cards */}
            <h3 style={s.sectionTitle}>All Feedback Received</h3>

            {feedback.length === 0 ? (
              <div className="glass" style={s.center}>
                <p style={{ fontSize: '2.5rem' }}>💬</p>
                <p style={{ color: 'var(--text-primary)', fontWeight: 600, marginTop: '8px' }}>No feedback yet</p>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                  Submit assignments and wait for peers to review your work.
                </p>
              </div>
            ) : (
              <div style={s.cardGrid}>
                {feedback.map((fb) => (
                  <div key={fb.reviewId} className="glass" style={s.feedbackCard}>
                    {/* Card header: reviewer + stars */}
                    <div style={s.cardTop}>
                      <div style={s.avatar}>
                        {(fb.reviewerName || 'A').charAt(0).toUpperCase()}
                      </div>
                      <div style={{ flex: 1 }}>
                        <p style={s.reviewerName}>{fb.reviewerName || 'Anonymous'}</p>
                        <Stars rating={fb.rating} />
                      </div>
                      <span style={s.dateBadge}>
                        {fb.createdAt ? new Date(fb.createdAt).toLocaleDateString() : ''}
                      </span>
                    </div>

                    {/* Assignment label */}
                    <div style={s.assignmentTag}>
                      📋 {fb.assignmentTitle}
                    </div>

                    {/* Comment */}
                    {fb.comment ? (
                      <p style={s.comment}>"{fb.comment}"</p>
                    ) : (
                      <p style={s.noComment}>No comment provided.</p>
                    )}

                    {/* Submission snippet */}
                    {fb.submissionContent && (
                      <div style={s.submissionSnippet}>
                        <span style={s.snippetLabel}>Your submission:</span>
                        <span style={s.snippetText}>{fb.submissionContent}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = {
  layout:         { maxWidth: '1000px', margin: '0 auto', padding: '32px 24px', display: 'flex', flexDirection: 'column', gap: '24px' },
  header:         { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' },
  title:          { fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '4px' },
  subtitle:       { fontSize: '0.95rem', color: 'var(--text-secondary)' },
  center:         { padding: '48px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', borderRadius: 'var(--radius-lg)' },

  // Stats
  statsGrid:      { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' },
  statCard:       { display: 'flex', alignItems: 'center', gap: '16px', padding: '20px', borderRadius: 'var(--radius-md)' },
  statIcon:       { fontSize: '2rem', flexShrink: 0 },
  statValue:      { fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1, marginBottom: '4px' },
  statLabel:      { fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '6px' },

  // Breakdown
  breakdownCard:  { padding: '20px 24px', borderRadius: 'var(--radius-lg)' },
  sectionTitle:   { fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px' },
  breakdownList:  { display: 'flex', flexDirection: 'column', gap: '12px' },
  breakdownRow:   { display: 'flex', alignItems: 'center', gap: '16px', padding: '12px', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' },
  breakdownTitle: { fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '2px' },
  breakdownMeta:  { fontSize: '0.8rem', color: 'var(--text-secondary)' },
  avgBadge:       { fontSize: '0.75rem', color: '#f59e0b', fontWeight: 700 },

  // Feedback cards
  cardGrid:       { display: 'flex', flexDirection: 'column', gap: '16px' },
  feedbackCard:   { padding: '20px', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', gap: '12px' },
  cardTop:        { display: 'flex', alignItems: 'center', gap: '12px' },
  avatar:         { width: '40px', height: '40px', borderRadius: '50%', background: 'var(--gradient-accent, linear-gradient(135deg,#667eea,#764ba2))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '1rem', color: '#fff', flexShrink: 0 },
  reviewerName:   { fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' },
  dateBadge:      { fontSize: '0.75rem', color: 'var(--text-secondary)', whiteSpace: 'nowrap', alignSelf: 'flex-start' },
  assignmentTag:  { fontSize: '0.8rem', color: 'var(--text-secondary)', background: 'rgba(102,126,234,0.1)', border: '1px solid rgba(102,126,234,0.2)', borderRadius: '999px', padding: '3px 10px', alignSelf: 'flex-start' },
  comment:        { fontSize: '0.95rem', color: 'var(--text-primary)', lineHeight: 1.6, fontStyle: 'italic', padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.03)', borderLeft: '3px solid rgba(102,126,234,0.4)' },
  noComment:      { fontSize: '0.85rem', color: 'var(--text-secondary)', fontStyle: 'italic' },
  submissionSnippet: { display: 'flex', gap: '8px', alignItems: 'flex-start', padding: '8px 12px', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' },
  snippetLabel:   { fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-secondary)', whiteSpace: 'nowrap', paddingTop: '1px' },
  snippetText:    { fontSize: '0.85rem', color: 'var(--text-secondary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 },
}
