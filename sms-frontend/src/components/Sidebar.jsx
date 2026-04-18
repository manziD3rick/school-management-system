import { useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from './AuthContext'

const links = [
  { path: '/',          label: 'Dashboard', icon: '▦' },
  { path: '/students',  label: 'Students',  icon: '👤' },
  { path: '/courses',   label: 'Courses',   icon: '📚' },
  { path: '/grades',    label: 'Grades',    icon: '📊' },
]

export default function Sidebar() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user, logout } = useAuth()

  const handleLogout = () => { logout(); navigate('/login') }

  return (
    <div className="sidebar">
      <div className="sidebar-logo">
        🏫 School<span>MS</span>
      </div>
      <nav>
        {links.map(l => (
          <button
            key={l.path}
            className={`nav-link ${location.pathname === l.path ? 'active' : ''}`}
            onClick={() => navigate(l.path)}
          >
            <span className="nav-icon" style={{fontSize:'15px'}}>{l.icon}</span>
            {l.label}
          </button>
        ))}
      </nav>
      <div className="sidebar-bottom">
        {user && (
          <div style={{padding:'8px 12px 10px', color:'rgba(255,255,255,0.45)', fontSize:'12px'}}>
            <div style={{fontWeight:500, color:'rgba(255,255,255,0.7)', marginBottom:2}}>{user.full_name}</div>
            <div style={{textTransform:'capitalize'}}>{user.role}</div>
          </div>
        )}
        <button className="logout-btn" onClick={handleLogout}>
          <span style={{fontSize:'14px'}}>⎋</span> Logout
        </button>
      </div>
    </div>
  )
}
