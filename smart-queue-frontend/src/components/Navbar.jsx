import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../auth/AuthContext'
import { FaUserCircle, FaSignOutAlt, FaTicketAlt, FaCrown } from 'react-icons/fa'
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion'

const Navbar = () => {
  const { isAuthenticated, user, logout } = useAuth()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  if (!isAuthenticated) return null

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      style={{
        background: 'linear-gradient(135deg, var(--premium-black), var(--premium-dark))',
        color: 'white',
        boxShadow: '0 4px 20px rgba(0,0,0,0.2)'
      }}
    >
      <div className="container" style={{ padding: '1rem 2rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          {/* Logo */}
          <Link to={user?.role === 'ADMIN' ? '/admin' : '/user'} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
            <div className="premium-gradient" style={{ padding: '0.75rem', borderRadius: '12px' }}>
              <FaTicketAlt style={{ fontSize: '1.5rem', color: 'var(--premium-black)' }} />
            </div>
            <span style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
              <span className="gold-gradient" style={{ backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent' }}>Smart</span>
              <span className="silver-gradient" style={{ backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent', marginLeft: '0.25rem' }}>Queue</span>
            </span>
          </Link>

          {/* Navigation */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '2rem' }}>
            {user?.role === 'ADMIN' ? (
              <>
                <Link to="/admin" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'white', textDecoration: 'none' }}>
                  <FaCrown style={{ color: 'var(--gold)' }} />
                  <span>Dashboard</span>
                </Link>
                <Link to="/admin" style={{ color: 'white', textDecoration: 'none' }}>Queue</Link>
              </>
            ) : (
              <>
                <Link to="/user" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'white', textDecoration: 'none' }}>
                  <FaTicketAlt style={{ color: 'var(--gold)' }} />
                  <span>Dashboard</span>
                </Link>
                <Link to="/user" style={{ color: 'white', textDecoration: 'none' }}>My Tokens</Link>
              </>
            )}

            {/* User Menu */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.1)', padding: '0.5rem 1rem', borderRadius: '12px' }}>
                <FaUserCircle style={{ fontSize: '1.5rem', color: 'var(--gold)' }} />
                <div>
                  <p style={{ fontSize: '0.875rem', color: 'var(--silver-light)' }}>{user?.username}</p>
                  <p style={{ fontSize: '0.75rem', fontWeight: 'bold', background: 'linear-gradient(135deg, var(--gold), var(--gold-dark))', backgroundClip: 'text', WebkitBackgroundClip: 'text', color: 'transparent' }}>
                    {user?.role}
                  </p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  background: 'rgba(239, 68, 68, 0.2)',
                  border: 'none',
                  color: 'white',
                  padding: '0.5rem 1rem',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  transition: 'background 0.3s'
                }}
                onMouseEnter={(e) => e.target.style.background = 'rgba(239, 68, 68, 0.3)'}
                onMouseLeave={(e) => e.target.style.background = 'rgba(239, 68, 68, 0.2)'}
              >
                <FaSignOutAlt />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.nav>
  )
}

export default Navbar