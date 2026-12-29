import { useEffect, useState } from 'react'
import { FiBriefcase, FiCode, FiUsers, FiBookOpen, FiMail, FiAlertCircle } from 'react-icons/fi'
import AdminPageHeader from '../../components/admin/AdminPageHeader'
import Spinner from '../../components/admin/Spinner'
import { useAuth } from '../../context/AuthContext'
import { fetchDashboardStats } from '../../services/dashboardService'
import './DashboardHome.css'

const STAT_CARDS = [
  { key: 'totalProjects', label: 'Projets', icon: FiBriefcase },
  { key: 'totalSkills', label: 'Compétences', icon: FiCode },
  { key: 'totalExperiences', label: 'Expériences', icon: FiUsers },
  { key: 'totalEducations', label: 'Formations', icon: FiBookOpen },
  { key: 'totalMessages', label: 'Messages', icon: FiMail }
]

export default function DashboardHome() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    fetchDashboardStats()
      .then((data) => {
        if (active) setStats(data && typeof data === 'object' ? data : {})
      })
      .catch(() => {
        if (active) setError("Impossible de charger les statistiques. L'API est-elle démarrée ?")
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => { active = false }
  }, [])

  return (
    <div>
      <AdminPageHeader
        title={`Bonjour, ${user?.fullName?.split(' ')[0] || user?.username}`}
        description="Vue d'ensemble du contenu de votre portfolio."
      />

      {loading && <Spinner label="Chargement des statistiques…" />}

      {!loading && error && (
        <p className="dashboard-error"><FiAlertCircle size={16} /> {error}</p>
      )}

      {!loading && stats && (
        <>
          <div className="dashboard-stats">
            {STAT_CARDS.map(({ key, label, icon: Icon }) => (
              <div className="stat-card" key={key}>
                <div className="stat-card__icon"><Icon size={18} /></div>
                <div>
                  <span className="stat-card__value">{stats[key]}</span>
                  <span className="stat-card__label">{label}</span>
                </div>
              </div>
            ))}
            <div className="stat-card stat-card--highlight">
              <div className="stat-card__icon stat-card__icon--highlight"><FiMail size={18} /></div>
              <div>
                <span className="stat-card__value">{stats.unreadMessages}</span>
                <span className="stat-card__label">Messages non lus</span>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
