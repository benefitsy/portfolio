import { useEffect, useState } from 'react'
import { FiPlus, FiEdit2, FiTrash2, FiCode } from 'react-icons/fi'
import AdminPageHeader from '../../components/admin/AdminPageHeader'
import Spinner from '../../components/admin/Spinner'
import EmptyState from '../../components/admin/EmptyState'
import Modal from '../../components/admin/Modal'
import ConfirmDialog from '../../components/admin/ConfirmDialog'
import FormField from '../../components/admin/FormField'
import SelectField from '../../components/admin/SelectField'
import { useToast } from '../../context/ToastContext'
import { fetchSkills, createSkill, updateSkill, deleteSkill } from '../../services/skillService'
import './AdminSkills.css'

const CATEGORY_OPTIONS = [
  { value: 'FRONTEND', label: 'Frontend' },
  { value: 'BACKEND', label: 'Backend' },
  { value: 'DATABASE', label: 'Base de données' },
  { value: 'TOOLS', label: 'Outils & autres' }
]

const CATEGORY_LABELS = Object.fromEntries(CATEGORY_OPTIONS.map((o) => [o.value, o.label]))

const EMPTY_FORM = { name: '', category: 'FRONTEND', level: 70 }

export default function AdminSkills() {
  const { showToast } = useToast()

  const [skills, setSkills] = useState([])
  const [loading, setLoading] = useState(true)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    loadSkills()
  }, [])

  function loadSkills() {
    setLoading(true)
    fetchSkills()
      .then((data) => setSkills(Array.isArray(data) ? data : []))
      .catch(() => {
        setSkills([])
        showToast("Impossible de charger les compétences. L'API est-elle démarrée ?", 'error')
      })
      .finally(() => setLoading(false))
  }

  function openCreateModal() {
    setEditingId(null)
    setForm(EMPTY_FORM)
    setErrors({})
    setModalOpen(true)
  }

  function openEditModal(skill) {
    setEditingId(skill.id)
    setForm({ name: skill.name, category: skill.category, level: skill.level })
    setErrors({})
    setModalOpen(true)
  }

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: name === 'level' ? Number(value) : value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }))
  }

  function validate() {
    const next = {}
    if (!form.name.trim()) next.name = 'Le nom est requis.'
    if (form.level === '' || form.level === null || Number.isNaN(form.level)) {
      next.level = 'Le niveau est requis.'
    } else if (form.level < 0 || form.level > 100) {
      next.level = 'Le niveau doit être entre 0 et 100.'
    }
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
        const updated = await updateSkill(editingId, form)
        setSkills((prev) => prev.map((s) => (s.id === editingId ? updated : s)))
        showToast('Compétence mise à jour.')
      } else {
        const created = await createSkill(form)
        setSkills((prev) => [...prev, created])
        showToast('Compétence ajoutée.')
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
      await deleteSkill(deleteTarget.id)
      setSkills((prev) => prev.filter((s) => s.id !== deleteTarget.id))
      showToast('Compétence supprimée.')
      setDeleteTarget(null)
    } catch (err) {
      showToast('Échec de la suppression.', 'error')
    } finally {
      setDeleting(false)
    }
  }

  const grouped = CATEGORY_OPTIONS.map((cat) => ({
    ...cat,
    items: skills.filter((s) => s.category === cat.value)
  }))

  return (
    <div>
      <AdminPageHeader
        title="Compétences"
        description="Ajoutez, modifiez ou supprimez vos compétences techniques."
        actions={
          <button className="admin-btn admin-btn--primary" onClick={openCreateModal}>
            <FiPlus size={16} /> Ajouter
          </button>
        }
      />

      {loading && <Spinner label="Chargement des compétences…" />}

      {!loading && skills.length === 0 && (
        <EmptyState
          icon={<FiCode size={20} />}
          title="Aucune compétence pour le moment"
          description="Ajoutez votre première compétence pour qu'elle apparaisse sur la page publique."
          action={
            <button className="admin-btn admin-btn--primary" onClick={openCreateModal}>
              <FiPlus size={16} /> Ajouter une compétence
            </button>
          }
        />
      )}

      {!loading && skills.length > 0 && (
        <div className="skills-admin-groups">
          {grouped.filter((g) => g.items.length > 0).map((group) => (
            <div className="admin-card" key={group.value}>
              <h3 className="admin-card__title">{group.label} <span className="skills-admin-count">{group.items.length}</span></h3>
              <div className="skills-admin-list">
                {group.items.map((skill) => (
                  <div className="skill-row" key={skill.id}>
                    <div className="skill-row__info">
                      <span className="skill-row__name">{skill.name}</span>
                      <div className="skill-row__track">
                        <div className="skill-row__fill" style={{ width: `${skill.level}%` }} />
                      </div>
                      <span className="skill-row__level">{skill.level}%</span>
                    </div>
                    <div className="skill-row__actions">
                      <button className="admin-icon-btn" onClick={() => openEditModal(skill)} aria-label="Modifier">
                        <FiEdit2 size={15} />
                      </button>
                      <button className="admin-icon-btn admin-icon-btn--danger" onClick={() => setDeleteTarget(skill)} aria-label="Supprimer">
                        <FiTrash2 size={15} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <Modal title={editingId ? 'Modifier la compétence' : 'Nouvelle compétence'} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit} noValidate>
            <FormField label="Nom" name="name" value={form.name} onChange={handleChange} error={errors.name} required placeholder="React.js" />
            <SelectField label="Catégorie" name="category" value={form.category} onChange={handleChange} options={CATEGORY_OPTIONS} required />
            <FormField label="Niveau (%)" name="level" type="number" value={form.level} onChange={handleChange} error={errors.level} required />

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
          message={`Voulez-vous vraiment supprimer la compétence "${deleteTarget.name}" ? Cette action est irréversible.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}
    </div>
  )
}
