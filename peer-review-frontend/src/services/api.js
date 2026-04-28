import axios from 'axios'
import { API_CONFIG, API_ENDPOINTS, STORAGE_KEYS } from '../constants'
import { userSession } from '../utils'

/**
 * Axios instance with base configuration
 */
const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: { 
    'Content-Type': 'application/json' 
  },
})

/**
 * Request interceptor to add JWT token to all requests
 */
api.interceptors.request.use(
  (config) => {
    // Get token from localStorage first, fallback to userSession
    const token = localStorage.getItem('token') || userSession.get()?.token
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
      console.log(`API Request: ${config.method?.toUpperCase()} ${config.url} [WITH TOKEN]`)
    } else {
      console.warn(`API Request: ${config.method?.toUpperCase()} ${config.url} [NO TOKEN]`)
    }
    
    return config
  },
  (error) => {
    console.error('Request interceptor error:', error)
    return Promise.reject(error)
  }
)

/**
 * Response interceptor to handle authentication errors and provide detailed error info
 */
api.interceptors.response.use(
  (response) => {
    console.log(`API Success: ${response.config.method?.toUpperCase()} ${response.config.url} [${response.status}]`)
    return response
  },
  (error) => {
    const { config, response } = error
    
    console.error('API Error:', {
      url: config?.url,
      method: config?.method?.toUpperCase(),
      status: response?.status,
      data: response?.data
    })
    
    // Handle authentication errors — but never redirect on auth endpoints themselves
    const isAuthEndpoint = config?.url?.startsWith('/auth/')
    if (!isAuthEndpoint && (response?.status === 401 || response?.status === 403)) {
      console.warn('Authentication failed - clearing session')
      localStorage.removeItem('token')
      userSession.clear()
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }
    
    return Promise.reject(error)
  }
)

/**
 * Authentication service
 */
export const authService = {
  login: (credentials) => api.post(API_ENDPOINTS.AUTH.LOGIN, credentials),
  register: (userData) => api.post(API_ENDPOINTS.AUTH.REGISTER, userData),
}

/**
 * User management service
 */
export const userService = {
  register: (userData) => api.post(API_ENDPOINTS.USERS.REGISTER, userData),
}

/**
 * Assignment service
 */
export const assignmentService = {
  create: (assignmentData) => api.post(API_ENDPOINTS.ASSIGNMENTS.BASE, assignmentData),
  getAll: () => api.get(API_ENDPOINTS.ASSIGNMENTS.BASE),
  getById: (id) => api.get(API_ENDPOINTS.ASSIGNMENTS.BY_ID(id)),
}

/**
 * Submission service
 */
export const submissionService = {
  create: (submissionData) => api.post(API_ENDPOINTS.SUBMISSIONS.BASE, submissionData),
  getByAssignment: (assignmentId) => api.get(API_ENDPOINTS.SUBMISSIONS.BY_ASSIGNMENT(assignmentId)),
  getByStudent: (studentId) => api.get(API_ENDPOINTS.SUBMISSIONS.BY_STUDENT(studentId)),
}

/**
 * Review service
 */
export const reviewService = {
  submit: (reviewData) => api.post(API_ENDPOINTS.REVIEWS.BASE, reviewData),
  getBySubmission: (submissionId) => api.get(API_ENDPOINTS.REVIEWS.BY_SUBMISSION(submissionId)),
  getByReviewer: (reviewerId) => api.get(API_ENDPOINTS.REVIEWS.BY_REVIEWER(reviewerId)),
  getAssigned: (studentId) => api.get(API_ENDPOINTS.REVIEW_ASSIGNMENTS.BY_REVIEWER(studentId)),
  getReceived: (studentId) => api.get(API_ENDPOINTS.REVIEWS.RECEIVED(studentId)),
  getAverageRatings: (studentId) => api.get(API_ENDPOINTS.REVIEWS.AVERAGE(studentId)),
}

/**
 * Review assignment service
 */
export const reviewAssignmentService = {
  assign: (assignmentId) => api.post(API_ENDPOINTS.REVIEW_ASSIGNMENTS.ASSIGN(assignmentId)),
  getByAssignment: (assignmentId) => api.get(API_ENDPOINTS.REVIEW_ASSIGNMENTS.BY_ASSIGNMENT(assignmentId)),
  getByReviewer: (studentId) => api.get(API_ENDPOINTS.REVIEW_ASSIGNMENTS.BY_REVIEWER(studentId)),
}

/**
 * Analytics service
 */
export const analyticsService = {
  getAdminAnalytics: () => api.get(API_ENDPOINTS.ANALYTICS.ADMIN),
  getStudentAnalytics: (studentId) => api.get(API_ENDPOINTS.ANALYTICS.STUDENT(studentId)),
}

/**
 * Comment service
 */
export const commentService = {
  add: (commentData) => api.post('/comments', commentData),
  getBySubmission: (submissionId) => api.get(`/comments/${submissionId}`),
}

export default api
