import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

const navClass = ({ isActive }) => `nav-item${isActive ? ' is-active' : ''}`

export default function MainLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="brand">
            <span className="brand-mark">$</span>
            Gastos
          </span>
          <span className="brand-badge">Analytics</span>
        </div>

        <nav className="sidebar-nav">
          <NavLink to="/dashboard" className={navClass}>
            Dashboard
          </NavLink>
          <NavLink to="/transactions" className={navClass}>
            Transacciones
          </NavLink>
          <NavLink to="/budgets" className={navClass}>
            Presupuestos
          </NavLink>
        </nav>

        <div className="sidebar-section">
          <div className="sidebar-row sidebar-row--total">
            <span>Usuario</span>
            <span>{user?.name?.split(' ')[0]}</span>
          </div>
          <button type="button" className="btn ghost" onClick={handleLogout}>
            Salir
          </button>
        </div>
      </aside>

      <div className="main-content">
        <header className="topbar">
          <div>
            <strong>{user?.name}</strong>
            <span className="muted small"> · {user?.email}</span>
          </div>
        </header>
        <Outlet />
      </div>
    </div>
  )
}
