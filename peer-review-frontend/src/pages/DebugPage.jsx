import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useAuth } from '../App'
import { userSession } from '../utils'
import jwtDebugger from '../utils/jwtDebugger'

export default function DebugPage() {
  const { user } = useAuth()
  const [debugInfo, setDebugInfo] = useState({})
  const [apiTest, setApiTest] = useState({ status: 'idle', result: null })

  useEffect(() => {
    collectDebugInfo()
  }, [])

  const collectDebugInfo = () => {
    const info = {
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href,
      localStorage: {
        hasUserData: !!localStorage.getItem('pr_user'),
        userDataValid: !!userSession.get(),
      },
      authContext: {
        user: user ? { email: user.email, role: user.role, hasToken: !!user.token } : null,
      },
      jwt: jwtDebugger ? jwtDebugger.getCurrentTokenInfo() : { error: 'JWT debugger not available' },
      environment: {
        nodeEnv: process.env.NODE_ENV,
        reactVersion: React.version,
      },
      errors: {
        jsErrors: window.jsErrors || [],
        consoleErrors: window.consoleErrors || [],
      }
    }
    setDebugInfo(info)
  }

  const testApiConnection = async () => {
    setApiTest({ status: 'testing', result: null })
    
    try {
      const response = await fetch('http://localhost:8080/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'test', password: 'test' })
      })
      
      setApiTest({
        status: 'completed',
        result: {
          success: true,
          status: response.status,
          message: `API is reachable (${response.status})`
        }
      })
    } catch (error) {
      setApiTest({
        status: 'completed',
        result: {
          success: false,
          error: error.message,
          message: 'API connection failed'
        }
      })
    }
  }

  return (
    <div className="page-wrapper" style={styles.wrapper}>
      <div className="content-layer" style={styles.container}>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          style={styles.header}
        >
          <h1 style={styles.title}>🔧 Debug Information</h1>
          <p style={styles.subtitle}>Application diagnostics and troubleshooting</p>
        </motion.div>

        <div style={styles.grid}>
          {/* User Info */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="glass"
            style={styles.card}
          >
            <h3 style={styles.cardTitle}>👤 User Information</h3>
            <pre style={styles.code}>
              {JSON.stringify(debugInfo.authContext, null, 2)}
            </pre>
          </motion.div>

          {/* JWT Info */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="glass"
            style={styles.card}
          >
            <h3 style={styles.cardTitle}>🔑 JWT Token</h3>
            <pre style={styles.code}>
              {JSON.stringify(debugInfo.jwt, null, 2)}
            </pre>
          </motion.div>

          {/* Storage Info */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="glass"
            style={styles.card}
          >
            <h3 style={styles.cardTitle}>💾 Local Storage</h3>
            <pre style={styles.code}>
              {JSON.stringify(debugInfo.localStorage, null, 2)}
            </pre>
          </motion.div>

          {/* API Test */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="glass"
            style={styles.card}
          >
            <h3 style={styles.cardTitle}>🌐 API Connection</h3>
            <button 
              className="btn btn-primary" 
              onClick={testApiConnection}
              disabled={apiTest.status === 'testing'}
              style={{ marginBottom: '16px' }}
            >
              {apiTest.status === 'testing' ? 'Testing...' : 'Test API'}
            </button>
            {apiTest.result && (
              <pre style={styles.code}>
                {JSON.stringify(apiTest.result, null, 2)}
              </pre>
            )}
          </motion.div>

          {/* Environment */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="glass"
            style={{ ...styles.card, gridColumn: '1 / -1' }}
          >
            <h3 style={styles.cardTitle}>⚙️ Environment</h3>
            <pre style={styles.code}>
              {JSON.stringify(debugInfo.environment, null, 2)}
            </pre>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          style={styles.actions}
        >
          <button className="btn btn-ghost" onClick={collectDebugInfo}>
            🔄 Refresh Info
          </button>
          <button 
            className="btn btn-ghost" 
            onClick={() => console.log('Debug Info:', debugInfo)}
          >
            📋 Log to Console
          </button>
          <button 
            className="btn btn-primary" 
            onClick={() => window.location.href = '/'}
          >
            🏠 Go Home
          </button>
        </motion.div>
      </div>
    </div>
  )
}

const styles = {
  wrapper: {
    minHeight: '100vh',
    padding: '24px',
  },
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
  },
  header: {
    textAlign: 'center',
    marginBottom: '32px',
  },
  title: {
    fontSize: '2rem',
    fontWeight: 800,
    color: 'var(--text-primary)',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '1rem',
    color: 'var(--text-secondary)',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '24px',
    marginBottom: '32px',
  },
  card: {
    padding: '24px',
    borderRadius: 'var(--radius-lg)',
  },
  cardTitle: {
    fontSize: '1.1rem',
    fontWeight: 700,
    color: 'var(--text-primary)',
    marginBottom: '16px',
  },
  code: {
    fontSize: '0.8rem',
    color: 'var(--text-secondary)',
    background: 'rgba(0, 0, 0, 0.2)',
    padding: '12px',
    borderRadius: 'var(--radius-md)',
    overflow: 'auto',
    maxHeight: '200px',
    whiteSpace: 'pre-wrap',
  },
  actions: {
    display: 'flex',
    gap: '12px',
    justifyContent: 'center',
    flexWrap: 'wrap',
  },
}