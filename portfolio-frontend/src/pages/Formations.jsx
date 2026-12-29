import PageHeader from '../components/common/PageHeader'
import Ledger from '../components/common/Ledger'
import Loader from '../components/common/Loader'
import StateMessage from '../components/common/StateMessage'
import useReveal from '../hooks/useReveal'
import useFetch from '../hooks/useFetch'
import { fetchEducations } from '../services/educationService'

export default function Formations() {
  const ref = useReveal()
  const { data, loading, error } = useFetch(fetchEducations, [])
  const educations = Array.isArray(data) ? data : []

  const items = educations.map((edu) => ({
    key: edu.id,
    aside: edu.period,
    title: edu.title,
    subtitle: edu.school
  }))

  return (
    <div ref={ref}>
      <PageHeader title="Formations" description="Mon parcours académique, du baccalauréat à la licence professionnelle." />

      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container">
          {loading && <Loader />}
          {!loading && error && (
            <StateMessage tone="error" title="Impossible de charger les formations" description="Réessayez dans quelques instants." />
          )}
          {!loading && !error && items.length === 0 && <StateMessage title="Aucune formation à afficher pour le moment" />}
          {items.length > 0 && <Ledger items={items} />}
        </div>
      </section>
    </div>
  )
}
