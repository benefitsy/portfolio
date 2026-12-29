import api from './api'

/** Lecture publique du profil (utilisée aussi par les pages Accueil/À propos à terme). */
export async function fetchProfile() {
  const { data } = await api.get('/profile')
  return data
}

/** Mise à jour des informations textuelles du profil (espace admin). */
export async function updateProfile(payload) {
  const { data } = await api.put('/admin/profile', payload)
  return data
}

/** Upload de la photo de profil (multipart/form-data). */
export async function uploadProfilePhoto(file) {
  const formData = new FormData()
  formData.append('file', file)
  const { data } = await api.post('/admin/profile/photo', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  return data
}

/** Upload du CV PDF (multipart/form-data). */
export async function uploadProfileCv(file) {
  const formData = new FormData()
  formData.append('file', file)
  const { data } = await api.post('/admin/profile/cv', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  return data
}
