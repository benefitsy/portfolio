import { useEffect, useRef, useState } from 'react'
import { FiSave, FiUpload, FiFileText, FiImage, FiUser } from 'react-icons/fi'
import { assetUrl } from '../../config'
import AdminPageHeader from '../../components/admin/AdminPageHeader'
import FormField from '../../components/admin/FormField'
import Spinner from '../../components/admin/Spinner'
import { useToast } from '../../context/ToastContext'
import { fetchProfile, updateProfile, uploadProfilePhoto, uploadProfileCv } from '../../services/profileService'
import './AdminProfile.css'

const EMPTY_FORM = {
  fullName: '', title: '', quote: '', bio: '',
  address: '', phone: '', email: '', githubUrl: '', linkedinUrl: ''
}

export default function AdminProfile() {
  const { showToast } = useToast()
  const photoInputRef = useRef(null)
  const cvInputRef = useRef(null)

  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [uploadingCv, setUploadingCv] = useState(false)

  useEffect(() => {
    let active = true
    fetchProfile()
      .then((raw) => {
        if (!active) return
        const data = raw && typeof raw === 'object' ? raw : {}
        setProfile(data)
        setForm({
          fullName: data.fullName || '',
          title: data.title || '',
          quote: data.quote || '',
          bio: data.bio || '',
          address: data.address || '',
          phone: data.phone || '',
          email: data.email || '',
          githubUrl: data.githubUrl || '',
          linkedinUrl: data.linkedinUrl || ''
        })
      })
      .catch(() => showToast("Impossible de charger le profil. L'API est-elle démarrée ?", 'error'))
      .finally(() => active && setLoading(false))
    return () => { active = false }
  }, [showToast])

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }))
  }

  function validate() {
    const next = {}
    if (!form.fullName.trim()) next.fullName = 'Le nom complet est requis.'
    if (!form.title.trim()) next.title = 'Le titre est requis.'
    if (!form.email.trim()) {
      next.email = "L'email est requis."
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      next.email = "Format d'email invalide."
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
      const updated = await updateProfile(form)
      setProfile(updated)
      showToast('Profil mis à jour avec succès.')
    } catch (err) {
      showToast("Échec de l'enregistrement. Réessayez plus tard.", 'error')
    } finally {
      setSaving(false)
    }
  }

  async function handlePhotoChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingPhoto(true)
    try {
      const updated = await uploadProfilePhoto(file)
      setProfile(updated)
      showToast('Photo de profil mise à jour.')
    } catch (err) {
      const msg = err.response?.data?.message || "Échec de l'envoi de la photo."
      showToast(msg, 'error')
    } finally {
      setUploadingPhoto(false)
      e.target.value = ''
    }
  }

  async function handleCvChange(e) {
    const file = e.target.files?.[0]
    if (!file) return
    setUploadingCv(true)
    try {
      const updated = await uploadProfileCv(file)
      setProfile(updated)
      showToast('CV mis à jour.')
    } catch (err) {
      const msg = err.response?.data?.message || "Échec de l'envoi du CV."
      showToast(msg, 'error')
    } finally {
      setUploadingCv(false)
      e.target.value = ''
    }
  }

  if (loading) {
    return (
      <div>
        <AdminPageHeader title="Profil" description="Gérez vos informations personnelles, votre photo et votre CV." />
        <Spinner label="Chargement du profil…" />
      </div>
    )
  }

  return (
    <div>
      <AdminPageHeader title="Profil" description="Gérez vos informations personnelles, votre photo et votre CV." />

      <div className="admin-profile__grid">
        {/* ===== Colonne formulaire ===== */}
        <form className="admin-profile__form" onSubmit={handleSubmit} noValidate>
          <div className="admin-card">
            <h3 className="admin-card__title">Informations générales</h3>

            <div className="admin-form-row">
              <FormField label="Nom complet" name="fullName" value={form.fullName} onChange={handleChange} error={errors.fullName} required />
              <FormField label="Titre" name="title" value={form.title} onChange={handleChange} error={errors.title} required placeholder="Développeur Full-Stack" />
            </div>

            <FormField label="Citation" name="quote" value={form.quote} onChange={handleChange} placeholder="Une phrase qui vous représente" />
            <FormField label="Bio" name="bio" value={form.bio} onChange={handleChange} textarea rows={4} />

            <div className="admin-form-row">
              <FormField label="Adresse" name="address" value={form.address} onChange={handleChange} />
              <FormField label="Téléphone" name="phone" value={form.phone} onChange={handleChange} />
            </div>

            <FormField label="Email" name="email" type="email" value={form.email} onChange={handleChange} error={errors.email} required />

            <div className="admin-form-row">
              <FormField label="GitHub" name="githubUrl" value={form.githubUrl} onChange={handleChange} placeholder="https://github.com/…" />
              <FormField label="LinkedIn" name="linkedinUrl" value={form.linkedinUrl} onChange={handleChange} placeholder="https://linkedin.com/in/…" />
            </div>

            <button type="submit" className="admin-btn admin-btn--primary" disabled={saving}>
              <FiSave size={16} />
              {saving ? 'Enregistrement…' : 'Enregistrer les modifications'}
            </button>
          </div>
        </form>

        {/* ===== Colonne médias ===== */}
        <div className="admin-profile__media">
          <div className="admin-card">
            <h3 className="admin-card__title">Photo de profil</h3>
            <div className="admin-profile__photo-preview">
              {profile?.photoUrl ? (
                <img src={assetUrl(profile.photoUrl)} alt="Photo de profil" />
              ) : (
                <FiUser size={32} />
              )}
            </div>
            <input
              ref={photoInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              hidden
              onChange={handlePhotoChange}
            />
            <button
              type="button"
              className="admin-btn admin-btn--ghost"
              onClick={() => photoInputRef.current?.click()}
              disabled={uploadingPhoto}
            >
              <FiImage size={16} />
              {uploadingPhoto ? 'Envoi…' : 'Changer la photo'}
            </button>
          </div>

          <div className="admin-card">
            <h3 className="admin-card__title">CV (PDF)</h3>
            <p className="admin-profile__cv-status">
              {profile?.cvUrl ? (
                <a href={assetUrl(profile.cvUrl)} target="_blank" rel="noopener noreferrer">
                  <FiFileText size={15} /> Voir le CV actuel
                </a>
              ) : (
                <span className="admin-profile__cv-empty">Aucun CV n'a encore été ajouté.</span>
              )}
            </p>
            <input
              ref={cvInputRef}
              type="file"
              accept="application/pdf"
              hidden
              onChange={handleCvChange}
            />
            <button
              type="button"
              className="admin-btn admin-btn--ghost"
              onClick={() => cvInputRef.current?.click()}
              disabled={uploadingCv}
            >
              <FiUpload size={16} />
              {uploadingCv ? 'Envoi…' : 'Mettre à jour le CV'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
