import { FiMapPin, FiPhone, FiMail, FiDownload } from 'react-icons/fi'
import PageHeader from '../components/common/PageHeader'
import Button from '../components/common/Button'
import Loader from '../components/common/Loader'
import StateMessage from '../components/common/StateMessage'
import useReveal from '../hooks/useReveal'
import { useProfile } from '../context/ProfileContext'
import { assetUrl } from '../config'
import './APropos.css'

// Les « qualités » ne sont pas gérées par l'API : présentation fixe du profil.
const QUALITIES = [
  { name: 'Agile', text: 'S’adapte vite aux changements de contexte et de priorités.' },
  { name: 'Flexible', text: 'À l’aise avec différentes technologies et méthodes de travail.' },
  { name: 'Autonome', text: 'Capable de mener un développement de bout en bout.' },
  { name: 'Curieux', text: 'Toujours en train d’explorer de nouveaux outils et façons de faire.' }
]

export default function APropos() {
  const ref = useReveal()
  const { profile, loading, error } = useProfile()
  const cv = assetUrl(profile?.cvUrl)

  return (
    <div ref={ref}>
      <PageHeader title="À propos" description={profile?.title || 'Qui je suis et comment me joindre.'} />

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          {loading && <Loader />}
          {!loading && (error || !profile) && (
            <StateMessage tone="error" title="Impossible de charger le profil" description="Réessayez dans quelques instants." />
          )}

          {!loading && profile && (
            <div className="about">
              <div className="about__main">
                {profile.bio && (
                  <p className="about__lead" data-reveal="up">
                    {profile.bio}
                  </p>
                )}
                <dl className="qualities">
                  {QUALITIES.map((quality) => (
                    <div className="qualities__item" key={quality.name} data-reveal="up">
                      <dt>{quality.name}</dt>
                      <dd>{quality.text}</dd>
                    </div>
                  ))}
                </dl>
              </div>

              <aside className="about__contact" data-reveal="up" aria-label="Coordonnées">
                <h2>Coordonnées</h2>
                <ul>
                  {profile.address && (
                    <li>
                      <FiMapPin size={18} aria-hidden="true" />
                      <span>{profile.address}</span>
                    </li>
                  )}
                  {profile.phone && (
                    <li>
                      <FiPhone size={18} aria-hidden="true" />
                      <a href={`tel:${profile.phone.replace(/\s+/g, '')}`}>{profile.phone}</a>
                    </li>
                  )}
                  {profile.email && (
                    <li>
                      <FiMail size={18} aria-hidden="true" />
                      <a href={`mailto:${profile.email}`}>{profile.email}</a>
                    </li>
                  )}
                </ul>
                {cv && (
                  <Button href={cv} download variant="secondary" icon={<FiDownload size={16} />}>
                    Télécharger mon CV
                  </Button>
                )}
              </aside>
            </div>
          )}
        </div>
      </section>
    </div>
  )
}
