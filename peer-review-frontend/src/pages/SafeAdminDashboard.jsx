import { useState, useEffect } from 'react'
import { assignmentService, submissionService } from '../services/api'
import { useAuth } from '../contexts/AuthContext'

export default function AdminDashboard() {
  const { user, logout } = useAuth()
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', deadline: '' })
  const [saving, setSaving] = useState(false)
  const [formError, setFormError] = useState('')
  const [toast, setToast] = useState({ message: '', type: 'success' })
  const [submissions, setSubmissions] = useState({})
  const [expandedId, setExpandedId] = useState(null)
  const [loadingSubs, setLoadingSubs] = useState(false)

  const fetchAssignments = async () => {
    try {
      setLoading(true)
      setError(null)
      const res = await assignmentService.getAll()
      setAssignments(Array.isArray(res.data) ? res.data : [])
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load assignments')
      setAssignments([])
    } finally {
      setLoading(false)
    }
  }

  const fetchSubmissions = async (assignmentId) => {
    if (expandedId === assignmentId) { setExpandedId(null); return }
    setExpandedId(assignmentId)
    if (submissions[assignmentId]) return
    setLoadingSubs(true)
    try {
      const res = await submissionService.getByAssignment(assignmentId)
      setSubmissions(prev => ({ ...prev, [assignmentId]: Array.isArray(res.data) ? res.data : [] }))
    } catch {
      setSubmissions(prev => ({ ...prev, [assignmentId]: [] }))
    } finally {
      setLoadingSubs(false)
    }
  }

  useEffect(() => { fetchAssignments() }, [])

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const handleCreate = async (e) => {
    e.preventDefault()
    setFormError('')
    if (!form.title.trim())       return setFormError('Title is required')
    if (!form.description.trim()) return setFormError('Description is required')
    if (!form.deadline)           return setFormError('Deadline is required')

    // Convert datetime-local value to full ISO string
    const formattedDeadline = new Date(form.deadline).toISOString()

    const payload = {
      title:       form.title.trim(),
      description: form.description.trim(),
      deadline:    formattedDeadline,
    }

    console.log('[AdminDashboard] Creating assignment:', payload)

    setSaving(true)
    try {
      const res = await assignmentService.create(payload)
      console.log('[AdminDashboard] Assignment created:', res.data)
      // Re-fetch full list from server to guarantee correct data
      await fetchAssignments()
      setForm({ title: '', description: '', deadline: '' })
      setShowForm(false)
      showToast('Assignment created!', 'success')
    } catch (err) {
      const msg = err.response?.data?.error
                || err.response?.data?.message
                || err.message
                || 'Failed to create assignment'
      console.error('[AdminDashboard] Create error:', { status: err.response?.status, data: err.response?.data, msg })
      setFormError(msg)
    } finally {
      setSaving(false)
    }
  }

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast({ message: '', type: 'success' }), 3000)
  }

  const fmt = (d) => {
    if (!d) return '—'
    const dt = new Date(d)
    return isNaN(dt) ? '—' : dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })
  }

  return (
    <div className="page-wrapper">
      <div className="content-layer page-enter" style={s.layout}>

        {/* ── Header ── */}
        <div style={s.header}>
          <div>
            <h1 style={s.title}>Admin Dashboard</h1>
            <p style={s.subtitle}>Welcome back, <strong style={{ color: 'var(--text-primary)' }}>{user?.name || user?.email}</strong></p>
          </div>
          <div style={{ display: 'flex', gap: '10px' }}>
            <button className="btn btn-primary" onClick={() => { setShowForm(v => !v); setFormError('') }}>
              {showForm ? '✕ Cancel' : '+ New Assignment'}
            </button>
            <button className="btn btn-ghost" onClick={logout}>Logout</button>
          </div>
        </div>

        {/* ── Stats ── */}
        <div style={s.statsGrid}>
          {[
            { icon: '📋', value: assignments.length, label: 'Assignments' },
            { icon: '📤', value: Object.values(submissions).flat().length, label: 'Submissions Loaded' },
            { icon: '👥', value: new Set(Object.values(submissions).flat().map(s => s.student?.id)).size || 0, label: 'Students' },
          ].map(({ icon, value, label }) => (
            <div key={label} className="stat-card">
              <span style={s.statIcon}>{icon}</span>
              <div>
                <div style={s.statValue}>{value}</div>
                <div style={s.statLabel}>{label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* ── Create Form ── */}
        {showForm && (
          <div className="glass no-lift" style={s.formCard}>
            <p style={s.formTitle}>New Assignment</p>
            <form onSubmit={handleCreate} style={s.form}>
              <div style={s.formRow}>
                <div style={s.field}>
                  <label style={s.label}>Title</label>
                  <input className="input" name="title" placeholder="Assignment title" value={form.title} onChange={handleChange} />
                </div>
                <div style={s.field}>
                  <label style={s.label}>Deadline</label>
                  <input className="input" type="datetime-local" name="deadline" value={form.deadline} onChange={handleChange} />
                </div>
              </div>
              <div style={s.field}>
                <label style={s.label}>Description</label>
                <textarea className="input" name="description" placeholder="Describe the assignment..." value={form.description} onChange={handleChange} rows={3} />
              </div>
              {formError && <div style={s.inlineError}>⚠️ {formError}</div>}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button className="btn btn-primary" type="submit" disabled={saving}>
                  {saving ? <><div className="loading-spinner" /> Creating...</> : 'Create Assignment'}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ── Assignments Table ── */}
        <div className="glass no-lift" style={s.tableCard}>
          <div style={s.tableHeader}>
            <p style={s.tableTitle}>All Assignments</p>
            <span style={s.countBadge}>{assignments.length}</span>
          </div>
          <hr className="divider" />

          {loading ? (
            <div style={s.stateBox}>
              <div className="loading-spinner" style={{ width: 24, height: 24 }} />
              <p style={{ color: 'var(--text-secondary)' }}>Loading assignments...</p>
            </div>
          ) : error ? (
            <div style={s.stateBox}>
              <p style={{ color: 'var(--danger-light)' }}>⚠️ {error}</p>
              <button className="btn btn-ghost" onClick={fetchAssignments} style={{ marginTop: 8 }}>Retry</button>
            </div>
          ) : assignments.length === 0 ? (
            <div style={s.stateBox}>
              <p style={{ fontSize: '2rem' }}>📝</p>
              <p style={{ color: 'var(--text-secondary)' }}>No assignments yet. Create one above!</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Description</th>
                    <th>Deadline</th>
                    <th>Status</th>
                    <th>Submissions</th>
                  </tr>
                </thead>
                <tbody>
                  {assignments.map((a) => {
                    const isOverdue = a.deadline && new Date(a.deadline) < new Date()
                    const subs = submissions[a.id]
                    return (
                      <>
                        <tr key={a.id}>
                          <td><span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{a.title}</span></td>
                          <td style={{ maxWidth: 220, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.description}</td>
                          <td>{fmt(a.deadline)}</td>
                          <td>
                            <span className={`badge ${isOverdue ? 'badge-danger' : 'badge-success'}`}>
                              {isOverdue ? 'Closed' : 'Active'}
                            </span>
                          </td>
                          <td>
                            <button
                              className="btn btn-ghost"
                              style={{ padding: '4px 12px', fontSize: '0.8rem' }}
                              onClick={() => fetchSubmissions(a.id)}
                            >
                              {expandedId === a.id ? 'Hide' : 'View'}
                            </button>
                          </td>
                        </tr>
                        {expandedId === a.id && (
                          <tr key={`subs-${a.id}`}>
                            <td colSpan={5} style={{ padding: '0 0 4px', background: 'rgba(0,0,0,0.15)' }}>
                              {loadingSubs && !subs ? (
                                <p style={{ padding: '12px 20px', color: 'var(--text-secondary)', fontSize: '0.875rem' }}>Loading...</p>
                              ) : !subs || subs.length === 0 ? (
                                <p style={{ padding: '12px 20px', color: 'var(--text-muted)', fontSize: '0.875rem' }}>No submissions yet.</p>
                              ) : (
                                <table>
                                  <thead>
                                    <tr>
                                      <th>Student</th>
                                      <th>Content</th>
                                      <th>Submitted At</th>
                                    </tr>
                                  </thead>
                                  <tbody>
                                    {subs.map(sub => (
                                      <tr key={sub.id}>
                                        <td style={{ color: 'var(--text-primary)', fontWeight: 500 }}>{sub.student?.name || sub.student?.email || '—'}</td>
                                        <td style={{ maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sub.content}</td>
                                        <td>{sub.submittedAt ? new Date(sub.submittedAt).toLocaleString() : '—'}</td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              )}
                            </td>
                          </tr>
                        )}
                      </>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* ── Toast ── */}
      {toast.message && (
        <div style={s.toast} className={`toast toast-${toast.type}`}>{toast.message}</div>
      )}
    </div>
  )
}

const s = {
  layout:     { maxWidth: '1200px', margin: '0 auto', padding: '36px 24px', display: 'flex', flexDirection: 'column', gap: '20px' },
  header:     { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap', marginBottom: '4px' },
  title:      { fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' },
  subtitle:   { fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '3px' },
  statsGrid:  { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' },
  statIcon:   { fontSize: '1.75rem', flexShrink: 0 },
  statValue:  { fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1, marginBottom: '3px' },
  statLabel:  { fontSize: '0.75rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.06em' },
  formCard:   { padding: '24px', borderRadius: 'var(--radius-lg)' },
  formTitle:  { fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '16px' },
  form:       { display: 'flex', flexDirection: 'column', gap: '14px' },
  formRow:    { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' },
  field:      { display: 'flex', flexDirection: 'column', gap: '6px' },
  label:      { fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.02em' },
  inlineError:{ padding: '9px 13px', borderRadius: 'var(--radius-md)', background: 'rgba(239,68,68,0.10)', color: 'var(--danger-light)', fontSize: '0.85rem', border: '1px solid rgba(239,68,68,0.20)' },
  tableCard:  { borderRadius: 'var(--radius-lg)', overflow: 'hidden' },
  tableHeader:{ display: 'flex', alignItems: 'center', gap: '10px', padding: '18px 20px' },
  tableTitle: { fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' },
  countBadge: { fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-light)', background: 'rgba(102,126,234,0.14)', border: '1px solid rgba(102,126,234,0.25)', borderRadius: '999px', padding: '2px 9px' },
  stateBox:   { padding: '48px 24px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' },
  toast:      { position: 'fixed', bottom: '24px', right: '24px', zIndex: 1000, minWidth: '220px' },
}
