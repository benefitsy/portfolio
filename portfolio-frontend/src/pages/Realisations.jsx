import { useMemo, useState } from 'react'
import { FiSearch } from 'react-icons/fi'
import PageHeader from '../components/common/PageHeader'
import ProjectCard from '../components/common/ProjectCard'
import Loader from '../components/common/Loader'
import StateMessage from '../components/common/StateMessage'
import Button from '../components/common/Button'
import useReveal from '../hooks/useReveal'
import useFetch from '../hooks/useFetch'
import { fetchProjects } from '../services/projectService'
import './Realisations.css'

const normalize = (text) => String(text || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

export default function Realisations() {
  const ref = useReveal()
  const { data, loading, error } = useFetch(fetchProjects, [])
  const [search, setSearch] = useState('')
  const [tech, setTech] = useState(null)

  const projects = useMemo(() => (Array.isArray(data) ? data : []), [data])

  // Technologies disponibles pour le filtre, les plus utilisées d'abord.
  const technologies = useMemo(() => {
    const counts = new Map()
    projects.forEach((project) => (project.stack || []).forEach((t) => counts.set(t, (counts.get(t) || 0) + 1)))
    return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([name]) => name)
  }, [projects])

  const visible = useMemo(() => {
    const term = normalize(search.trim())
    return projects.filter((project) => {
      if (tech && !(project.stack || []).includes(tech)) return false
      if (!term) return true
      return normalize([project.title, project.subtitle, project.description, ...(project.stack || [])].join(' ')).includes(term)
    })
  }, [projects, search, tech])

  const filtering = Boolean(search.trim() || tech)

  return (
    <div ref={ref}>
      <PageHeader
        title="Réalisations"
        description="Une sélection de projets conçus et développés, du site web à l’application de bureau."
      />

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          {loading && <Loader />}
          {!loading && error && (
            <StateMessage tone="error" title="Impossible de charger les réalisations" description="Réessayez dans quelques instants." />
          )}
          {!loading && !error && projects.length === 0 && <StateMessage title="Aucune réalisation à afficher pour le moment" />}

          {projects.length > 0 && (
            <>
              <div className="toolbar">
                <label className="toolbar__search">
                  <FiSearch size={17} aria-hidden="true" />
                  <span className="sr-only">Rechercher un projet</span>
                  <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Rechercher un projet ou une technologie"
                  />
                </label>
                <div className="chip-list" role="group" aria-label="Filtrer par technologie">
                  <button type="button" className="chip" aria-pressed={tech === null} onClick={() => setTech(null)}>
                    Toutes
                  </button>
                  {technologies.map((name) => (
                    <button
                      type="button"
                      className="chip"
                      key={name}
                      aria-pressed={tech === name}
                      onClick={() => setTech(tech === name ? null : name)}
                    >
                      {name}
                    </button>
                  ))}
                </div>
                <p className="toolbar__count" aria-live="polite">
                  {visible.length} {visible.length > 1 ? 'projets' : 'projet'}
                  {filtering ? ` sur ${projects.length}` : ''}
                </p>
              </div>

              {visible.length === 0 ? (
                <StateMessage
                  title="Aucun projet ne correspond à votre recherche"
                  description="Essayez un autre mot-clé ou retirez le filtre."
                  action={
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => {
                        setSearch('')
                        setTech(null)
                      }}
                    >
                      Réinitialiser
                    </Button>
                  }
                />
              ) : (
                <div className="project-list">
                  {visible.map((project) => (
                    <div data-reveal="up" key={project.id}>
                      <ProjectCard project={project} />
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  )
}
