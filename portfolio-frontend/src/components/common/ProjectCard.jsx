import { useState } from 'react'
import { Link } from 'react-router-dom'
import { FiGithub, FiExternalLink } from 'react-icons/fi'
import { assetUrl } from '../../config'
import './ProjectCard.css'

function Cover({ src, title }) {
  return src ? (
    <img src={src} alt={`Aperçu du projet ${title}`} loading="lazy" />
  ) : (
    <span className="cover-fallback" aria-hidden="true">
      {title.charAt(0)}
    </span>
  )
}

/**
 * Carte de projet.
 *  - variant "row"  : grande ligne éditoriale (page Réalisations), galerie si plusieurs images
 *  - variant "tile" : vignette compacte (page d'accueil)
 */
export default function ProjectCard({ project, variant = 'row' }) {
  const [active, setActive] = useState(0)
  const images = (project.images || []).map((img) => assetUrl(img.imageUrl)).filter(Boolean)
  const stack = project.stack || []

  if (variant === 'tile') {
    return (
      <article className="project-tile">
        <Link to="/realisations" className="project-tile__media" aria-label={`Voir le projet ${project.title}`}>
          <Cover src={images[0]} title={project.title} />
        </Link>
        <div className="project-tile__body">
          <h3 className="project-tile__title">{project.title}</h3>
          {project.subtitle && <p className="project-tile__subtitle">{project.subtitle}</p>}
          {project.description && <p className="project-tile__desc">{project.description}</p>}
          {stack.length > 0 && (
            <ul className="chip-list">
              {stack.slice(0, 4).map((tech) => (
                <li className="chip" key={tech}>
                  {tech}
                </li>
              ))}
            </ul>
          )}
        </div>
      </article>
    )
  }

  const features = project.features || []
  return (
    <article className="project-row">
      <div className="project-row__media">
        <div className="project-row__frame">
          <Cover src={images[active]} title={project.title} />
        </div>
        {images.length > 1 && (
          <div className="project-row__thumbs" role="group" aria-label={`Images de ${project.title}`}>
            {images.map((src, index) => (
              <button
                type="button"
                key={src}
                className="project-row__thumb"
                aria-label={`Afficher l’image ${index + 1}`}
                aria-pressed={index === active}
                onClick={() => setActive(index)}
              >
                <img src={src} alt="" loading="lazy" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="project-row__body">
        <header>
          <h3 className="project-row__title">{project.title}</h3>
          {project.subtitle && <p className="project-row__subtitle">{project.subtitle}</p>}
        </header>
        {project.description && <p className="project-row__desc">{project.description}</p>}

        {features.length > 0 && (
          <ul className="project-row__features">
            {features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        )}

        {stack.length > 0 && (
          <ul className="chip-list">
            {stack.map((tech) => (
              <li className="chip" key={tech}>
                {tech}
              </li>
            ))}
          </ul>
        )}

        {(project.githubUrl || project.demoUrl) && (
          <div className="project-row__links">
            {project.githubUrl && (
              <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                <FiGithub size={16} aria-hidden="true" /> Code source
              </a>
            )}
            {project.demoUrl && (
              <a href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                <FiExternalLink size={16} aria-hidden="true" /> Voir la démo
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
