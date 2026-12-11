import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'

export default function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return <div className="app-loading">Cargando sesion...</div>
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return children
}
