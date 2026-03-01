import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion'
import { FaUser, FaLock, FaIdCard, FaTicketAlt } from 'react-icons/fa'
import toast from 'react-hot-toast'

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    rationCardNumber: ''
  })
  const [loading, setLoading] = useState(false)
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)

    const result = await register(formData)

    if (result.success) {
      navigate('/user')
    } else {
      toast.error(result.error || 'Registration failed')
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
            <span className="gold-gradient" style={{ backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent' }}>Create</span>
            <span className="silver-gradient" style={{ backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent', marginLeft: '0.5rem' }}>Account</span>
          </h2>
          <p style={{ color: 'var(--gray-600)', marginTop: '0.5rem' }}>Join Smart Queue Premium</p>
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
              name="username"
              value={formData.username}
              onChange={handleChange}
              className="premium-input"
              placeholder="Choose a username"
              required
              disabled={loading}
              minLength="3"
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: 'var(--gray-700)' }}>
              <FaIdCard style={{ marginRight: '0.5rem', color: 'var(--gold)' }} />
              Ration Card Number
            </label>
            <input
              type="text"
              name="rationCardNumber"
              value={formData.rationCardNumber}
              onChange={handleChange}
              className="premium-input"
              style={{ textTransform: 'uppercase' }}
              placeholder="e.g., RAT1234567890"
              required
              disabled={loading}
              pattern="[A-Z0-9]{10,20}"
              title="10-20 alphanumeric characters (uppercase only)"
            />
            <p style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginTop: '0.25rem' }}>10-20 alphanumeric characters (A-Z, 0-9)</p>
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '600', color: 'var(--gray-700)' }}>
              <FaLock style={{ marginRight: '0.5rem', color: 'var(--gold)' }} />
              Password
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="premium-input"
              placeholder="Create a password"
              required
              disabled={loading}
              minLength="6"
            />
            <p style={{ fontSize: '0.75rem', color: 'var(--gray-500)', marginTop: '0.25rem' }}>Minimum 6 characters</p>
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
                Creating account...
              </div>
            ) : 'Register'}
          </button>

          <p style={{ textAlign: 'center', marginTop: '1.5rem', color: 'var(--gray-600)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--gold)', fontWeight: '600', textDecoration: 'none' }}>
              Sign in here
            </Link>
          </p>

          <div style={{ marginTop: '1.5rem', padding: '1rem', background: 'var(--silver-light)', borderRadius: '12px' }}>
            <p style={{ fontSize: '0.875rem', color: 'var(--gray-600)', textAlign: 'center' }}>
              <span style={{ fontWeight: '600', color: 'var(--gold)' }}>Note:</span> Only USER accounts can be created. Admin accounts are created by system administrators.
            </p>
          </div>
        </form >
      </motion.div >
    </div >
  )
}

export default Register