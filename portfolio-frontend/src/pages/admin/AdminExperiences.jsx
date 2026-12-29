import { useEffect, useState } from 'react'
import { FiPlus, FiEdit2, FiTrash2, FiBriefcase } from 'react-icons/fi'
import { formatRange } from '../../utils/date'
import AdminPageHeader from '../../components/admin/AdminPageHeader'
import Spinner from '../../components/admin/Spinner'
import EmptyState from '../../components/admin/EmptyState'
import Modal from '../../components/admin/Modal'
import ConfirmDialog from '../../components/admin/ConfirmDialog'
import FormField from '../../components/admin/FormField'
import { useToast } from '../../context/ToastContext'
import { fetchExperiences, createExperience, updateExperience, deleteExperience } from '../../services/experienceService'
import './AdminExperiences.css'

const EMPTY_FORM = { role: '', company: '', startDate: '', endDate: '', description: '', tags: '' }

const formatPeriod = (start, end) => formatRange(start, end) || 'Période non précisée'

export default function AdminExperiences() {
  const { showToast } = useToast()

  const [experiences, setExperiences] = useState([])
  const [loading, setLoading] = useState(true)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    loadExperiences()
  }, [])

  function loadExperiences() {
    setLoading(true)
    fetchExperiences()
      .then((data) => setExperiences(Array.isArray(data) ? data : []))
      .catch(() => {
        setExperiences([])
        showToast("Impossible de charger les expériences. L'API est-elle démarrée ?", 'error')
      })
      .finally(() => setLoading(false))
  }

  function openCreateModal() {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setErrors({})
    setModalOpen(true)
  }

  function openEditModal(exp) {
    setEditingId(exp.id)
    setForm({
      role: exp.role,
      company: exp.company,
      startDate: exp.startDate || '',
      endDate: exp.endDate || '',
      description: exp.description || '',
      tags: Array.isArray(exp.tags) ? exp.tags.join(', ') : ''
    })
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
    if (!form.role.trim()) next.role = 'Le rôle est requis.'
    if (!form.company.trim()) next.company = "L'entreprise est requise."
    if (form.startDate && form.endDate && form.startDate > form.endDate) {
      next.endDate = 'La date de fin doit être après la date de début.'
    }
    return next
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const validation = validate()
    setErrors(validation)
    if (Object.keys(validation).length > 0) return

    const payload = {
      role: form.role.trim(),
      company: form.company.trim(),
      startDate: form.startDate || null,
      endDate: form.endDate || null,
      description: form.description.trim(),
      tags: form.tags.split(',').map((t) => t.trim()).filter(Boolean).join(',')
    }

    setSaving(true)
    try {
      if (editingId) {
        const updated = await updateExperience(editingId, payload)
        setExperiences((prev) => prev.map((e) => (e.id === editingId ? updated : e)))
        showToast('Expérience mise à jour.')
      } else {
        const created = await createExperience(payload)
        setExperiences((prev) => [created, ...prev])
        showToast('Expérience ajoutée.')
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
      await deleteExperience(deleteTarget.id)
      setExperiences((prev) => prev.filter((e) => e.id !== deleteTarget.id))
      showToast('Expérience supprimée.')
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
        title="Expériences"
        description="Gérez vos expériences professionnelles."
        actions={
          <button className="admin-btn admin-btn--primary" onClick={openCreateModal}>
            <FiPlus size={16} /> Ajouter
          </button>
        }
      />

      {loading && <Spinner label="Chargement des expériences…" />}

      {!loading && experiences.length === 0 && (
        <EmptyState
          icon={<FiBriefcase size={20} />}
          title="Aucune expérience pour le moment"
          description="Ajoutez votre première expérience professionnelle."
          action={
            <button className="admin-btn admin-btn--primary" onClick={openCreateModal}>
              <FiPlus size={16} /> Ajouter une expérience
            </button>
          }
        />
      )}

      {!loading && experiences.length > 0 && (
        <div className="exp-admin-list">
          {experiences.map((exp) => (
            <div className="exp-row admin-card" key={exp.id}>
              <div className="exp-row__main">
                <span className="exp-row__period">{formatPeriod(exp.startDate, exp.endDate)}</span>
                <h3 className="exp-row__role">{exp.role}</h3>
                <p className="exp-row__company">{exp.company}</p>
                {exp.description && <p className="exp-row__desc">{exp.description}</p>}
                {Array.isArray(exp.tags) && exp.tags.length > 0 && (
                  <div className="exp-row__tags">
                    {exp.tags.map((t) => <span className="exp-row__tag" key={t}>{t}</span>)}
                  </div>
                )}
              </div>
              <div className="exp-row__actions">
                <button className="admin-icon-btn" onClick={() => openEditModal(exp)} aria-label="Modifier">
                  <FiEdit2 size={15} />
                </button>
                <button className="admin-icon-btn admin-icon-btn--danger" onClick={() => setDeleteTarget(exp)} aria-label="Supprimer">
                  <FiTrash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <Modal title={editingId ? "Modifier l'expérience" : 'Nouvelle expérience'} onClose={() => setModalOpen(false)} width={560}>
          <form onSubmit={handleSubmit} noValidate>
            <div className="admin-form-row">
              <FormField label="Rôle" name="role" value={form.role} onChange={handleChange} error={errors.role} required placeholder="Stagiaire Développeur" />
              <FormField label="Entreprise" name="company" value={form.company} onChange={handleChange} error={errors.company} required />
            </div>
            <div className="admin-form-row">
              <FormField label="Date de début" name="startDate" type="date" value={form.startDate} onChange={handleChange} />
              <FormField label="Date de fin" name="endDate" type="date" value={form.endDate} onChange={handleChange} error={errors.endDate} />
            </div>
            <FormField label="Description" name="description" value={form.description} onChange={handleChange} textarea rows={3} />
            <FormField label="Tags (séparés par des virgules)" name="tags" value={form.tags} onChange={handleChange} placeholder="Java Swing, Gestion de formation" />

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
          message={`Voulez-vous vraiment supprimer l'expérience "${deleteTarget.role}" chez ${deleteTarget.company} ?`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}
    </div>
  )
}
