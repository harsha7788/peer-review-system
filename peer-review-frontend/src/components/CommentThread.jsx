import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { commentService } from '../services/api'
import { useAuth } from '../App'

const MOCK_COMMENTS = [
  { id: 1, content: 'Has anyone figured out the best approach for the component composition pattern here?', user: { name: 'Alice M.' }, timestamp: new Date(Date.now() - 3 * 3600000).toISOString() },
  { id: 2, content: 'I used the compound component pattern — works really well for this use case. Check the React docs section on context.', user: { name: 'Bob K.' }, timestamp: new Date(Date.now() - 2 * 3600000).toISOString() },
  { id: 3, content: 'Good call Bob. I went with render props initially but switched to hooks. Much cleaner.', user: { name: 'Carol T.' }, timestamp: new Date(Date.now() - 1 * 3600000).toISOString() },
]

function timeAgo(isoString) {
  const diff = Math.floor((Date.now() - new Date(isoString)) / 1000)
  if (diff < 60)   return 'just now'
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
  return `${Math.floor(diff / 86400)}d ago`
}

// Deterministic avatar color from name
function avatarColor(name = '') {
  const colors = [
    ['#667eea', '#764ba2'],
    ['#11998e', '#38ef7d'],
    ['#f7971e', '#ffd200'],
    ['#eb3349', '#f45c43'],
    ['#a78bfa', '#667eea'],
    ['#38ef7d', '#11998e'],
  ]
  const idx = name.charCodeAt(0) % colors.length
  return `linear-gradient(135deg, ${colors[idx][0]}, ${colors[idx][1]})`
}

export default function CommentThread({ submissionId }) {
  const { user } = useAuth()
  const [comments, setComments]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [text, setText]           = useState('')
  const [posting, setPosting]     = useState(false)
  const [error, setError]         = useState('')
  const bottomRef                 = useRef(null)

  useEffect(() => {
    if (!submissionId) { setLoading(false); return }
    commentService.getBySubmission(submissionId)
      .then((res) => setComments(res.data?.length ? res.data : MOCK_COMMENTS))
      .catch(() => setComments(MOCK_COMMENTS))
      .finally(() => setLoading(false))
  }, [submissionId])

  // Scroll to bottom when new comment arrives
  useEffect(() => {
    if (comments.length) bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [comments.length])

  const handlePost = async (e) => {
    e.preventDefault()
    if (!text.trim()) return
    setError('')
    setPosting(true)
    const optimistic = {
      id: Date.now(),
      content: text.trim(),
      user: { name: user?.name ?? 'You' },
      timestamp: new Date().toISOString(),
      optimistic: true,
    }
    setComments((prev) => [...prev, optimistic])
    setText('')
    try {
      const res = await commentService.add({
        content: text.trim(),
        userId: user?.id,
        submissionId,
      })
      // Replace optimistic entry with real one from server
      setComments((prev) => prev.map((c) => c.id === optimistic.id ? res.data : c))
    } catch (err) {
      // Roll back optimistic entry and show error
      setComments((prev) => prev.filter((c) => c.id !== optimistic.id))
      setError(err.response?.data ?? 'Failed to post comment. Please try again.')
    } finally {
      setPosting(false)
    }
  }

  const handleKeyDown = (e) => {
    // Cmd/Ctrl + Enter submits
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') handlePost(e)
  }

  return (
    <div style={s.wrap}>
      {/* Header */}
      <div style={s.header}>
        <span style={s.headerTitle}>💬 Discussion</span>
        <span style={s.headerCount}>
          {loading ? '…' : `${comments.length} comment${comments.length !== 1 ? 's' : ''}`}
        </span>
      </div>

      {/* Thread */}
      <div style={s.thread}>
        {loading ? (
          <LoadingBubbles />
        ) : comments.length === 0 ? (
          <div style={s.empty}>
            <span style={{ fontSize: '1.8rem' }}>🗨️</span>
            <p style={s.emptyText}>No comments yet. Start the discussion!</p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {comments.map((c, i) => {
              const isOwn = c.user?.name === user?.name
              return (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 10, scale: 0.97 }}
                  animate={{ opacity: c.optimistic ? 0.65 : 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.25, delay: i < 3 ? i * 0.05 : 0 }}
                  style={{ ...s.bubble, ...(isOwn ? s.bubbleOwn : s.bubbleOther) }}
                >
                  {/* Avatar + meta */}
                  <div style={{ ...s.bubbleHeader, flexDirection: isOwn ? 'row-reverse' : 'row' }}>
                    <div style={{ ...s.avatar, background: avatarColor(c.user?.name) }}>
                      {c.user?.name?.[0]?.toUpperCase() ?? '?'}
                    </div>
                    <div style={{ ...s.meta, alignItems: isOwn ? 'flex-end' : 'flex-start' }}>
                      <span style={s.metaName}>
                        {isOwn ? 'You' : c.user?.name}
                      </span>
                      <span style={s.metaTime}>{timeAgo(c.timestamp)}</span>
                    </div>
                  </div>

                  {/* Bubble body */}
                  <div style={{ ...s.bubbleBody, ...(isOwn ? s.bubbleBodyOwn : s.bubbleBodyOther) }}>
                    <p style={s.bubbleText}>{c.content}</p>
                  </div>
                </motion.div>
              )
            })}
          </AnimatePresence>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Composer */}
      <form onSubmit={handlePost} style={s.composer}>
        <div style={s.composerAvatar} >
          <div style={{ ...s.avatar, background: avatarColor(user?.name), width: 34, height: 34, fontSize: '0.85rem' }}>
            {user?.name?.[0]?.toUpperCase() ?? 'U'}
          </div>
        </div>
        <div style={s.composerRight}>
          <div style={s.inputWrap}>
            <textarea
              className="input"
              placeholder="Write a comment… (Ctrl+Enter to send)"
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={2}
              style={s.textarea}
              disabled={posting}
            />
            <AnimatePresence>
              {error && (
                <motion.p
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  style={s.errorText}
                >
                  {error}
                </motion.p>
              )}
            </AnimatePresence>
          </div>
          <div style={s.composerFooter}>
            <span style={s.hint}>Ctrl+Enter to send</span>
            <motion.button
              whileHover={{ scale: text.trim() ? 1.04 : 1 }}
              whileTap={{ scale: 0.97 }}
              className="btn btn-primary"
              type="submit"
              disabled={posting || !text.trim()}
              style={s.sendBtn}
            >
              {posting ? (
                <motion.span
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 0.7, ease: 'linear' }}
                  style={{ display: 'inline-block' }}
                >
                  ◌
                </motion.span>
              ) : (
                <>Send ↑</>
              )}
            </motion.button>
          </div>
        </div>
      </form>
    </div>
  )
}

function LoadingBubbles() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: '8px 0' }}>
      {[80, 55, 70].map((w, i) => (
        <motion.div
          key={i}
          animate={{ opacity: [0.3, 0.6, 0.3] }}
          transition={{ repeat: Infinity, duration: 1.5, delay: i * 0.2 }}
          style={{
            height: 52, width: `${w}%`,
            alignSelf: i % 2 === 0 ? 'flex-start' : 'flex-end',
            borderRadius: 14,
            background: 'rgba(255,255,255,0.06)',
          }}
        />
      ))}
    </div>
  )
}

const s = {
  wrap: {
    display: 'flex', flexDirection: 'column',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: 'var(--radius-lg)',
    overflow: 'hidden',
  },

  header: {
    display: 'flex', alignItems: 'center', justifyContent: 'space-between',
    padding: '14px 20px',
    borderBottom: '1px solid rgba(255,255,255,0.07)',
    background: 'rgba(255,255,255,0.02)',
  },
  headerTitle: { fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' },
  headerCount: { fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500 },

  thread: {
    display: 'flex', flexDirection: 'column', gap: 16,
    padding: '20px',
    maxHeight: 420,
    overflowY: 'auto',
    minHeight: 120,
  },

  empty: {
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    gap: 8, padding: '32px 0', color: 'var(--text-muted)',
  },
  emptyText: { fontSize: '0.875rem' },

  bubble: { display: 'flex', flexDirection: 'column', gap: 6, maxWidth: '80%' },
  bubbleOwn:   { alignSelf: 'flex-end' },
  bubbleOther: { alignSelf: 'flex-start' },

  bubbleHeader: { display: 'flex', alignItems: 'center', gap: 8 },
  avatar: {
    width: 30, height: 30, borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontWeight: 700, fontSize: '0.78rem', color: '#fff', flexShrink: 0,
  },
  meta: { display: 'flex', flexDirection: 'column', gap: 1 },
  metaName: { fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-primary)' },
  metaTime: { fontSize: '0.68rem', color: 'var(--text-muted)' },

  bubbleBody: {
    padding: '10px 14px',
    borderRadius: 14,
    maxWidth: '100%',
  },
  bubbleBodyOwn: {
    background: 'rgba(102,126,234,0.18)',
    border: '1px solid rgba(102,126,234,0.3)',
    borderTopRightRadius: 4,
  },
  bubbleBodyOther: {
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderTopLeftRadius: 4,
  },
  bubbleText: {
    fontSize: '0.875rem', color: 'var(--text-primary)',
    lineHeight: 1.6, whiteSpace: 'pre-wrap', wordBreak: 'break-word',
  },

  composer: {
    display: 'flex', gap: 12, alignItems: 'flex-start',
    padding: '16px 20px',
    borderTop: '1px solid rgba(255,255,255,0.07)',
    background: 'rgba(255,255,255,0.02)',
  },
  composerAvatar: { paddingTop: 4, flexShrink: 0 },
  composerRight:  { flex: 1, display: 'flex', flexDirection: 'column', gap: 8 },
  inputWrap:      { display: 'flex', flexDirection: 'column', gap: 6 },
  textarea: {
    resize: 'none',
    fontSize: '0.875rem',
    padding: '10px 14px',
    lineHeight: 1.55,
    borderRadius: 'var(--radius-md)',
  },
  errorText: {
    fontSize: '0.78rem', color: 'var(--danger)',
    background: 'rgba(244,92,67,0.08)',
    border: '1px solid rgba(244,92,67,0.2)',
    borderRadius: 'var(--radius-sm)',
    padding: '6px 10px',
  },
  composerFooter: { display: 'flex', alignItems: 'center', justifyContent: 'space-between' },
  hint:    { fontSize: '0.72rem', color: 'var(--text-muted)' },
  sendBtn: { padding: '7px 18px', fontSize: '0.82rem', minWidth: 80 },
}
