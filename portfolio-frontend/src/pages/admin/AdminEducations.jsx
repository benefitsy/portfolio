import { useEffect, useState } from 'react'
import { FiPlus, FiEdit2, FiTrash2, FiBookOpen } from 'react-icons/fi'
import AdminPageHeader from '../../components/admin/AdminPageHeader'
import Spinner from '../../components/admin/Spinner'
import EmptyState from '../../components/admin/EmptyState'
import Modal from '../../components/admin/Modal'
import ConfirmDialog from '../../components/admin/ConfirmDialog'
import FormField from '../../components/admin/FormField'
import { useToast } from '../../context/ToastContext'
import { fetchEducations, createEducation, updateEducation, deleteEducation } from '../../services/educationService'
import './AdminEducations.css'

const EMPTY_FORM = { period: '', title: '', school: '' }

export default function AdminEducations() {
  const { showToast } = useToast()

  const [educations, setEducations] = useState([])
  const [loading, setLoading] = useState(true)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    loadEducations()
  }, [])

  function loadEducations() {
    setLoading(true)
    fetchEducations()
      .then((data) => setEducations(Array.isArray(data) ? data : []))
      .catch(() => {
        setEducations([])
        showToast("Impossible de charger les formations. L'API est-elle démarrée ?", 'error')
      })
      .finally(() => setLoading(false))
  }

  function openCreateModal() {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setErrors({})
    setModalOpen(true)
  }

  function openEditModal(edu) {
    setEditingId(edu.id)
    setForm({ period: edu.period, title: edu.title, school: edu.school })
    setErrors({})
    setModalOpen(true)
  }

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }))
  }

  function validate() {
    const next = {}
    if (!form.period.trim()) next.period = 'La période est requise.'
    if (!form.title.trim()) next.title = 'Le titre est requis.'
    if (!form.school.trim()) next.school = "L'établissement est requis."
    return next
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const validation = validate()
    setErrors(validation)
    if (Object.keys(validation).length > 0) return

    setSaving(true)
    try {
      if (editingId) {
        const updated = await updateEducation(editingId, form)
        setEducations((prev) => prev.map((e) => (e.id === editingId ? updated : e)))
        showToast('Formation mise à jour.')
      } else {
        const created = await createEducation(form)
        setEducations((prev) => [created, ...prev])
        showToast('Formation ajoutée.')
      }
      setModalOpen(false)
    } catch (err) {
      showToast("Échec de l'enregistrement. Vérifiez les champs.", 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return
    setDeleting(true)
    try {
      await deleteEducation(deleteTarget.id)
      setEducations((prev) => prev.filter((e) => e.id !== deleteTarget.id))
      showToast('Formation supprimée.')
      setDeleteTarget(null)
    } catch (err) {
      showToast('Échec de la suppression.', 'error')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div>
      <AdminPageHeader
        title="Formations"
        description="Gérez votre parcours académique."
        actions={
          <button className="admin-btn admin-btn--primary" onClick={openCreateModal}>
            <FiPlus size={16} /> Ajouter
          </button>
        }
      />

      {loading && <Spinner label="Chargement des formations…" />}

      {!loading && educations.length === 0 && (
        <EmptyState
          icon={<FiBookOpen size={20} />}
          title="Aucune formation pour le moment"
          description="Ajoutez votre première formation académique."
          action={
            <button className="admin-btn admin-btn--primary" onClick={openCreateModal}>
              <FiPlus size={16} /> Ajouter une formation
            </button>
          }
        />
      )}

      {!loading && educations.length > 0 && (
        <div className="edu-admin-grid">
          {educations.map((edu) => (
            <div className="edu-admin-card admin-card" key={edu.id}>
              <div className="edu-admin-card__head">
                <span className="edu-admin-card__period">{edu.period}</span>
                <div className="edu-admin-card__actions">
                  <button className="admin-icon-btn" onClick={() => openEditModal(edu)} aria-label="Modifier">
                    <FiEdit2 size={14} />
                  </button>
                  <button className="admin-icon-btn admin-icon-btn--danger" onClick={() => setDeleteTarget(edu)} aria-label="Supprimer">
                    <FiTrash2 size={14} />
                  </button>
                </div>
              </div>
              <h3 className="edu-admin-card__title">{edu.title}</h3>
              <p className="edu-admin-card__school">{edu.school}</p>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <Modal title={editingId ? 'Modifier la formation' : 'Nouvelle formation'} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit} noValidate>
            <FormField label="Période" name="period" value={form.period} onChange={handleChange} error={errors.period} required placeholder="2024 - 2025" />
            <FormField label="Titre" name="title" value={form.title} onChange={handleChange} error={errors.title} required placeholder="Troisième année Licence Professionnelle" />
            <FormField label="Établissement" name="school" value={form.school} onChange={handleChange} error={errors.school} required placeholder="EMIT - Université de Fianarantsoa" />

            <div className="modal-form-actions">
              <button type="button" className="admin-btn admin-btn--ghost" onClick={() => setModalOpen(false)} disabled={saving}>
                Annuler
              </button>
              <button type="submit" className="admin-btn admin-btn--primary" disabled={saving}>
                {saving ? 'Enregistrement…' : editingId ? 'Mettre à jour' : 'Ajouter'}
              </button>
            </div>
          </form>
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          message={`Voulez-vous vraiment supprimer la formation "${deleteTarget.title}" ?`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}
    </div>
  )
}
