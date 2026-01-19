import axios from 'axios'

// Get API URL from environment variable or use relative path for dev
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add token to requests if available
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only redirect to login if:
    // 1. It's a 401 error
    // 2. User is NOT already on the login page (to avoid infinite reload)
    // 3. User was previously authenticated (has token)
    const isLoginPage = window.location.pathname === '/login' || window.location.pathname === '/'
    const hasToken = localStorage.getItem('token')
    
    if (error.response?.status === 401 && !isLoginPage && hasToken) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export const authService = {
  async loginStudent(nis, password) {
    const response = await api.post('/auth/student/login', { nis, password })
    return response.data
  },

  async loginAdmin(username, password) {
    const response = await api.post('/auth/admin/login', { username, password })
    return response.data
  },

  async changePassword(oldPassword, newPassword) {
    const response = await api.post('/auth/change-password', {
      old_password: oldPassword,
      new_password: newPassword
    })
    return response.data
  },

  logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
  },

  getUser() {
    const user = localStorage.getItem('user')
    return user ? JSON.parse(user) : null
  },

  getToken() {
    return localStorage.getItem('token')
  },

  isAuthenticated() {
    return !!localStorage.getItem('token')
  },

  saveAuth(data) {
    localStorage.setItem('token', data.token)
    localStorage.setItem('user', JSON.stringify(data.user))
    localStorage.setItem('mustChangePassword', data.must_change_password)
  },

  mustChangePassword() {
    return localStorage.getItem('mustChangePassword') === 'true'
  },

  clearMustChangePassword() {
    localStorage.setItem('mustChangePassword', 'false')
  }
}

export default api

