import axios from 'axios'

export const api = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL || '', withCredentials: true, headers: { 'Content-Type': 'application/json' } })
let csrf
export async function refreshCsrf() {
  const { data } = await api.get('/api/csrf')
  csrf = data
  return data
}
api.interceptors.request.use(async config => {
  if (['post', 'put', 'patch', 'delete'].includes(config.method?.toLowerCase())) {
    if (!csrf) await refreshCsrf()
    config.headers[csrf.headerName] = csrf.token
  }
  return config
})
export function apiError(error) {
  const status = error?.response?.status
  if (status === 401) return 'Your session has expired. Please sign in again.'
  if (status === 403) return 'This action is not allowed. Refresh the page and try again.'
  if (status === 400) return error.response?.data?.error || 'Please check your details and try again.'
  if (status === 409) return error.response?.data?.error || 'That username is already taken.'
  if (status >= 500) return 'Echoo is having trouble right now. Please try again shortly.'
  return error.response?.data?.error || error.message || 'Something went wrong.'
}
