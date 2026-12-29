import PageHeader from '../components/common/PageHeader'
import Ledger from '../components/common/Ledger'
import Loader from '../components/common/Loader'
import StateMessage from '../components/common/StateMessage'
import useReveal from '../hooks/useReveal'
import useFetch from '../hooks/useFetch'
import { fetchExperiences } from '../services/experienceService'
import { formatRange } from '../utils/date'

export default function Experiences() {
  const ref = useReveal()
  const { data, loading, error } = useFetch(fetchExperiences, [])
  const experiences = Array.isArray(data) ? data : []

  const items = experiences.map((exp) => ({
    key: exp.id,
    aside: formatRange(exp.startDate, exp.endDate),
    title: exp.role,
    subtitle: exp.company,
    text: exp.description,
    tags: exp.tags
  }))

  return (
    <div ref={ref}>
      <PageHeader title="Expériences" description="Mon parcours en entreprise, mission après mission." />

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          {loading && <Loader />}
          {!loading && error && (
            <StateMessage tone="error" title="Impossible de charger les expériences" description="Réessayez dans quelques instants." />
          )}
          {!loading && !error && items.length === 0 && <StateMessage title="Aucune expérience à afficher pour le moment" />}
          {items.length > 0 && <Ledger items={items} />}
        </div>
      </section>
    </div>
  )
}
