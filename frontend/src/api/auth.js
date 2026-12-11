import { api, refreshCsrf } from './client'
export const authApi = {
  async login(username, password) { await refreshCsrf(); const body = new URLSearchParams({ username, password }); const { data } = await api.post('/api/login', body, { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }); await refreshCsrf(); return data },
  async register(values) { const { data } = await api.post('/api/register', values); return data },
  async me() { const { data } = await api.get('/api/me'); return data },
  async logout() { await api.post('/logout'); await refreshCsrf() }
}
