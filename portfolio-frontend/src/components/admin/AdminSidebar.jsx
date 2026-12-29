import { NavLink } from 'react-router-dom'
import { FiGrid, FiUser, FiCode, FiBriefcase, FiBookOpen, FiFolder, FiMail, FiExternalLink, FiLogOut } from 'react-icons/fi'
import { useAuth } from '../../context/AuthContext'
import { splitName } from '../../utils/name'
import './AdminSidebar.css'

const NAV_ITEMS = [
  { to: '/admin', icon: FiGrid, label: 'Dashboard', end: true },
  { to: '/admin/profil', icon: FiUser, label: 'Profil' },
  { to: '/admin/competences', icon: FiCode, label: 'Compétences' },
  { to: '/admin/experiences', icon: FiBriefcase, label: 'Expériences' },
  { to: '/admin/formations', icon: FiBookOpen, label: 'Formations' },
  { to: '/admin/realisations', icon: FiFolder, label: 'Réalisations' },
  { to: '/admin/messages', icon: FiMail, label: 'Messages' }
]

export default function AdminSidebar() {
  const { user, logout } = useAuth()

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar__brand">
        <span className="admin-sidebar__mark" aria-hidden="true">{splitName(user?.fullName).initials || 'AD'}</span>
        Administration
      </div>

      <nav className="admin-sidebar__nav">
        {NAV_ITEMS.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) => `admin-sidebar__link ${isActive ? 'admin-sidebar__link--active' : ''}`}
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>

      <div className="admin-sidebar__footer">
        <a href="/" target="_blank" rel="noopener noreferrer" className="admin-sidebar__link">
          <FiExternalLink size={17} />
          Voir le site
        </a>
        <div className="admin-sidebar__user">
          <div className="admin-sidebar__avatar">{(user?.username || 'A').slice(0, 2).toUpperCase()}</div>
          <div className="admin-sidebar__user-info">
            <span className="admin-sidebar__user-name">{user?.fullName || user?.username}</span>
            <span className="admin-sidebar__user-email">{user?.email}</span>
          </div>
        </div>
        <button className="admin-sidebar__logout" onClick={logout}>
          <FiLogOut size={16} />
          Déconnexion
        </button>
      </div>
    </aside>
  )
}
