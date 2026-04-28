import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { authService } from '../services/api'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'STUDENT' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!form.name.trim())        return setError('Full name is required')
    if (!form.email.trim())       return setError('Email is required')
    if (form.password.length < 8) return setError('Password must be at least 8 characters')

    setLoading(true)

    const payload = {
      name:     form.name.trim(),
      email:    form.email.trim().toLowerCase(),
      password: form.password,
      role:     form.role,
    }

    console.log('[Register] Sending POST /api/auth/register', { ...payload, password: '***' })

    try {
      const response = await authService.register(payload)
      console.log('[Register] Success:', response.data)
      setSuccess(true)
      setTimeout(() => navigate('/login'), 2000)
    } catch (err) {
      const status = err.response?.status
      const msg = err.response?.data?.message
               || err.response?.data?.error
               || err.message
               || 'Registration failed. Please try again.'
      console.error('[Register] Error:', { status, msg, data: err.response?.data })
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  const roles = [
    { value: 'STUDENT', label: 'Student',    icon: 'S' },
    { value: 'ADMIN',   label: 'Instructor', icon: 'I' },
  ]

  return (
    <div className="page-wrapper" style={s.wrapper}>
      <div className="content-layer" style={s.center}>
        <div className="glass-strong page-enter" style={s.card}>

          <div style={s.cardHeader}>
            <div style={s.logo}>P</div>
            <h1 style={s.title}>Create account</h1>
            <p style={s.subtitle}>Join the PeerReview platform</p>
          </div>

          {success ? (
            <div style={s.successBox}>
              <p style={s.successTitle}>Account created!</p>
              <p style={s.successSub}>Redirecting to login...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={s.form} noValidate>

              <div style={s.field}>
                <label style={s.label}>Full Name</label>
                <input
                  className="input"
                  name="name"
                  placeholder="Jane Doe"
                  value={form.name}
                  onChange={handleChange}
                  autoComplete="name"
                />
              </div>

              <div style={s.field}>
                <label style={s.label}>Email</label>
                <input
                  className="input"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                />
              </div>

              <div style={s.field}>
                <label style={s.label}>Password</label>
                <input
                  className="input"
                  type="password"
                  name="password"
                  placeholder="Min. 8 characters"
                  value={form.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                />
              </div>

              <div style={s.field}>
                <label style={s.label}>Role</label>
                <div style={s.roleGroup}>
                  {roles.map(({ value, label }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => setForm(prev => ({ ...prev, role: value }))}
                      style={{ ...s.roleBtn, ...(form.role === value ? s.roleBtnActive : {}) }}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {error && (
                <div style={s.errorBox}>
                  {error}
                </div>
              )}

              <button
                className="btn btn-primary"
                type="submit"
                disabled={loading}
                style={s.submitBtn}
              >
                {loading
                  ? <><div className="loading-spinner" /> Creating account...</>
                  : 'Create Account'
                }
              </button>
            </form>
          )}

          <p style={s.footer}>
            Already have an account?{' '}
            <Link to="/login" style={s.link}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

const s = {
  wrapper:       { display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '100vh' },
  center:        { width: '100%', display: 'flex', justifyContent: 'center', padding: '24px 16px' },
  card:          { width: '100%', maxWidth: 440, padding: '44px 38px', borderRadius: 'var(--radius-2xl)', boxShadow: 'var(--shadow-xl)' },
  cardHeader:    { textAlign: 'center', marginBottom: 28 },
  logo:          { width: 52, height: 52, borderRadius: 16, background: 'var(--gradient-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: '1.4rem', color: '#fff', margin: '0 auto 16px', boxShadow: 'var(--shadow-glow)' },
  title:         { fontSize: '1.6rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 6 },
  subtitle:      { fontSize: '0.9rem', color: 'var(--text-secondary)' },
  form:          { display: 'flex', flexDirection: 'column', gap: 16 },
  field:         { display: 'flex', flexDirection: 'column', gap: 6 },
  label:         { fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-secondary)', letterSpacing: '0.02em' },
  roleGroup:     { display: 'flex', gap: 10 },
  roleBtn:       { flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, padding: '11px', borderRadius: 'var(--radius-md)', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.10)', color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: 500, cursor: 'pointer', fontFamily: 'var(--font)', transition: 'var(--transition)' },
  roleBtnActive: { background: 'rgba(102,126,234,0.15)', border: '1px solid rgba(102,126,234,0.40)', color: 'var(--text-primary)', fontWeight: 600 },
  errorBox:      { display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'rgba(239,68,68,0.10)', border: '1px solid rgba(239,68,68,0.22)', color: 'var(--danger-light)', fontSize: '0.875rem' },
  submitBtn:     { width: '100%', padding: '13px', fontSize: '0.95rem', marginTop: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 },
  successBox:    { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10, padding: '32px 16px', textAlign: 'center' },
  successTitle:  { fontSize: '1.1rem', fontWeight: 700, color: 'var(--success-light)' },
  successSub:    { fontSize: '0.875rem', color: 'var(--text-secondary)' },
  footer:        { textAlign: 'center', marginTop: 22, fontSize: '0.875rem', color: 'var(--text-secondary)' },
  link:          { color: 'var(--accent-light)', fontWeight: 600, textDecoration: 'none' },
}
