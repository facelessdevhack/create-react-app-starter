import axios from 'axios'

// Base API configuration
const API_BASE_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:5000/api'

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add request interceptor to include auth token
apiClient.interceptors.request.use(
  config => {
    const token = localStorage.getItem('authToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// Add response interceptor to handle auth errors
apiClient.interceptors.response.use(
  response => response,
  error => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem('authToken')
      localStorage.removeItem('isAuthenticated')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// Authentication service
export const authService = {
  // Login function
  async login (credentials) {
    try {
      // TODO: Replace with actual API endpoint
      // const response = await apiClient.post('/auth/login', credentials)

      // For demo purposes, simulate API response
      if (
        credentials.username === 'admin' &&
        credentials.password === 'password'
      ) {
        const mockResponse = {
          data: {
            token: 'demo-jwt-token-' + Date.now(),
            user: {
              id: 1,
              username: credentials.username,
              email: 'admin@platiindia.com',
              role: 'admin',
              firstName: 'Admin',
              lastName: 'User'
            }
          }
        }

        // Store token
        localStorage.setItem('authToken', mockResponse.data.token)

        return mockResponse.data
      } else {
        throw new Error('Invalid credentials')
      }
    } catch (error) {
      console.error('Login error:', error)
      throw error
    }
  },

  // Logout function
  async logout () {
    try {
      // TODO: Call logout endpoint to invalidate token on server
      // await apiClient.post('/auth/logout')

      // Clear local storage
      localStorage.removeItem('authToken')
      localStorage.removeItem('isAuthenticated')
      localStorage.removeItem('user')

      return true
    } catch (error) {
      console.error('Logout error:', error)
      // Even if API call fails, clear local storage
      localStorage.removeItem('authToken')
      localStorage.removeItem('isAuthenticated')
      localStorage.removeItem('user')
      throw error
    }
  },

  // Verify token function
  async verifyToken () {
    try {
      const token = localStorage.getItem('authToken')
      if (!token) {
        return false
      }

      // TODO: Replace with actual token verification endpoint
      // const response = await apiClient.get('/auth/verify')
      // return response.data.valid

      // For demo purposes, always return true if token exists
      return true
    } catch (error) {
      console.error('Token verification error:', error)
      return false
    }
  },

  // Get current user function
  async getCurrentUser () {
    try {
      // TODO: Replace with actual user profile endpoint
      // const response = await apiClient.get('/auth/me')
      // return response.data

      // For demo purposes, return stored user data
      const userData = localStorage.getItem('user')
      return userData ? JSON.parse(userData) : null
    } catch (error) {
      console.error('Get current user error:', error)
      throw error
    }
  },

  // Refresh token function (for future use)
  async refreshToken () {
    try {
      // TODO: Implement token refresh logic
      // const response = await apiClient.post('/auth/refresh')
      // const newToken = response.data.token
      // localStorage.setItem('authToken', newToken)
      // return newToken

      return localStorage.getItem('authToken')
    } catch (error) {
      console.error('Token refresh error:', error)
      throw error
    }
  }
}

export default authService
