import { Link } from 'react-router-dom'
import './Button.css'

/**
 * Bouton polyvalent : <Link> (navigation interne), <a> (lien/téléchargement) ou <button>.
 * variant : 'primary' | 'secondary' | 'ghost' — size : 'md' | 'sm'
 */
export default function Button({
  children,
  to,
  href,
  onClick,
  type = 'button',
  variant = 'primary',
  size = 'md',
  icon = null,
  download = false,
  disabled = false
}) {
  const className = `btn btn--${variant} btn--${size}`
  const content = (
    <>
      {children}
      {icon && (
        <span className="btn__icon" aria-hidden="true">
          {icon}
        </span>
      )}
    </>
  )

  if (to) {
    return (
      <Link to={to} className={className}>
        {content}
      </Link>
    )
  }

  if (href) {
    const external = /^https?:\/\//.test(href)
    return (
      <a
        href={href}
        className={className}
        {...(download ? { download: true } : {})}
        {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {content}
      </a>
    )
  }

  return (
    <button type={type} className={className} onClick={onClick} disabled={disabled}>
      {content}
    </button>
  )
}
