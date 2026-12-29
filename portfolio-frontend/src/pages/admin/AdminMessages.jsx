import { useCallback, useEffect, useState } from 'react'
import { FiMail, FiCheck, FiTrash2, FiChevronLeft, FiChevronRight, FiUser, FiClock } from 'react-icons/fi'
import AdminPageHeader from '../../components/admin/AdminPageHeader'
import Spinner from '../../components/admin/Spinner'
import EmptyState from '../../components/admin/EmptyState'
import Modal from '../../components/admin/Modal'
import ConfirmDialog from '../../components/admin/ConfirmDialog'
import { useToast } from '../../context/ToastContext'
import { fetchMessages, markMessageAsRead, deleteMessage } from '../../services/messageService'
import './AdminMessages.css'

const FILTERS = [
  { value: 'all', label: 'Tous' },
  { value: 'unread', label: 'Non lus' },
  { value: 'read', label: 'Lus' }
]

const PAGE_SIZE = 8

function filterToLu(filter) {
  if (filter === 'unread') return false
  if (filter === 'read') return true
  return null
}

function formatDate(iso) {
  if (!iso) return ''
  const date = new Date(iso)
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) +
    ' à ' + date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
}

export default function AdminMessages() {
  const { showToast } = useToast()

  const [filter, setFilter] = useState('all')
  const [page, setPage] = useState(0)
  const [pageData, setPageData] = useState(null)
  const [loading, setLoading] = useState(true)

  const [activeMessage, setActiveMessage] = useState(null)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  const loadMessages = useCallback(() => {
    setLoading(true)
    fetchMessages({ lu: filterToLu(filter), page, size: PAGE_SIZE })
      .then(setPageData)
      .catch(() => showToast("Impossible de charger les messages. L'API est-elle démarrée ?", 'error'))
      .finally(() => setLoading(false))
  }, [filter, page, showToast])

  useEffect(() => {
    loadMessages()
  }, [loadMessages])

  function handleFilterChange(value) {
    setFilter(value)
    setPage(0)
  }

  async function openMessage(message) {
    setActiveMessage(message)
    if (!message.lu) {
      try {
        const updated = await markMessageAsRead(message.id)
        setPageData((prev) => ({
          ...prev,
          content: prev.content.map((m) => (m.id === updated.id ? updated : m))
        }))
        setActiveMessage(updated)
      } catch {
        // L'échec du marquage ne doit pas bloquer la lecture du message.
      }
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteMessage(deleteTarget.id)
      showToast('Message supprimé.')
      setDeleteTarget(null)
      setActiveMessage(null)
      loadMessages()
    } catch {
      showToast('Échec de la suppression.', 'error')
    } finally {
      setDeleting(false)
    }
  }

  const messages = Array.isArray(pageData?.content) ? pageData.content : []
  const totalPages = pageData?.totalPages ?? 0
  const unreadInPage = messages.filter((m) => !m.lu).length

  return (
    <div>
      <AdminPageHeader
        title="Messages"
        description="Consultez les messages reçus via le formulaire de contact."
      />

      <div className="admin-filters">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            className={`admin-filter-tab ${filter === f.value ? 'admin-filter-tab--active' : ''}`}
            onClick={() => handleFilterChange(f.value)}
          >
            {f.label}
          </button>
        ))}
        {unreadInPage > 0 && filter === 'all' && (
          <span className="admin-filters__hint">{unreadInPage} non lu(s) sur cette page</span>
        )}
      </div>

      {loading && <Spinner label="Chargement des messages…" />}

      {!loading && messages.length === 0 && (
        <EmptyState
          icon={<FiMail size={20} />}
          title="Aucun message"
          description={filter === 'all' ? "Vous n'avez reçu aucun message pour le moment." : "Aucun message ne correspond à ce filtre."}
        />
      )}

      {!loading && messages.length > 0 && (
        <>
          <div className="messages-list">
            {messages.map((msg) => (
              <button
                type="button"
                key={msg.id}
                className={`message-row ${!msg.lu ? 'message-row--unread' : ''}`}
                onClick={() => openMessage(msg)}
              >
                <span className="message-row__status">
                  {msg.lu ? <FiCheck size={16} /> : <FiMail size={16} />}
                </span>
                <span className="message-row__nom">{msg.nom}</span>
                <span className="message-row__sujet">{msg.sujet}</span>
                <span className="message-row__date">{formatDate(msg.createdAt)}</span>
              </button>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="admin-pagination">
              <button
                className="admin-icon-btn"
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                disabled={page === 0}
                aria-label="Page précédente"
              >
                <FiChevronLeft size={16} />
              </button>
              <span className="admin-pagination__info">Page {page + 1} / {totalPages}</span>
              <button
                className="admin-icon-btn"
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                disabled={page >= totalPages - 1}
                aria-label="Page suivante"
              >
                <FiChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}

      {activeMessage && (
        <Modal title={activeMessage.sujet} onClose={() => setActiveMessage(null)} width={560}>
          <div className="message-detail">
            <div className="message-detail__meta">
              <span><FiUser size={14} /> {activeMessage.nom} — <a href={`mailto:${activeMessage.email}`}>{activeMessage.email}</a></span>
              <span><FiClock size={14} /> {formatDate(activeMessage.createdAt)}</span>
            </div>
            <p className="message-detail__body">{activeMessage.message}</p>

            <div className="modal-form-actions">
              <button
                type="button"
                className="admin-btn admin-btn--danger"
                onClick={() => setDeleteTarget(activeMessage)}
              >
                <FiTrash2 size={15} /> Supprimer
              </button>
              <a href={`mailto:${activeMessage.email}?subject=Re: ${activeMessage.sujet}`} className="admin-btn admin-btn--primary">
                Répondre par email
              </a>
            </div>
          </div>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          message={`Voulez-vous vraiment supprimer le message de "${deleteTarget.nom}" ? Cette action est irréversible.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}
    </div>
  )
}
