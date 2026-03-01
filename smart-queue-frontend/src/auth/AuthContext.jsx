/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useState, useContext, useEffect } from 'react'
import { jwtDecode } from 'jwt-decode'
import API from '../api/endpoints'
import toast from 'react-hot-toast'

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (token) {
      try {
        const decoded = jwtDecode(token)
        // eslint-disable-next-line
        setUser({
          id: decoded.id,
          username: decoded.username,
          role: decoded.role.replace('ROLE_', ''),
        })
      } catch (error) {
        console.error('Initial token decode failed', error)
        localStorage.removeItem('token')
        setToken(null)
      }
    }
    setLoading(false)
  }, [token])

  const login = async (credentials) => {
    try {
      const response = await API.login(credentials)
      const { token, id, username, role } = response.data

      localStorage.setItem('token', token)
      setToken(token)
      setUser({ id, username, role })

      toast.success(`Welcome back, ${username}!`)
      return { success: true, role }
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Login failed' }
    }
  }

  const register = async (userData) => {
    try {
      const response = await API.register(userData)
      const { token, id, username, role } = response.data

      localStorage.setItem('token', token)
      setToken(token)
      setUser({ id, username, role })

      toast.success('Registration successful!')
      return { success: true, role }
    } catch (error) {
      return { success: false, error: error.response?.data?.message || 'Registration failed' }
    }
  }

  const logout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
    toast.success('Logged out successfully')
  }

  const value = {
    user,
    token,
    loading,
    login,
    register,
    logout,
    isAuthenticated: !!user,
    isAdmin: user?.role === 'ADMIN',
    isUser: user?.role === 'USER',
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}