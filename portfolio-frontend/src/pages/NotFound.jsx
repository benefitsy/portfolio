import Button from '../components/common/Button'
import './NotFound.css'

export default function NotFound() {
  return (
    <section className="not-found">
      <div className="container">
        <p className="not-found__code">404</p>
        <h1>Cette page n’existe pas</h1>
        <p>Le lien est peut-être incorrect, ou la page a été déplacée.</p>
        <Button to="/">Retour à l’accueil</Button>
      </div>
    </section>
  )
}
