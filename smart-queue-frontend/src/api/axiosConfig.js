import axios from 'axios'
import toast from 'react-hot-toast'

// Hardcode the URL temporarily to test
const API_BASE_URL = 'http://localhost:8080'

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
})

// Request interceptor
axiosInstance.interceptors.request.use(
  (config) => {
    console.log('Making request to:', config.baseURL + config.url);
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor
axiosInstance.interceptors.response.use(
  (response) => {
    console.log('Response received:', response.status);
    return response
  },
  (error) => {
    console.error('API Error Details:', {
      message: error.message,
      code: error.code,
      config: error.config,
      response: error.response
    });
    
    if (error.code === 'ECONNABORTED') {
      toast.error('Request timeout. Backend not responding.')
    } else if (!error.response) {
      toast.error('Cannot connect to server. Make sure backend is running on port 8080')
    } else if (error.response?.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
      toast.error('Session expired. Please login again.')
    } else if (error.response?.status === 403) {
      toast.error('Access denied. Insufficient permissions.')
    } else if (error.response?.status === 409) {
      toast.error(error.response.data.message || 'Duplicate entry')
    } else if (error.response?.status === 400) {
      const validationErrors = error.response.data.validationErrors
      if (validationErrors) {
        Object.values(validationErrors).forEach(msg => toast.error(msg))
      } else {
        toast.error(error.response.data.message || 'Bad request')
      }
    }
    return Promise.reject(error)
  }
)

export default axiosInstance