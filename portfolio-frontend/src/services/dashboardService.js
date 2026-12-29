import api from './api'

export async function fetchDashboardStats() {
  const { data } = await api.get('/admin/dashboard')
  return data
}
