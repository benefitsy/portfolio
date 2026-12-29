import api from './api'

/**
 * Récupère les messages reçus (espace admin), paginés.
 * @param {Object} opts - { lu: boolean|null, page: number, size: number }
 */
export async function fetchMessages({ lu = null, page = 0, size = 10 } = {}) {
  const params = { page, size }
  if (lu !== null) params.lu = lu
  const { data } = await api.get('/admin/messages', { params })
  return data
}

export async function markMessageAsRead(id) {
  const { data } = await api.patch(`/admin/messages/${id}/read`)
  return data
}

export async function deleteMessage(id) {
  await api.delete(`/admin/messages/${id}`)
}
