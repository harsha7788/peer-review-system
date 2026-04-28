// Safe API service with comprehensive error handling
class SafeApiService {
  constructor() {
    this.baseURL = 'http://localhost:8080/api'
    this.timeout = 10000
  }

  // Safe token retrieval
  getToken() {
    try {
      const userData = localStorage.getItem('pr_user')
      if (!userData) return null
      
      const parsed = JSON.parse(userData)
      return parsed?.token || null
    } catch (error) {
      console.error('Token retrieval error:', error)
      return null
    }
  }

  // Safe API call wrapper
  async safeRequest(url, options = {}) {
    try {
      const token = this.getToken()
      const headers = {
        'Content-Type': 'application/json',
        ...options.headers
      }
      
      if (token) {
        headers.Authorization = `Bearer ${token}`
      }

      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), this.timeout)

      const response = await fetch(`${this.baseURL}${url}`, {
        ...options,
        headers,
        signal: controller.signal
      })

      clearTimeout(timeoutId)

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`)
      }

      const data = await response.json()
      return { success: true, data }
    } catch (error) {
      console.error('API request failed:', error)
      
      let errorMessage = 'Request failed'
      if (error.name === 'AbortError') {
        errorMessage = 'Request timeout'
      } else if (error.message.includes('Failed to fetch')) {
        errorMessage = 'Network error - server may be offline'
      } else {
        errorMessage = error.message
      }
      
      return { success: false, error: errorMessage }
    }
  }

  // Assignment API methods
  async getAssignments() {
    return this.safeRequest('/assignments')
  }

  async createAssignment(assignmentData) {
    return this.safeRequest('/assignments', {
      method: 'POST',
      body: JSON.stringify(assignmentData)
    })
  }

  // Auth API methods
  async login(credentials) {
    return this.safeRequest('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials)
    })
  }

  // Test connection
  async testConnection() {
    try {
      const response = await fetch(`${this.baseURL}/assignments`, {
        method: 'HEAD',
        signal: AbortSignal.timeout(5000)
      })
      return { success: true, status: response.status }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }
}

// Create singleton instance
const safeApiService = new SafeApiService()

export default safeApiService