import { Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { AuthProvider } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'

import Layout from './components/layout/Layout'
import Accueil from './pages/Accueil'
import APropos from './pages/APropos'
import Competences from './pages/Competences'
import Experiences from './pages/Experiences'
import Formations from './pages/Formations'
import Realisations from './pages/Realisations'
import Contact from './pages/Contact'
import NotFound from './pages/NotFound'

import ProtectedRoute from './components/admin/ProtectedRoute'
import AdminLayout from './components/admin/AdminLayout'
import Login from './pages/admin/Login'
import DashboardHome from './pages/admin/DashboardHome'
import AdminProfile from './pages/admin/AdminProfile'
import AdminSkills from './pages/admin/AdminSkills'
import AdminExperiences from './pages/admin/AdminExperiences'
import AdminEducations from './pages/admin/AdminEducations'
import AdminProjects from './pages/admin/AdminProjects'
import AdminMessages from './pages/admin/AdminMessages'

import './styles/admin-common.css'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <ScrollToTop />
        <Routes>
          {/* ===== Partie publique ===== */}
          <Route element={<Layout />}>
            <Route path="/" element={<Accueil />} />
            <Route path="/a-propos" element={<APropos />} />
            <Route path="/competences" element={<Competences />} />
            <Route path="/experiences" element={<Experiences />} />
            <Route path="/formations" element={<Formations />} />
            <Route path="/realisations" element={<Realisations />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="*" element={<NotFound />} />
          </Route>

          {/* ===== Authentification admin ===== */}
          <Route path="/admin/login" element={<Login />} />

          {/* ===== Espace administrateur (protégé par JWT) ===== */}
          <Route element={<ProtectedRoute />}>
            <Route element={<AdminLayout />}>
              <Route path="/admin" element={<DashboardHome />} />
              <Route path="/admin/profil" element={<AdminProfile />} />
              <Route path="/admin/competences" element={<AdminSkills />} />
              <Route path="/admin/experiences" element={<AdminExperiences />} />
              <Route path="/admin/formations" element={<AdminEducations />} />
              <Route path="/admin/realisations" element={<AdminProjects />} />
              <Route path="/admin/messages" element={<AdminMessages />} />
            </Route>
          </Route>
        </Routes>
      </ToastProvider>
    </AuthProvider>
  )
}
