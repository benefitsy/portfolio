import { Link } from 'react-router-dom'
import { FiDownload, FiArrowRight } from 'react-icons/fi'
import Button from '../components/common/Button'
import ProjectCard from '../components/common/ProjectCard'
import Loader from '../components/common/Loader'
import StateMessage from '../components/common/StateMessage'
import useReveal from '../hooks/useReveal'
import useFetch from '../hooks/useFetch'
import { useProfile } from '../context/ProfileContext'
import { fetchSkills } from '../services/skillService'
import { fetchProjects } from '../services/projectService'
import { splitName } from '../utils/name'
import { assetUrl } from '../config'
import './Accueil.css'

const asList = (value) => (Array.isArray(value) ? value : [])

export default function Accueil() {
  const ref = useReveal()
  const { profile, loading, error } = useProfile()
  const skills = asList(useFetch(fetchSkills, []).data)
  const projects = asList(useFetch(fetchProjects, []).data)

  const { given, family, initials } = splitName(profile?.fullName)
  const photo = assetUrl(profile?.photoUrl)
  const cv = assetUrl(profile?.cvUrl)
  const topSkills = [...skills].sort((a, b) => b.level - a.level).slice(0, 10)

  // Le conteneur racine (ref) est toujours rendu : useReveal doit y observer les éléments apparus plus tard.
  return (
    <div ref={ref}>
      {loading && (
        <div className="container">
          <Loader />
        </div>
      )}

      {!loading && (error || !profile) && (
        <div className="container section">
          <StateMessage
            tone="error"
            title="Le contenu est momentanément indisponible"
            description="Le serveur ne répond pas. Réessayez dans quelques instants."
            action={
              <Button variant="secondary" size="sm" onClick={() => window.location.reload()}>
                Actualiser la page
              </Button>
            }
          />
        </div>
      )}

      {!loading && profile && (
        <>
          <section className="hero">
            <div className="hero__terraces" aria-hidden="true" />
            <div className="container hero__grid">
              <div className="hero__copy" data-reveal="up">
                <p className="hero__role">{profile.title}</p>
                <h1 className="hero__name">
                  <span className="hero__given">{given || profile.fullName}</span>
                  {family && <span className="hero__family">{family}</span>}
                </h1>
                {profile.bio && <p className="hero__bio">{profile.bio}</p>}

                <div className="hero__actions">
                  {cv && (
                    <Button href={cv} download icon={<FiDownload size={17} />}>
                      Télécharger mon CV
                    </Button>
                  )}
                  <Button to="/realisations" variant={cv ? 'secondary' : 'primary'} icon={<FiArrowRight size={17} />}>
                    Voir mes projets
                  </Button>
                  <Button to="/contact" variant="ghost">
                    Me contacter
                  </Button>
                </div>

                {profile.quote && (
                  <figure className="hero__quote">
                    <blockquote>« {profile.quote} »</blockquote>
                  </figure>
                )}
              </div>

              <div className="hero__portrait" data-reveal="scale">
                <div className="portrait">
                  {photo ? (
                    <img src={photo} alt={`Portrait de ${profile.fullName}`} />
                  ) : (
                    <span className="portrait__initials" aria-hidden="true">
                      {initials}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {(projects.length > 0 || skills.length > 0) && (
              <div className="container">
                <dl className="hero__facts" data-reveal="fade">
                  {projects.length > 0 && (
                    <div>
                      <dt>Projets réalisés</dt>
                      <dd>{projects.length}</dd>
                    </div>
                  )}
                  {skills.length > 0 && (
                    <div>
                      <dt>Technologies</dt>
                      <dd>{skills.length}</dd>
                    </div>
                  )}
                  {profile.address && (
                    <div>
                      <dt>Basé à</dt>
                      <dd className="hero__facts-text">{profile.address.split(',').slice(-2).join(',').trim()}</dd>
                    </div>
                  )}
                </dl>
              </div>
            )}
          </section>

          {topSkills.length > 0 && (
            <section className="section section--tint">
              <div className="container">
                <div className="section__head">
                  <h2 className="section__title">Technologies principales</h2>
                  <Link to="/competences" className="section__link">
                    Toutes les compétences →
                  </Link>
                </div>
                <ul className="chip-list chip-list--lg" data-reveal="up">
                  {topSkills.map((skill) => (
                    <li className="chip" key={skill.id}>
                      {skill.name}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          )}

          {projects.length > 0 && (
            <section className="section">
              <div className="container">
                <div className="section__head">
                  <h2 className="section__title">Projets récents</h2>
                  <Link to="/realisations" className="section__link">
                    Toutes les réalisations →
                  </Link>
                </div>
                <div className="home-projects reveal-grid">
                  {projects.slice(0, 3).map((project) => (
                    <div data-reveal="up" key={project.id}>
                      <ProjectCard project={project} variant="tile" />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          <section className="section section--tint">
            <div className="container cta" data-reveal="up">
              <h2 className="section__title">Un projet, une question, une opportunité ?</h2>
              <p>Je réponds volontiers aux propositions de stage, de collaboration ou de mission.</p>
              <div className="cta__actions">
                <Button to="/contact">Écrivez-moi</Button>
                {profile.email && (
                  <Button href={`mailto:${profile.email}`} variant="secondary">
                    {profile.email}
                  </Button>
                )}
              </div>
            </div>
          </section>
        </>
      )}
    </div>
  )
}
