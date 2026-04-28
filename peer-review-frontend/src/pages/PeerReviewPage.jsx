import { useState, useEffect } from 'react'
import { assignmentService, submissionService, reviewService } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { StudentNav } from './FeedbackDashboard'

export default function PeerReviewPage() {
  const { user, logout } = useAuth()
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [expandedId, setExpandedId] = useState(null)
  const [reviews, setReviews] = useState({})
  const [loadingReviews, setLoadingReviews] = useState(false)
  const [reviewForm, setReviewForm] = useState({})

  const fetchSubmissions = async () => {
    try {
      setLoading(true)
      setError(null)
      const assignmentsRes = await assignmentService.getAll()
      const assignments = Array.isArray(assignmentsRes.data) ? assignmentsRes.data : []
      const allSubs = []
      await Promise.all(
        assignments.map(async (a) => {
          try {
            const res = await submissionService.getByAssignment(a.id)
            const subs = Array.isArray(res.data) ? res.data : []
            allSubs.push(...subs)
          } catch { /* skip */ }
        })
      )
      setSubmissions(allSubs.filter(s => s.student?.id !== user.id))
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load submissions')
      setSubmissions([])
    } finally {
      setLoading(false)
    }
  }

  const fetchReviews = async (submissionId) => {
    if (reviews[submissionId]) return
    setLoadingReviews(true)
    try {
      const res = await reviewService.getBySubmission(submissionId)
      setReviews(prev => ({ ...prev, [submissionId]: Array.isArray(res.data) ? res.data : [] }))
    } catch {
      setReviews(prev => ({ ...prev, [submissionId]: [] }))
    } finally {
      setLoadingReviews(false)
    }
  }

  const toggleExpand = (id) => {
    if (expandedId === id) { setExpandedId(null); return }
    setExpandedId(id)
    fetchReviews(id)
  }

  useEffect(() => { fetchSubmissions() }, [])

  const getForm = (id) => reviewForm[id] || { rating: 0, comment: '', submitting: false, error: '', done: false }
  const setForm = (id, patch) => setReviewForm(prev => ({ ...prev, [id]: { ...getForm(id), ...patch } }))

  const handleSubmitReview = async (submissionId) => {
    const state = getForm(submissionId)
    if (state.rating < 1 || state.rating > 5) {
      setForm(submissionId, { error: 'Please select a rating (1–5 stars)' })
      return
    }
    setForm(submissionId, { submitting: true, error: '' })
    try {
      await reviewService.submit({ rating: state.rating, comment: state.comment.trim(), submissionId })
      setForm(submissionId, { submitting: false, done: true, rating: 0, comment: '' })
      setReviews(prev => ({ ...prev, [submissionId]: undefined }))
      fetchReviews(submissionId)
    } catch (err) {
      setForm(submissionId, { submitting: false, error: err.response?.data?.error || 'Failed to submit review' })
    }
  }

  const Stars = ({ rating, interactive = false, onChange }) => (
    <div style={{ display: 'flex', gap: '4px' }}>
      {[1, 2, 3, 4, 5].map(n => (
        <span
          key={n}
          onClick={() => interactive && onChange?.(n)}
          style={{ fontSize: interactive ? '1.75rem' : '1.25rem', cursor: interactive ? 'pointer' : 'default', color: n <= rating ? '#f59e0b' : '#374151', transition: 'color 0.1s' }}
        >★</span>
      ))}
    </div>
  )

  return (
    <div className="page-wrapper">
      <div className="content-layer page-enter" style={s.layout}>

        <div style={s.header}>
          <div>
            <h1 style={s.title}>⭐ Peer Review</h1>
            <p style={s.subtitle}>Review submissions from other students</p>
          </div>
          <button className="btn btn-ghost" onClick={logout}>Logout</button>
        </div>

        <StudentNav active="review" />

        {loading ? (
          <div className="glass" style={s.center}>
            <div className="loading-spinner" />
            <p style={{ color: 'var(--text-secondary)', marginTop: '12px' }}>Loading submissions...</p>
          </div>
        ) : error ? (
          <div className="glass" style={s.center}>
            <p style={{ color: '#ef4444', marginBottom: '12px' }}>⚠️ {error}</p>
            <button className="btn btn-ghost" onClick={fetchSubmissions}>Retry</button>
          </div>
        ) : submissions.length === 0 ? (
          <div className="glass" style={s.center}>
            <p style={{ fontSize: '2rem' }}>📝</p>
            <p style={{ color: 'var(--text-secondary)' }}>No submissions available for review yet.</p>
          </div>
        ) : (
          <div style={s.cardGrid}>
            {submissions.map((sub) => {
              const form = getForm(sub.id)
              const subReviews = reviews[sub.id] || []
              const isExpanded = expandedId === sub.id

              return (
                <div key={sub.id} className="glass" style={s.card}>
                  <div style={s.cardHeader}>
                    <div style={{ flex: 1 }}>
                      <h3 style={s.cardTitle}>{sub.assignment?.title || 'Assignment'}</h3>
                      <p style={s.cardMeta}>By: {sub.student?.name || sub.student?.email || 'Unknown'}</p>
                      <p style={s.cardContent}>{sub.content}</p>
                    </div>
                    <button className="btn btn-ghost" style={{ padding: '6px 14px', fontSize: '0.85rem' }} onClick={() => toggleExpand(sub.id)}>
                      {isExpanded ? 'Hide' : 'Review'}
                    </button>
                  </div>

                  {isExpanded && (
                    <div style={s.expandedArea}>
                      {form.done ? (
                        <div style={s.successBox}>✅ Review submitted successfully!</div>
                      ) : (
                        <div style={s.reviewForm}>
                          <h4 style={s.formTitle}>Submit Your Review</h4>
                          <div style={s.field}>
                            <label style={s.label}>Rating</label>
                            <Stars rating={form.rating} interactive onChange={(r) => setForm(sub.id, { rating: r, error: '' })} />
                          </div>
                          <div style={s.field}>
                            <label style={s.label}>Comment (optional)</label>
                            <textarea
                              className="input"
                              placeholder="Share your feedback..."
                              value={form.comment}
                              onChange={(e) => setForm(sub.id, { comment: e.target.value, error: '' })}
                              rows={3}
                              disabled={form.submitting}
                              style={{ resize: 'vertical' }}
                            />
                          </div>
                          {form.error && <div style={s.errorBox}>⚠️ {form.error}</div>}
                          <button className="btn btn-primary" onClick={() => handleSubmitReview(sub.id)} disabled={form.submitting} style={{ alignSelf: 'flex-end' }}>
                            {form.submitting ? 'Submitting...' : 'Submit Review'}
                          </button>
                        </div>
                      )}

                      <div style={s.reviewsSection}>
                        <h4 style={s.sectionTitle}>All Reviews ({subReviews.length})</h4>
                        {loadingReviews && subReviews.length === 0 ? (
                          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Loading reviews...</p>
                        ) : subReviews.length === 0 ? (
                          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>No reviews yet. Be the first!</p>
                        ) : (
                          <div style={s.reviewsList}>
                            {subReviews.map((r) => (
                              <div key={r.id} style={s.reviewItem}>
                                <div style={s.reviewHeader}>
                                  <span style={s.reviewerName}>{r.reviewer?.name || r.reviewer?.email || 'Anonymous'}</span>
                                  <Stars rating={r.rating} />
                                </div>
                                {r.comment && <p style={s.reviewComment}>{r.comment}</p>}
                                <p style={s.reviewDate}>{r.createdAt ? new Date(r.createdAt).toLocaleString() : ''}</p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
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
  layout:         { maxWidth: '1000px', margin: '0 auto', padding: '32px 24px', display: 'flex', flexDirection: 'column', gap: '24px' },
  header:         { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '16px', flexWrap: 'wrap' },
  title:          { fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '4px' },
  subtitle:       { fontSize: '0.95rem', color: 'var(--text-secondary)' },
  center:         { padding: '48px', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', borderRadius: 'var(--radius-lg)' },
  cardGrid:       { display: 'flex', flexDirection: 'column', gap: '16px' },
  card:           { padding: '24px', borderRadius: 'var(--radius-lg)', display: 'flex', flexDirection: 'column', gap: '16px' },
  cardHeader:     { display: 'flex', gap: '16px', alignItems: 'flex-start' },
  cardTitle:      { fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' },
  cardMeta:       { fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '8px' },
  cardContent:    { fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5 },
  expandedArea:   { display: 'flex', flexDirection: 'column', gap: '20px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.1)' },
  reviewForm:     { display: 'flex', flexDirection: 'column', gap: '12px', padding: '16px', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.02)' },
  formTitle:      { fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '4px' },
  field:          { display: 'flex', flexDirection: 'column', gap: '6px' },
  label:          { fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' },
  errorBox:       { padding: '8px 12px', borderRadius: 'var(--radius-md)', background: 'rgba(239,68,68,0.1)', color: '#ef4444', fontSize: '0.85rem' },
  successBox:     { padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'rgba(16,185,129,0.1)', color: '#10b981', fontSize: '0.9rem', fontWeight: 600 },
  reviewsSection: { display: 'flex', flexDirection: 'column', gap: '12px' },
  sectionTitle:   { fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' },
  reviewsList:    { display: 'flex', flexDirection: 'column', gap: '12px' },
  reviewItem:     { padding: '12px', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' },
  reviewHeader:   { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' },
  reviewerName:   { fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' },
  reviewComment:  { fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: '6px' },
  reviewDate:     { fontSize: '0.75rem', color: 'var(--text-secondary)', opacity: 0.7 },
}
