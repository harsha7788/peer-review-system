import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Navbar from '../components/Navbar'
import Sidebar from '../components/Sidebar'
import { assignmentService } from '../services/api'
import { useAuth } from '../App'
import jwtDebugger from '../utils/jwtDebugger'

const ADMIN_STATS = [
  { label: 'Total Assignments', value: '3', icon: '📋', color: '#667eea' },
  { label: 'Total Students', value: '24', icon: '🎓', color: '#38ef7d' },
  { label: 'Submissions', value: '34', icon: '📤', color: '#f7971e' },
  { label: 'Reviews Done', value: '28', icon: '⭐', color: '#a78bfa' },
]

export default function AdminDashboard() {
  const { user } = useAuth()
  const [assignments, setAssignments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ title: '', description: '', deadline: '' })
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState({ message: '', type: 'success' })

  // Helper function to format date for datetime-local input
  const formatDateTimeLocal = (date) => {
    try {
      if (!date) return ''
      const d = new Date(date)
      if (isNaN(d.getTime())) return ''
      const year = d.getFullYear()
      const month = String(d.getMonth() + 1).padStart(2, '0')
      const day = String(d.getDate()).padStart(2, '0')
      const hours = String(d.getHours()).padStart(2, '0')
      const minutes = String(d.getMinutes()).padStart(2, '0')
      return `${year}-${month}-${day}T${hours}:${minutes}`
    } catch (error) {
      console.error('Error formatting date:', error)
      return ''
    }
  }

  useEffect(() => {
    try {
      // Debug JWT token on component mount
      console.log('AdminDashboard: Component mounting')
      
      if (jwtDebugger) {
        const tokenInfo = jwtDebugger.logTokenInfo()
        console.log('AdminDashboard - User has INSTRUCTOR role:', jwtDebugger.hasRole('INSTRUCTOR'))
      }
      
      fetchAssignments()
    } catch (error) {
      console.error('AdminDashboard: Error during initialization:', error)
      setError('Failed to initialize dashboard')
      setLoading(false)
    }
  }, [])

  const fetchAssignments = async () => {
    try {
      setLoading(true)
      setError(null)
      console.log('AdminDashboard: Fetching assignments...')
      
      const res = await assignmentService.getAll()
      console.log('AdminDashboard: Assignments fetched:', res.data)
      
      // Ensure we always have an array
      const assignmentsData = Array.isArray(res.data) ? res.data : []
      setAssignments(assignmentsData)
    } catch (err) {
      console.error('AdminDashboard: Error fetching assignments:', err)
      const errorMessage = err.response?.data?.error || err.response?.data?.message || 'Failed to fetch assignments'
      setError(errorMessage)
      // Set empty array on error to prevent crashes
      setAssignments([])
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleCreate = async (e) => {
    e.preventDefault()
    setSaving(true)
    
    try {
      // Debug token before making request
      if (jwtDebugger) {
        const tokenInfo = jwtDebugger.getCurrentTokenInfo()
        console.log('AdminDashboard: Creating assignment - Token info:', tokenInfo)
        
        if (tokenInfo.error) {
          throw new Error('Authentication error: ' + tokenInfo.error)
        }
        
        if (tokenInfo.isExpired) {
          throw new Error('Token has expired. Please login again.')
        }
        
        if (!jwtDebugger.hasRole('INSTRUCTOR')) {
          throw new Error('Access denied. INSTRUCTOR role required.')
        }
      }
      
      // Validate form data
      if (!form.title || !form.title.trim()) {
        throw new Error('Title is required')
      }
      if (!form.description || !form.description.trim()) {
        throw new Error('Description is required')
      }
      if (!form.deadline) {
        throw new Error('Deadline is required')
      }
      
      // Convert deadline to ISO format
      const deadlineDate = new Date(form.deadline)
      if (isNaN(deadlineDate.getTime())) {
        throw new Error('Invalid deadline format')
      }
      
      const isoDeadline = deadlineDate.toISOString()
      
      console.log('AdminDashboard: Creating assignment with data:', {
        title: form.title.trim(),
        description: form.description.trim(),
        deadline: isoDeadline
      })
      
      const response = await assignmentService.create({
        title: form.title.trim(),
        description: form.description.trim(),
        deadline: isoDeadline
      })
      
      console.log('AdminDashboard: Assignment created successfully:', response.data)
      
      setForm({ title: '', description: '', deadline: '' })
      setShowForm(false)
      showToast('Assignment created successfully!', 'success')
      
      // Refresh assignments list
      await fetchAssignments()
    } catch (error) {
      console.error('AdminDashboard: Assignment creation error:', error)
      
      let errorMessage = 'Failed to create assignment.'
      
      if (error.response) {
        // Server responded with error status
        if (error.response.status === 403) {
          errorMessage = 'Access denied. You need INSTRUCTOR role to create assignments.'
        } else if (error.response.status === 401) {
          errorMessage = 'Authentication required. Please login again.'
        } else {
          errorMessage = error.response.data?.error || 
                        error.response.data?.message || 
                        `Server error: ${error.response.status}`
        }
      } else if (error.request) {
        // Request was made but no response received
        errorMessage = 'Network error. Please check your connection and try again.'
      } else if (error.message) {
        // Something else happened
        errorMessage = error.message
      }
      
      showToast(errorMessage, 'error')
    } finally {
      setSaving(false)
    }
  }

  const showToast = (msg, type = 'success') => {
    setToast({ message: msg, type })
    setTimeout(() => setToast({ message: '', type: 'success' }), 3000)
  }

  return (
    <div className="page-wrapper">
      <div className="content-layer" style={styles.layout}>
        <Navbar />
        <div style={styles.body}>
          <Sidebar />
          <main style={styles.main}>
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              style={styles.pageHeader}
            >
              <div>
                <h1 style={styles.pageTitle}>Admin Overview</h1>
                <p style={styles.pageSub}>Manage assignments and track student progress.</p>
              </div>
              <motion.button
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className="btn btn-primary"
                onClick={() => setShowForm(!showForm)}
              >
                {showForm ? '✕ Cancel' : '+ New Assignment'}
              </motion.button>
            </motion.div>

            {/* Stats */}
            <div style={styles.statsGrid}>
              {ADMIN_STATS.map((s, i) => (
                <motion.div
                  key={s.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.07 }}
                  style={styles.statCard}
                >
                  <div style={{ ...styles.statIcon, background: s.color + '22', color: s.color }}>{s.icon}</div>
                  <div>
                    <p style={styles.statValue}>{s.value}</p>
                    <p style={styles.statLabel}>{s.label}</p>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Create form */}
            <AnimatePresence>
              {showForm && (
                <motion.div
                  initial={{ opacity: 0, height: 0, y: -10 }}
                  animate={{ opacity: 1, height: 'auto', y: 0 }}
                  exit={{ opacity: 0, height: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  style={styles.formCard}
                >
                  <h3 style={styles.formTitle}>Create New Assignment</h3>
                  <form onSubmit={handleCreate} style={styles.form}>
                    <div style={styles.formRow}>
                      <div style={styles.field}>
                        <label style={styles.label}>Title</label>
                        <input className="input" name="title" placeholder="Assignment title" value={form.title} onChange={handleChange} required />
                      </div>
                      <div style={styles.field}>
                        <label style={styles.label}>Deadline</label>
                        <input className="input" type="datetime-local" name="deadline" value={form.deadline} onChange={handleChange} required />
                      </div>
                    </div>
                    <div style={styles.field}>
                      <label style={styles.label}>Description</label>
                      <textarea className="input" name="description" placeholder="Describe the assignment…" value={form.description} onChange={handleChange} rows={3} style={{ resize: 'vertical' }} required />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }} className="btn btn-primary" type="submit" disabled={saving}>
                        {saving ? 'Creating…' : 'Create Assignment'}
                      </motion.button>
                    </div>
                  </form>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Assignments table */}
            <div style={styles.tableCard}>
              <h3 style={styles.tableTitle}>All Assignments</h3>
              <div style={styles.tableWrapper}>
                {loading ? (
                  <div style={{ padding: 20, textAlign: 'center' }}>
                    <div className="loading-spinner" style={{ margin: '0 auto 12px' }} />
                    <div style={{ color: 'var(--text-secondary)' }}>Loading assignments...</div>
                  </div>
                ) : error ? (
                  <div style={{ padding: 20, textAlign: 'center' }}>
                    <div style={{ color: 'var(--danger)', marginBottom: 12 }}>⚠️ {error}</div>
                    <button 
                      className="btn btn-ghost" 
                      onClick={fetchAssignments}
                      style={{ fontSize: '0.9rem', padding: '8px 16px' }}
                    >
                      Try Again
                    </button>
                  </div>
                ) : (
                  <table style={styles.table}>
                    <thead>
                      <tr>
                        {['Title', 'Submissions', 'Reviews', 'Deadline', 'Status'].map((h) => (
                          <th key={h} style={styles.th}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {assignments.length === 0 ? (
                        <tr>
                          <td colSpan="5" style={{ padding: 20, textAlign: 'center', color: 'var(--text-secondary)' }}>
                            No assignments found. Create your first assignment above!
                          </td>
                        </tr>
                      ) : assignments.map((a, i) => {
                        try {
                          const deadline = a.dueDate ? new Date(a.dueDate) : (a.deadline ? new Date(a.deadline) : null)
                          const overdue = deadline && deadline < new Date()
                          return (
                            <motion.tr
                              key={a.id || i}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.06 }}
                              style={styles.tr}
                            >
                              <td style={{ ...styles.td, fontWeight: 600, color: 'var(--text-primary)' }}>
                                {a.title || 'Untitled Assignment'}
                              </td>
                              <td style={styles.td}>{a.submissions ?? 0}</td>
                              <td style={styles.td}>{a.reviews ?? 0}</td>
                              <td style={styles.td}>
                                {deadline ? deadline.toLocaleDateString() : '—'}
                              </td>
                              <td style={styles.td}>
                                <span className={`badge ${overdue ? 'badge-danger' : 'badge-success'}`}>
                                  {overdue ? 'Closed' : 'Active'}
                                </span>
                              </td>
                            </motion.tr>
                          )
                        } catch (rowError) {
                          console.error('Error rendering assignment row:', rowError, a)
                          return (
                            <tr key={i}>
                              <td colSpan="5" style={{ padding: 12, color: 'var(--text-muted)', textAlign: 'center' }}>
                                Error displaying assignment data
                              </td>
                            </tr>
                          )
                        }
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast.message && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            style={{
              ...styles.toast,
              background: toast.type === 'error' ? 'rgba(239,68,68,0.15)' : 'rgba(56,239,125,0.15)',
              border: toast.type === 'error' ? '1px solid rgba(239,68,68,0.3)' : '1px solid rgba(56,239,125,0.3)',
              color: toast.type === 'error' ? '#ef4444' : 'var(--success)'
            }}
          >
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const styles = {
  layout: { display: 'flex', flexDirection: 'column', minHeight: '100vh' },
  body: { display: 'flex', flex: 1, overflow: 'hidden' },
  main: { flex: 1, overflowY: 'auto', padding: '32px 36px', display: 'flex', flexDirection: 'column', gap: 28 },
  pageHeader: { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' },
  pageTitle: { fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 4 },
  pageSub: { fontSize: '0.95rem', color: 'var(--text-secondary)' },
  statsGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16 },
  statCard: {
    display: 'flex', alignItems: 'center', gap: 14, padding: '18px 20px',
    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 'var(--radius-md)', backdropFilter: 'blur(16px)',
  },
  statIcon: { width: 42, height: 42, borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 },
  statValue: { fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1 },
  statLabel: { fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 3, textTransform: 'uppercase', letterSpacing: '0.05em' },
  formCard: {
    background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(102,126,234,0.25)',
    borderRadius: 'var(--radius-lg)', padding: '24px 28px', overflow: 'hidden',
  },
  formTitle: { fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 18 },
  form: { display: 'flex', flexDirection: 'column', gap: 16 },
  formRow: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 },
  field: { display: 'flex', flexDirection: 'column', gap: 6 },
  label: { fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' },
  tableCard: {
    background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 'var(--radius-lg)', overflow: 'hidden',
  },
  tableTitle: { fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', padding: '20px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)' },
  tableWrapper: { overflowX: 'auto' },
  table: { width: '100%', borderCollapse: 'collapse' },
  th: { padding: '12px 24px', textAlign: 'left', fontSize: '0.75rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.07em', borderBottom: '1px solid rgba(255,255,255,0.06)' },
  tr: { borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.2s' },
  td: { padding: '14px 24px', fontSize: '0.875rem', color: 'var(--text-secondary)' },
  toast: {
    position: 'fixed', bottom: 28, right: 28, zIndex: 999,
    background: 'rgba(56,239,125,0.15)', border: '1px solid rgba(56,239,125,0.3)',
    backdropFilter: 'blur(20px)', borderRadius: 'var(--radius-md)',
    padding: '12px 20px', color: 'var(--success)', fontWeight: 600, fontSize: '0.9rem',
    boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
  },
}
