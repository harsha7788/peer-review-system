/**
 * Application-wide constants for the frontend.
 * Contains API endpoints, UI constants, and configuration values.
 */

// API Configuration
export const API_CONFIG = {
  BASE_URL: 'http://localhost:8080/api',
  TIMEOUT: 15000,
}

// API Endpoints
export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
  },
  USERS: {
    BASE: '/users',
    REGISTER: '/users/register',
  },
  ASSIGNMENTS: {
    BASE: '/assignments',
    BY_ID: (id) => `/assignments/${id}`,
  },
  SUBMISSIONS: {
    BASE: '/submissions',
    BY_ASSIGNMENT: (assignmentId) => `/submissions/assignment/${assignmentId}`,
    BY_STUDENT: (studentId) => `/submissions/student/${studentId}`,
  },
  REVIEWS: {
    BASE: '/reviews',
    BY_SUBMISSION: (submissionId) => `/reviews/submission/${submissionId}`,
    BY_REVIEWER: (reviewerId) => `/reviews/reviewer/${reviewerId}`,
    RECEIVED: (studentId) => `/reviews/received/${studentId}`,
    AVERAGE: (studentId) => `/reviews/average/${studentId}`,
  },
  REVIEW_ASSIGNMENTS: {
    BASE: '/review-assignments',
    ASSIGN: (assignmentId) => `/review-assignments/assign/${assignmentId}`,
    BY_ASSIGNMENT: (assignmentId) => `/review-assignments/assignment/${assignmentId}`,
    BY_REVIEWER: (studentId) => `/review-assignments/reviewer/${studentId}`,
  },
  ANALYTICS: {
    ADMIN: '/analytics/admin',
    STUDENT: (studentId) => `/analytics/student/${studentId}`,
  },
}

// UI Constants
export const UI_CONSTANTS = {
  RATING: {
    MIN: 1,
    MAX: 5,
    LABELS: ['', 'Needs Work', 'Fair', 'Good', 'Very Good', 'Excellent'],
  },
  ANIMATION: {
    DURATION: {
      FAST: 0.15,
      NORMAL: 0.25,
      SLOW: 0.35,
    },
    EASING: {
      DEFAULT: [0.4, 0, 0.2, 1],
      SPRING: [0.16, 1, 0.3, 1],
      BOUNCE: [0.68, -0.55, 0.265, 1.55],
    },
  },
  BREAKPOINTS: {
    MOBILE: 768,
    TABLET: 1024,
    DESKTOP: 1280,
  },
}

// User Roles
export const USER_ROLES = {
  STUDENT: 'STUDENT',
  INSTRUCTOR: 'INSTRUCTOR',
}

// Review Status
export const REVIEW_STATUS = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
}

// Local Storage Keys
export const STORAGE_KEYS = {
  USER: 'pr_user',
  THEME: 'pr_theme',
  PREFERENCES: 'pr_preferences',
}

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  UNAUTHORIZED: 'You are not authorized to perform this action.',
  VALIDATION_ERROR: 'Please check your input and try again.',
  GENERIC_ERROR: 'Something went wrong. Please try again.',
}

// Success Messages
export const SUCCESS_MESSAGES = {
  LOGIN_SUCCESS: 'Successfully logged in!',
  REGISTER_SUCCESS: 'Account created successfully!',
  REVIEW_SUBMITTED: 'Review submitted successfully!',
  ASSIGNMENT_CREATED: 'Assignment created successfully!',
}

// Chart Colors
export const CHART_COLORS = {
  PRIMARY: '#667eea',
  SUCCESS: '#10b981',
  WARNING: '#f59e0b',
  DANGER: '#ef4444',
  INFO: '#3b82f6',
  SECONDARY: '#6b7280',
}