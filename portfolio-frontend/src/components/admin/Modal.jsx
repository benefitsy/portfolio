import { useEffect } from 'react'
import { FiX } from 'react-icons/fi'
import './Modal.css'

export default function Modal({ title, onClose, children, width = 480 }) {
  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKeyDown)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div className="modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal-box" style={{ maxWidth: width }} role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-box__header">
          <h3>{title}</h3>
          <button type="button" className="modal-box__close" onClick={onClose} aria-label="Fermer">
            <FiX size={18} />
          </button>
        </div>
        <div className="modal-box__body">
          {children}
        </div>
      </div>
    </div>
  )
}
