import { useState, useEffect } from 'react'
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion'
import API from '../api/endpoints'
import { FaCrown, FaUsers, FaClock, FaCheckCircle, FaSpinner } from 'react-icons/fa'
import toast from 'react-hot-toast'

const AdminDashboard = () => {
  const [tokens, setTokens] = useState([])
  // eslint-disable-next-line no-unused-vars
  const [queue, setQueue] = useState([])
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    serving: 0,
    completed: 0
  })

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 10000)
    return () => clearInterval(interval)
  }, [])

  const fetchData = async () => {
    try {
      const [tokensRes, queueRes] = await Promise.all([
        API.getAllTokens(),
        API.getAdminQueue()
      ])

      const sortDesc = (arr) => [...arr].sort((a, b) => b.tokenNumber - a.tokenNumber);
      const allTokens = sortDesc(tokensRes.data)
      setTokens(allTokens)
      setQueue(sortDesc(queueRes.data))

      setStats({
        total: allTokens.length,
        pending: allTokens.filter(t => t.status === 'PENDING').length,
        serving: allTokens.filter(t => t.status === 'SERVING').length,
        completed: allTokens.filter(t => t.status === 'COMPLETED').length
      })
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleServeNext = async () => {
    try {
      const response = await API.serveNextToken()
      toast.success(`Token #${response.data.tokenNumber} is now being served`)
      fetchData()
    } catch (error) {
      console.error(error)
      toast.error('No pending tokens available')
    }
  }

  const handleComplete = async (tokenId) => {
    try {
      await API.completeToken(tokenId)
      toast.success('Token completed successfully')
      fetchData()
    } catch (error) {
      console.error(error)
      toast.error('Error completing token')
    }
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner" style={{ width: '64px', height: '64px' }}></div>
      </div>
    )
  }

  return (
    <div className="container" style={{ padding: '2rem' }}>
      {/* Admin Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="premium-card"
        style={{ marginBottom: '2rem', padding: '2rem' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '0.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <FaCrown style={{ color: 'var(--gold)' }} />
              <span className="gold-gradient" style={{ backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent' }}>
                Admin Dashboard
              </span>
            </h1>
            <p style={{ color: 'var(--gray-600)' }}>Manage and monitor queue system</p>
          </div>
          <button
            onClick={handleServeNext}
            className="premium-button-gold"
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.125rem', padding: '1rem 2rem' }}
          >
            <FaSpinner style={{ animation: 'spin 2s linear infinite' }} />
            <span>Serve Next Token</span>
          </button>
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        {[
          { label: 'Total Tokens', value: stats.total, icon: FaUsers, color: 'gold' },
          { label: 'In Queue', value: stats.pending, icon: FaClock, color: 'gold' },
          { label: 'Serving', value: stats.serving, icon: FaSpinner, color: 'silver' },
          { label: 'Completed', value: stats.completed, icon: FaCheckCircle, color: 'silver' }
        ].map((stat, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: index * 0.1 }}
            className="premium-card"
            style={{
              padding: '1.5rem',
              borderLeft: `8px solid ${stat.color === 'gold' ? 'var(--gold)' : 'var(--silver)'}`
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <p style={{ color: 'var(--gray-600)', fontSize: '0.875rem' }}>{stat.label}</p>
                <p style={{ fontSize: '2rem', fontWeight: 'bold', marginTop: '0.5rem' }}>{stat.value}</p>
              </div>
              <stat.icon style={{
                fontSize: '2.5rem',
                color: stat.color === 'gold' ? 'var(--gold)' : 'var(--silver)',
                animation: stat.label === 'Serving' ? 'spin 2s linear infinite' : 'none'
              }} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Current Serving Section */}
      {stats.serving > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="premium-card"
          style={{
            marginBottom: '2rem',
            padding: '1.5rem',
            border: '2px solid var(--gold)'
          }}
        >
          <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <FaSpinner style={{ color: 'var(--gold)', animation: 'spin 1s linear infinite' }} />
            Currently Serving
          </h2>
          {tokens.filter(t => t.status === 'SERVING').map(token => (
            <div key={token.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div>
                <p style={{ fontSize: '1.125rem' }}>
                  Token #{token.tokenNumber} - {token.username}
                </p>
              </div>
              <button
                onClick={() => handleComplete(token.id)}
                className="premium-button-silver"
              >
                Complete
              </button>
            </div>
          ))}
        </motion.div>
      )}

      {/* Queue Table */}
      <div className="premium-card" style={{ padding: '1.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1.5rem' }}>Queue Management</h2>
        <div style={{ overflowX: 'auto' }}>
          <table className="premium-table">
            <thead>
              <tr>
                <th>Token #</th>
                <th>User</th>
                <th>Status</th>
                <th>Created At</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {tokens.map(token => (
                <tr key={token.id}>
                  <td style={{ fontWeight: '600' }}>#{token.tokenNumber}</td>
                  <td>{token.username}</td>
                  <td>
                    <span style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: '999px',
                      fontSize: '0.875rem',
                      fontWeight: '600',
                      background: token.status === 'PENDING' ? 'rgba(255,215,0,0.1)' :
                        token.status === 'SERVING' ? 'rgba(107,114,128,0.1)' :
                          token.status === 'COMPLETED' ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                      color: token.status === 'PENDING' ? 'var(--gold-dark)' :
                        token.status === 'SERVING' ? 'var(--gray-500)' :
                          token.status === 'COMPLETED' ? 'var(--green-500)' : 'var(--red-500)',
                      border: `1px solid ${token.status === 'PENDING' ? 'var(--gold)' :
                        token.status === 'SERVING' ? 'var(--gray-500)' :
                          token.status === 'COMPLETED' ? 'var(--green-500)' : 'var(--red-500)'
                        }`
                    }}>
                      {token.status}
                    </span>
                  </td>
                  <td>{new Date(token.createdAt).toLocaleString()}</td>
                  <td>
                    {token.status === 'SERVING' && (
                      <button
                        onClick={() => handleComplete(token.id)}
                        className="premium-button-silver"
                        style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                      >
                        Complete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard