import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useNavigate, useLocation } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { reviewService } from '../services/api'
import { useAuth } from '../App'

export default function ReviewPage() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  
  const ra = location.state?.ra

  const [rating, setRating] = useState(3)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  if (!ra) {
    return (
      <div className="page-wrapper">
        <Navbar />
        <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
          Review not found. Please select a review from your dashboard.
        </div>
      </div>
    )
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSubmitting(true)

    try {
      await reviewService.submit({
        rating,
        comment,
        reviewerId: user.id,
        submissionId: ra.submissionId,
      })
      setSubmitted(true)
    } catch (err) {
      setError(err.response?.data || 'Failed to submit review.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="page-wrapper">
      <div className="content-layer" style={s.layout}>
        <Navbar />
        <main style={s.main}>
          <motion.button
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            className="btn btn-ghost"
            style={s.backBtn}
            onClick={() => navigate('/dashboard')}
          >
            ← Back to Dashboard
          </motion.button>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={s.container}
          >
            <div style={s.submissionSection}>
              <h2 style={s.title}>{ra.assignmentTitle}</h2>
              <p style={s.studentName}>Submission by: <strong>{ra.submissionStudentName}</strong></p>
              
              <div style={s.contentBox}>
                {ra.submissionContent}
              </div>
            </div>

            <div style={s.reviewSection}>
              <AnimatePresence mode="wait">
                {submitted ? (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    style={s.successBox}
                  >
                    <span style={{ fontSize: '3rem' }}>✅</span>
                    <h3 style={{ color: 'var(--success)', marginTop: 10 }}>Review Submitted Successfully!</h3>
                    <p style={{ color: 'var(--text-secondary)', marginTop: 5 }}>Your feedback has been recorded.</p>
                    <button className="btn btn-primary" style={{ marginTop: 20 }} onClick={() => navigate('/dashboard')}>
                      Return to Dashboard
                    </button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="form"
                    onSubmit={handleSubmit}
                    style={s.form}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                  >
                    <h3 style={{ fontSize: '1.2rem', marginBottom: 15 }}>Your Review</h3>
                    
                    <div style={s.field}>
                      <label style={s.label}>Rating</label>
                      <div style={s.starPicker}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <motion.button
                            key={star}
                            type="button"
                            whileHover={{ scale: 1.25 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={() => setRating(star)}
                            style={s.starBtn}
                          >
                            <svg width="36" height="36" viewBox="0 0 20 20">
                              <polygon
                                points="10,1 12.9,7 19.5,7.6 14.5,12 16.2,18.5 10,15 3.8,18.5 5.5,12 0.5,7.6 7.1,7"
                                fill={star <= rating ? '#f7971e' : 'rgba(255,255,255,0.12)'}
                                style={{ transition: 'fill 0.15s' }}
                              />
                            </svg>
                          </motion.button>
                        ))}
                        <span style={s.ratingText}>
                          {rating}/5 — {['', 'Needs Work', 'Fair', 'Good', 'Very Good', 'Excellent'][rating]}
                        </span>
                      </div>
                    </div>

                    <div style={s.field}>
                      <label style={s.label}>Feedback Comment</label>
                      <textarea
                        className="input"
                        placeholder="Provide constructive feedback for the student..."
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        rows={5}
                        required
                        style={{ resize: 'vertical' }}
                      />
                    </div>

                    {error && (
                      <div style={s.errorBox}>{error}</div>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 10 }}>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        className="btn btn-primary"
                        type="submit"
                        disabled={submitting}
                      >
                        {submitting ? 'Submitting...' : 'Submit Review'}
                      </motion.button>
                    </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </main>
      </div>
    </div>
  )
}

const s = {
  layout: { display: 'flex', flexDirection: 'column', minHeight: '100vh' },
  main: { flex: 1, maxWidth: 800, margin: '0 auto', width: '100%', padding: '32px 24px', display: 'flex', flexDirection: 'column', gap: 20 },
  backBtn: { alignSelf: 'flex-start', padding: '8px 16px' },
  container: { background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.08)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' },
  submissionSection: { padding: '30px', borderBottom: '1px solid rgba(255,255,255,0.08)' },
  title: { fontSize: '1.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 5 },
  studentName: { color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: 20 },
  contentBox: { padding: '20px', background: 'rgba(0,0,0,0.2)', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255,255,255,0.05)', whiteSpace: 'pre-wrap', fontFamily: 'monospace', fontSize: '0.9rem', color: 'var(--text-primary)' },
  reviewSection: { padding: '30px', background: 'rgba(0,0,0,0.1)' },
  form: { display: 'flex', flexDirection: 'column', gap: 20 },
  field: { display: 'flex', flexDirection: 'column', gap: 10 },
  label: { fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-secondary)' },
  starPicker: { display: 'flex', alignItems: 'center', gap: 8 },
  starBtn: { background: 'none', border: 'none', cursor: 'pointer', padding: 0 },
  ratingText: { marginLeft: 15, fontSize: '0.9rem', color: 'var(--text-secondary)', fontWeight: 600 },
  successBox: { textAlign: 'center', padding: '40px 20px' },
  errorBox: { padding: '10px 15px', background: 'rgba(244,92,67,0.1)', color: 'var(--danger)', border: '1px solid rgba(244,92,67,0.3)', borderRadius: 'var(--radius-sm)', fontSize: '0.85rem' }
}
