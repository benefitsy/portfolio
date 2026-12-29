import api from './api'

export async function fetchEducations() {
  const { data } = await api.get('/educations')
  return data
}

export async function createEducation(payload) {
  const { data } = await api.post('/admin/educations', payload)
  return data
}

export async function updateEducation(id, payload) {
  const { data } = await api.put(`/admin/educations/${id}`, payload)
  return data
}

export async function deleteEducation(id) {
  await api.delete(`/admin/educations/${id}`)
}
