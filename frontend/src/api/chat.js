import { api } from './client'
export const chatApi = {
  async search(q) { const { data } = await api.get('/api/users', { params: { q } }); return data },
  async conversations() { const { data } = await api.get('/api/conversations'); return data },
  async history(peer) { const { data } = await api.get(`/api/message/${encodeURIComponent(peer)}`, { params: { before: Number.MAX_SAFE_INTEGER } }); return data },
  async send(recipient, body) { const { data } = await api.post('/api/message', { recipient, body }); return data }
}
