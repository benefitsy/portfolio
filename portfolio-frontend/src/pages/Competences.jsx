import { useMemo } from 'react'
import PageHeader from '../components/common/PageHeader'
import Loader from '../components/common/Loader'
import StateMessage from '../components/common/StateMessage'
import useReveal from '../hooks/useReveal'
import useFetch from '../hooks/useFetch'
import { fetchSkills } from '../services/skillService'
import './Competences.css'

const CATEGORIES = [
  { id: 'FRONTEND', label: 'Frontend', hint: 'Interfaces et expérience utilisateur' },
  { id: 'BACKEND', label: 'Backend', hint: 'Serveurs, API et logique métier' },
  { id: 'DATABASE', label: 'Bases de données', hint: 'Modélisation et stockage' },
  { id: 'TOOLS', label: 'Outils et méthodes', hint: 'Qualité, collaboration, conception' }
]

/** Jauge segmentée : 10 segments = 100 %. */
function Meter({ level }) {
  const filled = Math.round(level / 10)
  return (
    <span className="meter" role="img" aria-label={`Niveau ${level} sur 100`}>
      {Array.from({ length: 10 }, (_, index) => (
        <span key={index} className={`meter__seg${index < filled ? ' meter__seg--on' : ''}`} />
      ))}
    </span>
  )
}

export default function Competences() {
  const ref = useReveal()
  const { data, loading, error } = useFetch(fetchSkills, [])

  const groups = useMemo(() => {
    const skills = Array.isArray(data) ? data : []
    return CATEGORIES.map((category) => ({
      ...category,
      skills: skills.filter((skill) => skill.category === category.id)
    })).filter((group) => group.skills.length > 0)
  }, [data])

  return (
    <div ref={ref}>
      <PageHeader
        title="Compétences"
        description="Les technologies que j’utilise pour concevoir une application complète, de l’interface à la base de données."
      />

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          {loading && <Loader />}
          {!loading && error && (
            <StateMessage tone="error" title="Impossible de charger les compétences" description="Réessayez dans quelques instants." />
          )}
          {!loading && !error && groups.length === 0 && (
            <StateMessage title="Aucune compétence à afficher pour le moment" />
          )}

          {groups.map((group) => (
            <section className="skill-group" key={group.id} data-reveal="up" aria-labelledby={`cat-${group.id}`}>
              <header className="skill-group__head">
                <h2 id={`cat-${group.id}`}>{group.label}</h2>
                <p>{group.hint}</p>
              </header>
              <ul className="skill-group__list">
                {group.skills.map((skill) => (
                  <li className="skill-row" key={skill.id}>
                    <span className="skill-row__name">{skill.name}</span>
                    <Meter level={skill.level} />
                    <span className="skill-row__value">{skill.level} %</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </section>
    </div>
  )
}
