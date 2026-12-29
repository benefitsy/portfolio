import api from './api'

export async function fetchSkills() {
  const { data } = await api.get('/skills')
  return data
}

export async function createSkill(payload) {
  const { data } = await api.post('/admin/skills', payload)
  return data
}

export async function updateSkill(id, payload) {
  const { data } = await api.put(`/admin/skills/${id}`, payload)
  return data
}

export async function deleteSkill(id) {
  await api.delete(`/admin/skills/${id}`)
}
