import api from './api'

export async function fetchProjects() {
  const { data } = await api.get('/projects')
  return data
}

export async function createProject(payload) {
  const { data } = await api.post('/admin/projects', payload)
  return data
}

export async function updateProject(id, payload) {
  const { data } = await api.put(`/admin/projects/${id}`, payload)
  return data
}

export async function deleteProject(id) {
  await api.delete(`/admin/projects/${id}`)
}

export async function addProjectImage(id, file) {
  const formData = new FormData()
  formData.append('file', file)
  const { data } = await api.post(`/admin/projects/${id}/images`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
  return data
}

export async function removeProjectImage(projectId, imageId) {
  await api.delete(`/admin/projects/${projectId}/images/${imageId}`)
}
