import { createContext, useContext, useState, useEffect } from 'react'
import { userSession } from '../utils'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Check for existing session on app load
    const savedUser = userSession.get()
    if (savedUser && savedUser.token) {
      setUser(savedUser)
    }
    setLoading(false)
  }, [])

  const login = (userData) => {
    // Save token to localStorage
    localStorage.setItem('token', userData.token)
    
    // Save user data
    userSession.set(userData)
    setUser(userData)
  }

  const logout = () => {
    // Clear localStorage
    localStorage.removeItem('token')
    userSession.clear()
    setUser(null)
    
    // Redirect to login
    window.location.href = '/login'
  }

  const isAuthenticated = () => {
    return user && user.token && localStorage.getItem('token')
  }

  const value = {
    user,
    login,
    logout,
    isAuthenticated,
    loading
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}