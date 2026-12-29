import { Outlet } from 'react-router-dom'
import { ProfileProvider } from '../../context/ProfileContext'
import Navbar from './Navbar'
import Footer from './Footer'

export default function Layout() {
  return (
    <ProfileProvider>
      <a className="skip-link" href="#contenu">
        Aller au contenu
      </a>
      <Navbar />
      <main id="contenu">
        <Outlet />
      </main>
      <Footer />
    </ProfileProvider>
  )
}
