import api from './api'

export async function fetchExperiences() {
  const { data } = await api.get('/experiences')
  return data
}

export async function createExperience(payload) {
  const { data } = await api.post('/admin/experiences', payload)
  return data
}

export async function updateExperience(id, payload) {
  const { data } = await api.put(`/admin/experiences/${id}`, payload)
  return data
}

export async function deleteExperience(id) {
  await api.delete(`/admin/experiences/${id}`)
}
