import { FiAlertTriangle } from 'react-icons/fi'
import Modal from './Modal'
import './ConfirmDialog.css'

export default function ConfirmDialog({ title = 'Confirmer la suppression', message, onConfirm, onCancel, loading = false }) {
  return (
    <Modal title={title} onClose={onCancel} width={420}>
      <div className="confirm-dialog">
        <div className="confirm-dialog__icon"><FiAlertTriangle size={20} /></div>
        <p className="confirm-dialog__message">{message}</p>
        <div className="confirm-dialog__actions">
          <button type="button" className="admin-btn admin-btn--ghost" onClick={onCancel} disabled={loading}>
            Annuler
          </button>
          <button type="button" className="admin-btn admin-btn--danger" onClick={onConfirm} disabled={loading}>
            {loading ? 'Suppression…' : 'Supprimer'}
          </button>
        </div>
      </div>
    </Modal>
  )
}
