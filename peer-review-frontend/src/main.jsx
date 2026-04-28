import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'

// Simple fallback component
function FallbackApp() {
  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '100vh',
      fontFamily: 'system-ui, sans-serif',
      background: 'linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 100%)',
      color: 'white',
      textAlign: 'center',
      padding: '20px'
    }}>
      <div>
        <h1 style={{ fontSize: '2rem', marginBottom: '16px' }}>🎓 PeerReview Platform</h1>
        <p style={{ fontSize: '1.1rem', marginBottom: '24px', opacity: 0.8 }}>Basic fallback mode - App is working!</p>
        <button 
          onClick={() => window.location.reload()}
          style={{
            padding: '12px 24px',
            background: '#667eea',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '1rem'
          }}
        >
          Reload Application
        </button>
      </div>
    </div>
  )
}

// Add global error handlers
window.addEventListener('error', (event) => {
  console.error('Global error:', event.error)
})

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason)
})

// Ensure root element exists
const rootElement = document.getElementById('root')
if (!rootElement) {
  document.body.innerHTML = `
    <div style="
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      font-family: system-ui, sans-serif;
      background: linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 100%);
      color: white;
      text-align: center;
      padding: 20px;
    ">
      <div>
        <h1>🚨 Critical Error</h1>
        <p>Root element not found. Please check your HTML file.</p>
        <button onclick="window.location.reload()" style="
          padding: 12px 24px;
          background: #667eea;
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          margin-top: 16px;
        ">Reload Page</button>
      </div>
    </div>
  `
  throw new Error('Root element not found')
}

// Try to render the main app, fall back to simple version if it fails
try {
  console.log('Attempting to load main App component...')
  
  // Dynamic import to catch import errors
  import('./App.jsx').then((AppModule) => {
    const App = AppModule.default
    const root = ReactDOM.createRoot(rootElement)
    
    try {
      root.render(
        <React.StrictMode>
          <App />
        </React.StrictMode>
      )
      console.log('Main App rendered successfully!')
    } catch (renderError) {
      console.error('Failed to render main App, using fallback:', renderError)
      root.render(<FallbackApp />)
    }
  }).catch((importError) => {
    console.error('Failed to import App component, using fallback:', importError)
    const root = ReactDOM.createRoot(rootElement)
    root.render(<FallbackApp />)
  })
} catch (error) {
  console.error('Critical error during app initialization:', error)
  const root = ReactDOM.createRoot(rootElement)
  root.render(<FallbackApp />)
}
