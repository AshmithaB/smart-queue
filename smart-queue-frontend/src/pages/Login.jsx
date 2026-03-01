import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion'
import { FaUser, FaLock, FaTicketAlt } from 'react-icons/fa'
import toast from 'react-hot-toast'

const Login = () => {
  const [formData, setFormData] = useState({ username: '', password: '' })
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    const result = await login(formData)
    if (result.success) {
      navigate(result.role === 'ADMIN' ? '/admin' : '/user')
    } else {
      toast.error(result.error || 'Unable to login')
    }
    setLoading(false)
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem' }}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="premium-card"
        style={{ maxWidth: '400px', width: '100%' }}
      >
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <div className="premium-gradient" style={{ width: '80px', height: '80px', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
            <FaTicketAlt style={{ fontSize: '2rem', color: 'var(--premium-black)' }} />
          </div>
          <h2 style={{ fontSize: '2rem', fontWeight: 'bold' }}>
            <span className="gold-gradient" style={{ backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent' }}>Welcome</span>
            <span className="silver-gradient" style={{ backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent', marginLeft: '0.5rem' }}>Back</span>
          </h2>
          <p style={{ color: 'var(--gray-600)', marginTop: '0.5rem' }}>Sign in to your premium account</p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: 'var(--gray-700)' }}>
              <FaUser style={{ marginRight: '0.5rem', color: 'var(--gold)' }} />
              Username
            </label>
            <input
              type="text"
              value={formData.username}
              onChange={(e) => setFormData({ ...formData, username: e.target.value })}
              className="premium-input"
              placeholder="Enter your username"
              required
              disabled={loading}
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: 'var(--gray-700)' }}>
              <FaLock style={{ marginRight: '0.5rem', color: 'var(--gold)' }} />
              Password
            </label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="premium-input"
              placeholder="Enter your password"
              required
              disabled={loading}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="premium-button-gold"
            style={{ width: '100%' }}
          >
            {loading ? (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <div className="spinner spinner-sm" style={{ marginRight: '0.5rem' }}></div>
                Signing in...
              </div>
            ) : 'Sign In'}
          </button>

          <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--gray-600)' }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: 'var(--gold)', fontWeight: '600', textDecoration: 'none' }}>
              Register here
            </Link>
          </p>

          <div style={{ marginTop: '2rem', padding: '1rem', background: 'var(--silver-light)', borderRadius: '12px' }}>
            <p style={{ textAlign: 'center', fontSize: '0.875rem', color: 'var(--gray-600)' }}>
              <strong style={{ color: 'var(--gold)' }}>Demo:</strong> john / password123 (User) or admin / Admin@123 (Admin)
            </p>
          </div>
        </form>
      </motion.div>
    </div>
  )
}

export default Login