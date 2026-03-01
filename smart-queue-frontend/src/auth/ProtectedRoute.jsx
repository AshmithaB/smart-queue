import { Navigate } from 'react-router-dom'
import { useAuth } from './AuthContext'

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { isAuthenticated, user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="spinner"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="premium-card" style={{ maxWidth: '400px', textAlign: 'center' }}>
          <h1 className="text-2xl font-bold mb-4" style={{ color: 'var(--gold)' }}>Access Denied</h1>
          <p className="mb-6" style={{ color: 'var(--gray-600)' }}>
            You don't have permission to access this page.
          </p>
          <button
            onClick={() => window.history.back()}
            className="premium-button-gold"
          >
            Go Back
          </button>
        </div>
      </div>
    )
  }

  return children
}

export default ProtectedRoute