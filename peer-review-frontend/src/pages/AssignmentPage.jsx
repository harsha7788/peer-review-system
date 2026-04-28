import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useParams, useNavigate, useSearchParams } from 'react-router-dom'
import Navbar from '../components/Navbar'
import CommentThread from '../components/CommentThread'
import { submissionService, reviewService, assignmentService } from '../services/api'
import { useAuth } from '../App'

const MOCK_ASSIGNMENT = {
  id: 1,
  title: 'React Component Design',
  description: 'Build a reusable component library using React and document each component with usage examples and prop types. Your submission should include at least 5 components with full documentation.',
  deadline: new Date(Date.now() + 5 * 86400000).toISOString(),
  createdBy: { name: 'Prof. Johnson' },
}

const MOCK_REVIEWS = [
  { id: 1, rating: 5, comment: 'Excellent work! The components are well-structured and the documentation is thorough.', reviewer: { name: 'Alice M.' } },
  { id: 2, rating: 4, comment: 'Good effort. Could improve prop validation and add more edge case handling.', reviewer: { name: 'Bob K.' } },
]

const TABS = [
  { key: 'details',    label: 'Details',    icon: '📋' },
  { key: 'submit',     label: 'Submit',     icon: '📤' },
  { key: 'reviews',    label: 'Reviews',    icon: '⭐' },
  { key: 'discussion', label: 'Discussion', icon: '💬' },
]

export default function AssignmentPage() {
  const { id }                    = useParams()
  const [searchParams]            = useSearchParams()
  const { user }                  = useAuth()
  const navigate                  = useNavigate()

  // If arriving from "Start Review" on dashboard, pre-select review tab
  const reviewId     = searchParams.get('reviewId')
  const submissionId = searchParams.get('submissionId')
  const defaultTab   = reviewId ? 'reviews' : 'details'

  const [assignment, setAssignment]           = useState(MOCK_ASSIGNMENT)
  const [tab, setTab]                         = useState(defaultTab)
  const [submissionContent, setSubmissionContent] = useState('')
  const [submitting, setSubmitting]           = useState(false)
  const [submitted, setSubmitted]             = useState(false)
  const [mySubmissionId, setMySubmissionId]   = useState(submissionId ? Number(submissionId) : null)
  const [reviews, setReviews]                 = useState(MOCK_REVIEWS)
  const [reviewForm, setReviewForm]           = useState({ rating: 3, comment: '' })
  const [submittingReview, setSubmittingReview] = useState(false)
  const [reviewError, setReviewError]         = useState('')
  const [reviewDone, setReviewDone]           = useState(false)
  const [toast, setToast]                     = useState('')

  const deadline = assignment.deadline ? new Date(assignment.deadline) : null
  const daysLeft = deadline ? Math.ceil((deadline - new Date()) / (1000 * 60 * 60 * 24)) : null

  useEffect(() => {
    assignmentService.getById(id)
      .then((res) => { if (res.data) setAssignment(res.data) })
      .catch(() => {})

    reviewService.getBySubmission(id)
      .then((res) => { if (res.data?.length) setReviews(res.data) })
      .catch(() => {})
  }, [id])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSubmitting(true)
    try {
      const res = await submissionService.submit({
        content: submissionContent,
        studentId: user.id,
        assignmentId: id,
      })
      setMySubmissionId(res.data?.id ?? null)
      setSubmitted(true)
      showToast('Submission received!')
    } catch (err) {
      showToast(err.response?.data ?? 'Submission failed.')
    } finally {
      setSubmitting(false)
    }
  }

  const handleReview = async (e) => {
    e.preventDefault()
    setReviewError('')
    setSubmittingReview(true)
    try {
      const targetSubmissionId = submissionId ? Number(submissionId) : mySubmissionId
      await reviewService.submit({
        rating: reviewForm.rating,
        comment: reviewForm.comment,
        reviewerId: user.id,
        submissionId: targetSubmissionId,
      })
      setReviews((prev) => [
        { id: Date.now(), ...reviewForm, reviewer: { name: user.name } },
        ...prev,
      ])
      setReviewForm({ rating: 3, comment: '' })
      setReviewDone(true)
      showToast('Review submitted!')
    } catch (err) {
      setReviewError(err.response?.data ?? 'Failed to submit review.')
    } finally {
      setSubmittingReview(false)
    }
  }

  const showToast = (msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 3000)
  }

  // submissionId to pass to CommentThread — prefer URL param, then own submission
  const threadSubmissionId = submissionId ? Number(submissionId) : (mySubmissionId ?? Number(id))

  return (
    <div className="page-wrapper">
      <div className="content-layer" style={styles.layout}>
        <Navbar />
        <main style={styles.main}>

          {/* Back */}
          <motion.button
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={{ x: -3 }}
            className="btn btn-ghost"
            style={styles.backBtn}
            onClick={() => navigate(-1)}
          >
            ← Back
          </motion.button>

          {/* Hero */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            style={styles.heroCard}
          >
            <div style={styles.heroAccent} />
            <div style={styles.heroBody}>
              <div style={styles.heroTop}>
                <div>
                  <h1 style={styles.heroTitle}>{assignment.title}</h1>
                  <p style={styles.heroMeta}>by {assignment.createdBy?.name}</p>
                </div>
                <div style={styles.heroStats}>
                  {deadline && (
                    <div style={styles.heroStat}>
                      <span style={styles.heroStatValue}>{daysLeft > 0 ? daysLeft : 0}</span>
                      <span style={styles.heroStatLabel}>days left</span>
                    </div>
                  )}
                  <div style={styles.heroStat}>
                    <span style={styles.heroStatValue}>{reviews.length}</span>
                    <span style={styles.heroStatLabel}>reviews</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Tabs */}
          <div style={styles.tabs}>
            {TABS.map((t) => (
              <motion.button
                key={t.key}
                whileTap={{ scale: 0.97 }}
                onClick={() => setTab(t.key)}
                style={{ ...styles.tab, ...(tab === t.key ? styles.tabActive : {}) }}
              >
                <span style={styles.tabIcon}>{t.icon}</span>
                <span>{t.label}</span>
                {tab === t.key && (
                  <motion.div layoutId="tab-indicator" style={styles.tabIndicator} />
                )}
              </motion.button>
            ))}
          </div>

          {/* Tab content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
            >

              {/* ── Details ── */}
              {tab === 'details' && (
                <div style={styles.card}>
                  <h3 style={styles.cardTitle}>Assignment Description</h3>
                  <p style={styles.descText}>{assignment.description}</p>
                  {deadline && (
                    <div style={styles.infoBox}>
                      <span>📅</span>
                      <span>Deadline: <strong>{deadline.toLocaleString()}</strong></span>
                    </div>
                  )}
                </div>
              )}

              {/* ── Submit ── */}
              {tab === 'submit' && (
                <div style={styles.card}>
                  {submitted ? (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.92 }}
                      animate={{ opacity: 1, scale: 1 }}
                      style={styles.successBox}
                    >
                      <span style={{ fontSize: '2.5rem' }}>🎉</span>
                      <h3 style={{ color: 'var(--success)', fontWeight: 700 }}>Submission Received!</h3>
                      <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
                        Your work has been submitted for peer review.
                      </p>
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        className="btn btn-ghost"
                        style={{ marginTop: 8, fontSize: '0.85rem' }}
                        onClick={() => setTab('discussion')}
                      >
                        💬 Join the discussion
                      </motion.button>
                    </motion.div>
                  ) : (
                    <form onSubmit={handleSubmit} style={styles.form}>
                      <h3 style={styles.cardTitle}>Submit Your Work</h3>
                      <div style={styles.field}>
                        <label style={styles.label}>Your Submission</label>
                        <textarea
                          className="input"
                          placeholder="Paste your solution, GitHub link, or write your response here…"
                          value={submissionContent}
                          onChange={(e) => setSubmissionContent(e.target.value)}
                          rows={8}
                          style={{ resize: 'vertical' }}
                          required
                        />
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        <motion.button
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                          className="btn btn-primary"
                          type="submit"
                          disabled={submitting}
                        >
                          {submitting ? 'Submitting…' : '📤 Submit Assignment'}
                        </motion.button>
                      </div>
                    </form>
                  )}
                </div>
              )}

              {/* ── Reviews ── */}
              {tab === 'reviews' && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

                  {/* Write review form */}
                  <div style={styles.card}>
                    {reviewDone ? (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.92 }}
                        animate={{ opacity: 1, scale: 1 }}
                        style={styles.successBox}
                      >
                        <span style={{ fontSize: '2rem' }}>✅</span>
                        <h3 style={{ color: 'var(--success)', fontWeight: 700 }}>Review Submitted!</h3>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                          Your feedback has been recorded.
                        </p>
                      </motion.div>
                    ) : (
                      <form onSubmit={handleReview} style={styles.form}>
                        <h3 style={styles.cardTitle}>
                          Write a Review
                          {reviewId && <span className="badge badge-warning" style={{ marginLeft: 10 }}>Assigned</span>}
                        </h3>

                        {/* Star picker */}
                        <div style={styles.field}>
                          <label style={styles.label}>Rating</label>
                          <div style={styles.starPicker}>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <motion.button
                                key={star}
                                type="button"
                                whileHover={{ scale: 1.25 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => setReviewForm({ ...reviewForm, rating: star })}
                                style={styles.starBtn}
                              >
                                <svg width="28" height="28" viewBox="0 0 20 20">
                                  <polygon
                                    points="10,1 12.9,7 19.5,7.6 14.5,12 16.2,18.5 10,15 3.8,18.5 5.5,12 0.5,7.6 7.1,7"
                                    fill={star <= reviewForm.rating ? '#f7971e' : 'rgba(255,255,255,0.12)'}
                                    style={{ transition: 'fill 0.15s' }}
                                  />
                                </svg>
                              </motion.button>
                            ))}
                            <span style={styles.ratingText}>
                              {reviewForm.rating}/5 — {['', 'Poor', 'Fair', 'Good', 'Great', 'Excellent'][reviewForm.rating]}
                            </span>
                          </div>
                        </div>

                        <div style={styles.field}>
                          <label style={styles.label}>Comment</label>
                          <textarea
                            className="input"
                            placeholder="Provide constructive feedback…"
                            value={reviewForm.comment}
                            onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
                            rows={4}
                            style={{ resize: 'vertical' }}
                            required
                          />
                        </div>

                        {reviewError && (
                          <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            style={styles.errorBox}
                          >
                            {reviewError}
                          </motion.p>
                        )}

                        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                          <motion.button
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            className="btn btn-primary"
                            type="submit"
                            disabled={submittingReview}
                          >
                            {submittingReview ? 'Submitting…' : '⭐ Submit Review'}
                          </motion.button>
                        </div>
                      </form>
                    )}
                  </div>

                  {/* Review list */}
                  {reviews.length > 0 && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                      <p style={styles.listLabel}>
                        {reviews.length} Review{reviews.length !== 1 ? 's' : ''}
                      </p>
                      {reviews.map((r, i) => (
                        <motion.div
                          key={r.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.06 }}
                          style={styles.reviewCard}
                        >
                          <div style={styles.reviewTop}>
                            <div style={styles.reviewAvatar}>
                              {r.reviewer?.name?.[0]}
                            </div>
                            <div style={{ flex: 1 }}>
                              <p style={styles.reviewerName}>{r.reviewer?.name}</p>
                              <div style={{ display: 'flex', gap: 2, marginTop: 3 }}>
                                {[1,2,3,4,5].map((s) => (
                                  <svg key={s} width="13" height="13" viewBox="0 0 20 20">
                                    <polygon
                                      points="10,1 12.9,7 19.5,7.6 14.5,12 16.2,18.5 10,15 3.8,18.5 5.5,12 0.5,7.6 7.1,7"
                                      fill={s <= r.rating ? '#f7971e' : 'rgba(255,255,255,0.12)'}
                                    />
                                  </svg>
                                ))}
                                <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginLeft: 4 }}>
                                  {r.rating}/5
                                </span>
                              </div>
                            </div>
                          </div>
                          <p style={styles.reviewComment}>{r.comment}</p>
                        </motion.div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ── Discussion ── */}
              {tab === 'discussion' && (
                <CommentThread submissionId={threadSubmissionId} />
              )}

            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            style={styles.toast}
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

const styles = {
  layout:  { display: 'flex', flexDirection: 'column', minHeight: '100vh' },
  main:    { flex: 1, maxWidth: 860, margin: '0 auto', width: '100%', padding: '32px 24px', display: 'flex', flexDirection: 'column', gap: 22 },
  backBtn: { alignSelf: 'flex-start', padding: '8px 16px', fontSize: '0.875rem' },

  heroCard:      { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 'var(--radius-xl)', overflow: 'hidden', boxShadow: 'var(--shadow-card)' },
  heroAccent:    { height: 4, background: 'linear-gradient(90deg, #667eea, #764ba2, #38ef7d)' },
  heroBody:      { padding: '22px 26px' },
  heroTop:       { display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' },
  heroTitle:     { fontSize: '1.45rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 5 },
  heroMeta:      { fontSize: '0.875rem', color: 'var(--text-secondary)' },
  heroStats:     { display: 'flex', gap: 24 },
  heroStat:      { display: 'flex', flexDirection: 'column', alignItems: 'center' },
  heroStatValue: { fontSize: '1.5rem', fontWeight: 800, color: 'var(--accent-light)' },
  heroStatLabel: { fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.06em' },

  tabs: { display: 'flex', gap: 3, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 'var(--radius-md)', padding: 4 },
  tab: {
    position: 'relative', flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
    padding: '9px 6px', border: 'none', background: 'transparent',
    color: 'var(--text-secondary)', fontSize: '0.82rem', fontWeight: 500,
    cursor: 'pointer', borderRadius: 'var(--radius-sm)', fontFamily: 'var(--font)', transition: 'var(--transition)',
  },
  tabActive:    { background: 'rgba(102,126,234,0.15)', color: 'var(--text-primary)', fontWeight: 700 },
  tabIcon:      { fontSize: '0.9rem' },
  tabIndicator: { position: 'absolute', bottom: 3, left: '50%', transform: 'translateX(-50%)', width: 18, height: 2, background: 'var(--accent)', borderRadius: 2 },

  card:      { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 'var(--radius-lg)', padding: '22px 26px' },
  cardTitle: { fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: 14, display: 'flex', alignItems: 'center' },
  descText:  { fontSize: '0.95rem', color: 'var(--text-secondary)', lineHeight: 1.75 },
  infoBox:   { display: 'flex', alignItems: 'center', gap: 8, marginTop: 18, padding: '10px 14px', background: 'rgba(102,126,234,0.08)', border: '1px solid rgba(102,126,234,0.2)', borderRadius: 'var(--radius-sm)', fontSize: '0.875rem', color: 'var(--text-secondary)' },

  form:       { display: 'flex', flexDirection: 'column', gap: 16 },
  field:      { display: 'flex', flexDirection: 'column', gap: 8 },
  label:      { fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)' },
  successBox: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '36px', textAlign: 'center' },
  errorBox:   { fontSize: '0.85rem', color: 'var(--danger)', background: 'rgba(244,92,67,0.1)', border: '1px solid rgba(244,92,67,0.2)', borderRadius: 'var(--radius-sm)', padding: '8px 12px' },

  starPicker: { display: 'flex', alignItems: 'center', gap: 4 },
  starBtn:    { background: 'none', border: 'none', cursor: 'pointer', padding: 2, lineHeight: 0 },
  ratingText: { fontSize: '0.82rem', color: 'var(--text-secondary)', marginLeft: 8, fontWeight: 600 },

  listLabel:    { fontSize: '0.82rem', color: 'var(--text-muted)', fontWeight: 600 },
  reviewCard:   { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)', borderRadius: 'var(--radius-md)', padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 10 },
  reviewTop:    { display: 'flex', alignItems: 'center', gap: 10 },
  reviewAvatar: { width: 34, height: 34, borderRadius: '50%', background: 'linear-gradient(135deg, #667eea, #764ba2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.875rem', color: '#fff', flexShrink: 0 },
  reviewerName: { fontSize: '0.875rem', fontWeight: 700, color: 'var(--text-primary)' },
  reviewComment:{ fontSize: '0.875rem', color: 'var(--text-secondary)', lineHeight: 1.65 },

  toast: { position: 'fixed', bottom: 28, right: 28, zIndex: 999, background: 'rgba(56,239,125,0.15)', border: '1px solid rgba(56,239,125,0.3)', backdropFilter: 'blur(20px)', borderRadius: 'var(--radius-md)', padding: '12px 20px', color: 'var(--success)', fontWeight: 600, fontSize: '0.9rem', boxShadow: '0 8px 32px rgba(0,0,0,0.4)' },
}
