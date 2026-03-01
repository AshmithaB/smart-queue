import { useState, useEffect } from 'react'
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion'
import { useAuth } from '../auth/AuthContext'
import API from '../api/endpoints'
import { FaTicketAlt, FaHistory, FaClock, FaUsers } from 'react-icons/fa'
import toast from 'react-hot-toast'

const UserDashboard = () => {
  const [tokens, setTokens] = useState([])
  const [queue, setQueue] = useState([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('my-tokens')
  const [queueStatus, setQueueStatus] = useState(null)
  const { user } = useAuth()

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 30000)
    return () => clearInterval(interval)
  }, [])

  const sortDesc = (arr) => [...arr].sort((a, b) => b.tokenNumber - a.tokenNumber);

  const fetchData = async () => {
    try {
      const [tokensRes, queueRes, statusRes] = await Promise.all([
        API.getUserTokens(),
        API.getUserQueue(),
        API.getQueueStatus()
      ])
      setTokens(sortDesc(tokensRes.data))
      setQueue(sortDesc(queueRes.data))
      setQueueStatus(statusRes.data)
    } catch (error) {
      console.error('Error fetching data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleTakeToken = async () => {
    setActionLoading(true)
    try {
      const response = await API.createToken()
      // insert and keep list sorted descending
      setTokens(sortDesc([response.data, ...tokens]))
      toast.success('Token created successfully!')
      fetchData()
    } catch (error) {
      console.error('Error creating token:', error)
    } finally {
      setActionLoading(false)
    }
  }

  const handleCancelToken = async (tokenId) => {
    try {
      await API.cancelToken(tokenId)
      toast.success('Token cancelled successfully')
      fetchData()
    } catch (error) {
      console.error('Error cancelling token:', error)
    }
  }

  const getStats = () => {
    return {
      total: tokens.length,
      pending: tokens.filter(t => t.status === 'PENDING').length,
      completed: tokens.filter(t => t.status === 'COMPLETED').length,
      cancelled: tokens.filter(t => t.status === 'CANCELLED').length
    }
  }

  const stats = getStats()

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div className="spinner" style={{ width: '64px', height: '64px' }}></div>
      </div>
    )
  }

  return (
    <div className="container" style={{ padding: '2rem' }}>
      {/* Welcome Banner */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="premium-card"
        style={{ marginBottom: '2rem', padding: '2rem' }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <h1 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
              Welcome back,{' '}
              <span className="gold-gradient" style={{ backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent' }}>
                {user?.username}
              </span>
            </h1>
            {user?.rationCardNumber && (
              <p style={{ color: 'var(--gray-600)' }}>
                {user.rationCardNumber}
              </p>
            )}
            {/* show current queue position/estimate if pending */}
            {queueStatus && queueStatus.position > 0 && (
              <div style={{ marginTop: '0.5rem', color: 'var(--gray-600)', fontSize: '0.9rem' }}>
                <p>Position: {queueStatus.position}</p>
                <p>Est. wait: {queueStatus.estimatedWaitingMinutes} min</p>
              </div>
            )}
          </div>
          <button
            onClick={handleTakeToken}
            disabled={actionLoading}
            className="premium-button-gold"
            style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '1.125rem', padding: '1rem 2rem' }}
          >
            {actionLoading ? (
              <div className="spinner spinner-sm"></div>
            ) : (
              <FaTicketAlt style={{ fontSize: '1.25rem' }} />
            )}
            <span>Take Token</span>
          </button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.5rem', marginBottom: '2rem' }}>
        {[
          { label: 'Total Tokens', value: stats.total, icon: FaHistory, color: 'gold' },
          { label: 'Pending', value: stats.pending, icon: FaClock, color: 'gold' },
          { label: 'Completed', value: stats.completed, icon: FaUsers, color: 'silver' },
          { label: 'Cancelled', value: stats.cancelled, icon: FaUsers, color: 'silver' }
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
                color: stat.color === 'gold' ? 'var(--gold)' : 'var(--silver)'
              }} />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
        <button
          onClick={() => setActiveTab('my-tokens')}
          style={{
            padding: '0.75rem 1.5rem',
            borderRadius: '12px',
            fontWeight: '600',
            border: 'none',
            cursor: 'pointer',
            background: activeTab === 'my-tokens'
              ? 'linear-gradient(135deg, var(--gold), var(--gold-dark))'
              : 'white',
            color: activeTab === 'my-tokens' ? 'var(--premium-black)' : 'var(--gray-600)',
            transition: 'all 0.3s'
          }}
        >
          My Tokens
        </button>
        <button
          onClick={() => setActiveTab('queue')}
          style={{
            padding: '0.75rem 1.5rem',
            borderRadius: '12px',
            fontWeight: '600',
            border: 'none',
            cursor: 'pointer',
            background: activeTab === 'queue'
              ? 'linear-gradient(135deg, var(--gold), var(--gold-dark))'
              : 'white',
            color: activeTab === 'queue' ? 'var(--premium-black)' : 'var(--gray-600)',
            transition: 'all 0.3s'
          }}
        >
          Live Queue ({queue.length})
        </button>
      </div>

      {/* Content */}
      {activeTab === 'my-tokens' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {tokens.length === 0 ? (
            <div className="premium-card" style={{ padding: '3rem', textAlign: 'center' }}>
              <FaTicketAlt style={{ fontSize: '3rem', color: 'var(--silver)', marginBottom: '1rem' }} />
              <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--gray-700)', marginBottom: '0.5rem' }}>No Tokens Yet</h3>
              <p style={{ color: 'var(--gray-500)', marginBottom: '1.5rem' }}>Take your first token to join the queue</p>
              <button onClick={handleTakeToken} className="premium-button-gold">
                Take Token Now
              </button>
            </div>
          ) : (
            tokens.map(token => (
              <motion.div
                key={token.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="premium-card"
                style={{
                  padding: '1.5rem',
                  borderLeft: `8px solid ${token.status === 'PENDING' ? 'var(--gold)' :
                    token.status === 'SERVING' ? 'var(--gray-500)' :
                      token.status === 'COMPLETED' ? 'var(--green-500)' : 'var(--red-500)'
                    }`
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div className="gold-gradient" style={{ padding: '1rem', borderRadius: '12px' }}>
                      <span style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--premium-black)' }}>
                        #{token.tokenNumber}
                      </span>
                    </div>
                    <div>
                      <p style={{ fontSize: '1.125rem', fontWeight: '600' }}>{token.username}</p>
                      <p style={{ fontSize: '0.875rem', color: 'var(--gray-500)' }}>
                        Created: {new Date(token.createdAt).toLocaleString()}
                      </p>
                      {token.status === 'PENDING' && token.position && (
                        <p style={{ fontSize: '0.85rem', color: 'var(--gray-600)', marginTop: '0.25rem' }}>
                          Pos: {token.position} | Est. {token.estimatedWaitingMinutes} min
                        </p>
                      )}
                    </div>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <div style={{
                      padding: '0.5rem 1rem',
                      background: 'white',
                      borderRadius: '12px',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                    }}>
                      <span style={{
                        fontWeight: '600',
                        color: token.status === 'PENDING' ? 'var(--gold-dark)' :
                          token.status === 'SERVING' ? 'var(--gray-500)' :
                            token.status === 'COMPLETED' ? 'var(--green-500)' : 'var(--red-500)'
                      }}>
                        {token.status}
                      </span>
                    </div>

                    {token.status === 'PENDING' && (
                      <button
                        onClick={() => handleCancelToken(token.id)}
                        style={{
                          padding: '0.5rem 1rem',
                          background: 'var(--red-500)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '12px',
                          cursor: 'pointer',
                          transition: 'all 0.3s'
                        }}
                        onMouseEnter={(e) => e.target.style.background = 'var(--red-600)'}
                        onMouseLeave={(e) => e.target.style.background = 'var(--red-500)'}
                      >
                        Cancel
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>
      ) : (
        <div className="premium-card" style={{ overflow: 'hidden' }}>
          <table className="premium-table">
            <thead>
              <tr>
                <th>Token #</th>
                <th>User</th>
                <th>Status</th>
                <th>Created At</th>
              </tr>
            </thead>
            <tbody>
              {queue.map(token => (
                <tr key={token.id}>
                  <td style={{ fontWeight: '600' }}>#{token.tokenNumber}</td>
                  <td>{token.username}</td>
                  <td>
                    <span style={{
                      padding: '0.25rem 0.75rem',
                      borderRadius: '999px',
                      fontSize: '0.875rem',
                      fontWeight: '600',
                      background: token.status === 'PENDING' ? 'rgba(255,215,0,0.1)' : 'rgba(0,0,0,0.05)',
                      color: token.status === 'PENDING' ? 'var(--gold-dark)' : 'var(--gray-600)',
                      border: `1px solid ${token.status === 'PENDING' ? 'var(--gold)' : 'var(--silver)'
                        }`
                    }}>
                      {token.status}
                    </span>
                  </td>
                  <td>{new Date(token.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {queue.length === 0 && (
            <div style={{ textAlign: 'center', padding: '3rem' }}>
              <p style={{ color: 'var(--gray-500)', fontSize: '1.125rem' }}>No tokens in queue</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default UserDashboard