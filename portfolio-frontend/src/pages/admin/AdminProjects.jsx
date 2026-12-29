import { useEffect, useRef, useState } from 'react'
import { FiPlus, FiEdit2, FiTrash2, FiFolder, FiGithub, FiExternalLink, FiImage, FiX, FiUpload } from 'react-icons/fi'
import { assetUrl } from '../../config'
import AdminPageHeader from '../../components/admin/AdminPageHeader'
import Spinner from '../../components/admin/Spinner'
import EmptyState from '../../components/admin/EmptyState'
import Modal from '../../components/admin/Modal'
import ConfirmDialog from '../../components/admin/ConfirmDialog'
import FormField from '../../components/admin/FormField'
import { useToast } from '../../context/ToastContext'
import {
  fetchProjects, createProject, updateProject, deleteProject,
  addProjectImage, removeProjectImage
} from '../../services/projectService'
import './AdminProjects.css'

const EMPTY_FORM = {
  title: '', subtitle: '', description: '', stack: '', features: '', githubUrl: '', demoUrl: ''
}

function toCsv(text) {
  return text.split(',').map((t) => t.trim()).filter(Boolean).join(',')
}

export default function AdminProjects() {
  const { showToast } = useToast()
  const imageInputRef = useRef(null)

  const [projects, setProjects] = useState([])
  const [loading, setLoading] = useState(true)

  const [modalOpen, setModalOpen] = useState(false)
  const [editingProject, setEditingProject] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)

  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [imageDeleteTarget, setImageDeleteTarget] = useState(null)

  useEffect(() => {
    loadProjects()
  }, [])

  function loadProjects() {
    setLoading(true)
    fetchProjects()
      .then((data) => setProjects(Array.isArray(data) ? data : []))
      .catch(() => {
        setProjects([])
        showToast("Impossible de charger les réalisations. L'API est-elle démarrée ?", 'error')
      })
      .finally(() => setLoading(false))
  }

  function openCreateModal() {
    setEditingProject(null)
    setForm(EMPTY_FORM)
    setErrors({})
    setModalOpen(true)
  }

  function openEditModal(project) {
    setEditingProject(project)
    setForm({
      title: project.title,
      subtitle: project.subtitle || '',
      description: project.description || '',
      stack: Array.isArray(project.stack) ? project.stack.join(', ') : '',
      features: Array.isArray(project.features) ? project.features.join(', ') : '',
      githubUrl: project.githubUrl || '',
      demoUrl: project.demoUrl || ''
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
    if (!form.title.trim()) next.title = 'Le titre est requis.'
    return next
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const validation = validate()
    setErrors(validation)
    if (Object.keys(validation).length > 0) return

    const payload = {
      title: form.title.trim(),
      subtitle: form.subtitle.trim(),
      description: form.description.trim(),
      stack: toCsv(form.stack),
      features: toCsv(form.features),
      githubUrl: form.githubUrl.trim(),
      demoUrl: form.demoUrl.trim()
    }

    setSaving(true)
    try {
      if (editingProject) {
        const updated = await updateProject(editingProject.id, payload)
        setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
        setEditingProject(updated)
        showToast('Réalisation mise à jour.')
        setModalOpen(false)
      } else {
        const created = await createProject(payload)
        setProjects((prev) => [created, ...prev])
        showToast('Réalisation ajoutée. Vous pouvez maintenant ajouter des images.')
        setEditingProject(created)
        // On laisse le modal ouvert pour permettre l'ajout immédiat d'images.
      }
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
      await deleteProject(deleteTarget.id)
      setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id))
      showToast('Réalisation supprimée.')
      setDeleteTarget(null)
      if (editingProject?.id === deleteTarget.id) {
        setModalOpen(false)
      }
    } catch (err) {
      showToast('Échec de la suppression.', 'error')
    } finally {
      setDeleting(false)
    }
  }

  async function handleAddImage(e) {
    const file = e.target.files?.[0]
    if (!file || !editingProject) return
    setUploadingImage(true)
    try {
      const updated = await addProjectImage(editingProject.id, file)
      setEditingProject(updated)
      setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
      showToast('Image ajoutée.')
    } catch (err) {
      const msg = err.response?.data?.message || "Échec de l'envoi de l'image."
      showToast(msg, 'error')
    } finally {
      setUploadingImage(false)
      e.target.value = ''
    }
  }

  async function confirmRemoveImage() {
    if (!imageDeleteTarget || !editingProject) return
    try {
      await removeProjectImage(editingProject.id, imageDeleteTarget.id)
      const updatedImages = editingProject.images.filter((img) => img.id !== imageDeleteTarget.id)
      const updated = { ...editingProject, images: updatedImages }
      setEditingProject(updated)
      setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)))
      showToast('Image supprimée.')
    } catch (err) {
      showToast("Échec de la suppression de l'image.", 'error')
    } finally {
      setImageDeleteTarget(null)
    }
  }

  return (
    <div>
      <AdminPageHeader
        title="Réalisations"
        description="Gérez vos projets, leurs images et leurs liens."
        actions={
          <button className="admin-btn admin-btn--primary" onClick={openCreateModal}>
            <FiPlus size={16} /> Ajouter
          </button>
        }
      />

      {loading && <Spinner label="Chargement des réalisations…" />}

      {!loading && projects.length === 0 && (
        <EmptyState
          icon={<FiFolder size={20} />}
          title="Aucune réalisation pour le moment"
          description="Ajoutez votre premier projet pour qu'il apparaisse sur la page publique."
          action={
            <button className="admin-btn admin-btn--primary" onClick={openCreateModal}>
              <FiPlus size={16} /> Ajouter une réalisation
            </button>
          }
        />
      )}

      {!loading && projects.length > 0 && (
        <div className="proj-admin-grid">
          {projects.map((project) => (
            <div className="proj-admin-card admin-card" key={project.id}>
              <div className="proj-admin-card__thumb">
                {project.images?.[0]?.imageUrl ? (
                  <img src={assetUrl(project.images[0].imageUrl)} alt={project.title} />
                ) : (
                  <FiImage size={22} />
                )}
                {project.images?.length > 0 && (
                  <span className="proj-admin-card__count">{project.images.length} image(s)</span>
                )}
              </div>
              <div className="proj-admin-card__body">
                <h3 className="proj-admin-card__title">{project.title}</h3>
                <p className="proj-admin-card__subtitle">{project.subtitle}</p>
                <div className="proj-admin-card__stack">
                  {(project.stack || []).slice(0, 3).map((t) => <span key={t}>{t}</span>)}
                  {(project.stack?.length || 0) > 3 && <span>+{project.stack.length - 3}</span>}
                </div>
              </div>
              <div className="proj-admin-card__actions">
                <button className="admin-icon-btn" onClick={() => openEditModal(project)} aria-label="Modifier">
                  <FiEdit2 size={15} />
                </button>
                <button className="admin-icon-btn admin-icon-btn--danger" onClick={() => setDeleteTarget(project)} aria-label="Supprimer">
                  <FiTrash2 size={15} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <Modal
          title={editingProject ? `Modifier "${editingProject.title}"` : 'Nouvelle réalisation'}
          onClose={() => setModalOpen(false)}
          width={620}
        >
          <form onSubmit={handleSubmit} noValidate>
            <div className="admin-form-row">
              <FormField label="Titre" name="title" value={form.title} onChange={handleChange} error={errors.title} required />
              <FormField label="Sous-titre" name="subtitle" value={form.subtitle} onChange={handleChange} placeholder="Plateforme web — React / Spring Boot" />
            </div>
            <FormField label="Description" name="description" value={form.description} onChange={handleChange} textarea rows={3} />
            <FormField label="Technologies (séparées par des virgules)" name="stack" value={form.stack} onChange={handleChange} placeholder="React.js, Spring Boot, PostgreSQL" />
            <FormField label="Fonctionnalités (séparées par des virgules)" name="features" value={form.features} onChange={handleChange} textarea rows={2} placeholder="Authentification sécurisée, Gestion des produits, ..." />
            <div className="admin-form-row">
              <FormField label="Lien GitHub" name="githubUrl" value={form.githubUrl} onChange={handleChange} placeholder="https://github.com/…" />
              <FormField label="Lien démo" name="demoUrl" value={form.demoUrl} onChange={handleChange} placeholder="https://…" />
            </div>

            <div className="modal-form-actions">
              <button type="button" className="admin-btn admin-btn--ghost" onClick={() => setModalOpen(false)} disabled={saving}>
                Fermer
              </button>
              <button type="submit" className="admin-btn admin-btn--primary" disabled={saving}>
                {saving ? 'Enregistrement…' : editingProject ? 'Mettre à jour' : 'Créer le projet'}
              </button>
            </div>
          </form>

          {editingProject && (
            <div className="proj-images-section">
              <h4 className="proj-images-section__title">Images du projet</h4>

              <div className="proj-images-grid">
                {(editingProject.images || []).map((img) => (
                  <div className="proj-image-thumb" key={img.id}>
                    <img src={assetUrl(img.imageUrl)} alt={`Capture ${img.id}`} />
                    <button
                      type="button"
                      className="proj-image-thumb__remove"
                      onClick={() => setImageDeleteTarget({ id: img.id })}
                      aria-label="Supprimer l'image"
                    >
                      <FiX size={14} />
                    </button>
                  </div>
                ))}

                <button
                  type="button"
                  className="proj-image-add"
                  onClick={() => imageInputRef.current?.click()}
                  disabled={uploadingImage}
                >
                  {uploadingImage ? '…' : <><FiUpload size={18} /><span>Ajouter</span></>}
                </button>
              </div>

              <input
                ref={imageInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                hidden
                onChange={handleAddImage}
              />

              <div className="proj-quick-links">
                {editingProject.githubUrl && (
                  <a href={editingProject.githubUrl} target="_blank" rel="noopener noreferrer"><FiGithub size={14} /> Code</a>
                )}
                {editingProject.demoUrl && (
                  <a href={editingProject.demoUrl} target="_blank" rel="noopener noreferrer"><FiExternalLink size={14} /> Démo</a>
                )}
              </div>
            </div>
          )}
        </Modal>
      )}

      {deleteTarget && (
        <ConfirmDialog
          message={`Voulez-vous vraiment supprimer la réalisation "${deleteTarget.title}" ainsi que toutes ses images ? Cette action est irréversible.`}
          onConfirm={handleDelete}
          onCancel={() => setDeleteTarget(null)}
          loading={deleting}
        />
      )}

      {imageDeleteTarget && (
        <ConfirmDialog
          message="Voulez-vous vraiment supprimer cette image ?"
          onConfirm={confirmRemoveImage}
          onCancel={() => setImageDeleteTarget(null)}
        />
      )}
    </div>
  )
}
