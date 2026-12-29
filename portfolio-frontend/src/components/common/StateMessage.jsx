import './StateMessage.css'

/** Message d'état (erreur ou liste vide) : dit ce qui se passe et ce qu'on peut faire. */
export default function StateMessage({ title, description, action, tone = 'neutral' }) {
  return (
    <div className={`state-message state-message--${tone}`} role={tone === 'error' ? 'alert' : undefined}>
      <p className="state-message__title">{title}</p>
      {description && <p className="state-message__desc">{description}</p>}
      {action}
    </div>
  )
}
