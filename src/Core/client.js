import axios from 'axios'

// Create a new client
const client = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Request interceptor to add authentication token
client.interceptors.request.use(
  config => {
    // Get token from localStorage or sessionStorage
    const token =
      localStorage.getItem('dealer_token') ||
      sessionStorage.getItem('dealer_token')

    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }

    return config
  },
  error => {
    return Promise.reject(error)
  }
)

// Response interceptor to handle token expiration
client.interceptors.response.use(
  response => {
    return response
  },
  error => {
    // Handle 401 Unauthorized responses
    if (error.response && error.response.status === 401) {
      // Token has expired or is invalid
      console.log('Authentication token expired or invalid')

      // Clear authentication data
      // localStorage.removeItem('dealer_token')
      // localStorage.removeItem('dealer_info')
      // sessionStorage.removeItem('dealer_token')
      // sessionStorage.removeItem('dealer_info')

      // Redirect to login page
      if (window.location.pathname !== '/login') {
        window.location.href = '/login'
      }
    }

    return Promise.reject(error)
  }
)

export { client }
