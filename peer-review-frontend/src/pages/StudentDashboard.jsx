import { useState, useEffect } from 'react'
import { assignmentService, submissionService } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { StudentNav } from './FeedbackDashboard'

export default function StudentDashboard() {
  const { user, logout } = useAuth()
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [submissionState, setSubmissionState] = useState({})

  const fetchAssignments = async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await assignmentService.getAll()
      setAssignments(Array.isArray(response.data) ? response.data : [])
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Failed to load assignments'
      setError(msg)
      setAssignments([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchAssignments() }, [])

  const getSubState = (id) =>
    submissionState[id] || { content: '', submitting: false, error: '', done: false }

  const setSubState = (id, patch) =>
    setSubmissionState(prev => ({ ...prev, [id]: { ...getSubState(id), ...patch } }))

  const handleSubmit = async (assignmentId) => {
    const state = getSubState(assignmentId)
    if (!state.content.trim()) {
      setSubState(assignmentId, { error: 'Content is required' })
      return
    }
    setSubState(assignmentId, { submitting: true, error: '' })
    try {
      await submissionService.create({ content: state.content.trim(), assignmentId })
      setSubState(assignmentId, { submitting: false, done: true, content: '' })
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Failed to submit'
      setSubState(assignmentId, { submitting: false, error: msg })
    }
  }

  const formatDate = (dateString) => {
    if (!dateString) return '—'
    const d = new Date(dateString)
    return isNaN(d.getTime()) ? '—' : d.toLocaleDateString()
  }

  return (
    <div className="page-wrapper">
      <div className="content-layer page-enter" style={s.layout}>

        {/* Header */}
        <div style={s.header}>
          <div>
            <h1 style={s.title}>🎓 Student Dashboard</h1>
            <p style={s.subtitle}>Welcome, {user?.name || user?.email}</p>
          </div>
          <button className="btn btn-ghost" onClick={logout}>Logout</button>
        </div>

        {/* Nav */}
        <StudentNav active="dashboard" />

        {/* Stats */}
        <div style={s.statsGrid}>
          {[
            { icon: '📋', value: assignments.length, label: 'Available Assignments' },
            { icon: '✅', value: Object.values(submissionState).filter(v => v.done).length, label: 'Submitted' },
          ].map(({ icon, value, label }) => (
            <div key={label} className="glass" style={s.statCard}>
              <span style={s.statIcon}>{icon}</span>
              <div>
                <div style={s.statValue}>{value}</div>
                <div style={s.statLabel}>{label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Assignments */}
        {loading ? (
          <div className="glass" style={s.center}>
            <div className="loading-spinner" />
            <p style={{ color: 'var(--text-secondary)', marginTop: '12px' }}>Loading assignments...</p>
          </div>
        ) : error ? (
          <div className="glass" style={s.center}>
            <p style={{ color: '#ef4444', marginBottom: '12px' }}>⚠️ {error}</p>
            <button className="btn btn-ghost" onClick={fetchAssignments}>Retry</button>
          </div>
        ) : assignments.length === 0 ? (
          <div className="glass" style={s.center}>
            <p style={{ fontSize: '2rem' }}>📝</p>
            <p style={{ color: 'var(--text-secondary)' }}>No assignments available yet.</p>
          </div>
        ) : (
          <div style={s.cardGrid}>
            {assignments.map((a) => {
              const sub = getSubState(a.id)
              const deadline = a.deadline ? new Date(a.deadline) : null
              const isOverdue = deadline && deadline < new Date()

              return (
                <div key={a.id} className="glass" style={s.assignmentCard}>
                  <div style={s.cardHeader}>
                    <div style={{ flex: 1 }}>
                      <h3 style={s.cardTitle}>{a.title}</h3>
                      <p style={s.cardDesc}>{a.description}</p>
                    </div>
                    <span style={{
                      ...s.badge,
                      background: isOverdue ? 'rgba(239,68,68,0.15)' : 'rgba(16,185,129,0.15)',
                      color: isOverdue ? '#ef4444' : '#10b981',
                    }}>
                      {isOverdue ? 'Closed' : 'Open'}
                    </span>
                  </div>

                  <p style={s.deadline}>📅 Deadline: {formatDate(a.deadline)}</p>

                  {sub.done ? (
                    <div style={s.successBox}>✅ Submitted successfully!</div>
                  ) : isOverdue ? (
                    <div style={s.closedBox}>🔒 This assignment is closed for submissions.</div>
                  ) : (
                    <div style={s.submitArea}>
                      <textarea
                        className="input"
                        placeholder="Enter your submission (text or link)..."
                        value={sub.content}
                        onChange={(e) => setSubState(a.id, { content: e.target.value, error: '' })}
                        rows={3}
                        disabled={sub.submitting}
                        style={{ resize: 'vertical' }}
                      />
                      {sub.error && <div style={s.errorBox}>⚠️ {sub.error}</div>}
                      <button
                        className="btn btn-primary"
                        onClick={() => handleSubmit(a.id)}
                        disabled={sub.submitting}
                        style={{ alignSelf: 'flex-end' }}
                      >
                        {sub.submitting ? 'Submitting...' : 'Submit'}
                      </button>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}

const s = {
  layout:         { maxWidth: '1100px', margin: '0 auto', padding: '32px 24px', display: 'flex', flexDirection: 'column', gap: '24px' },
  header:         { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' },
  title:          { fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '4px' },
  subtitle:       { fontSize: '0.95rem', color: 'var(--text-secondary)' },
  statsGrid:      { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' },
  statCard:       { display: 'flex', alignItems: 'center', gap: '16px', padding: '20px', borderRadius: 'var(--radius-md)' },
  statIcon:       { fontSize: '2rem' },
  statValue:      { fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 },
  statLabel:      { fontSize: '0.8rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: '4px' },
  center:         { padding: '48px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', borderRadius: 'var(--radius-lg)' },
  cardGrid:       { display: 'flex', flexDirection: 'column', gap: '16px' },
  assignmentCard: { padding: '24px', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', gap: '12px' },
  cardHeader:     { display: 'flex', gap: '12px', alignItems: 'flex-start' },
  cardTitle:      { fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' },
  cardDesc:       { fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 },
  badge:          { padding: '3px 10px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700, whiteSpace: 'nowrap', flexShrink: 0 },
  deadline:       { fontSize: '0.85rem', color: 'var(--text-secondary)' },
  submitArea:     { display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '4px' },
  errorBox:       { padding: '8px 12px', borderRadius: 'var(--radius-md)', background: 'rgba(239,68,68,0.1)', color: '#ef4444', fontSize: '0.85rem' },
  successBox:     { padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'rgba(16,185,129,0.1)', color: '#10b981', fontSize: '0.9rem', fontWeight: 600 },
  closedBox:      { padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'rgba(107,114,128,0.1)', color: 'var(--text-secondary)', fontSize: '0.85rem' },
}
