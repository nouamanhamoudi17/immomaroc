import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
})

// Attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('immo_token')
  if (token) config.headers.Authorization = `Bearer ${token}`
  const lang = localStorage.getItem('immo_lang') || 'fr'
  config.headers['Accept-Language'] = lang
  return config
})

// Handle 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('immo_token')
      localStorage.removeItem('immo_user')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api

// ── Auth ────────────────────────────────────────────────────────────────────
export const authApi = {
  login:    (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  logout:   ()     => api.post('/auth/logout'),
  me:       ()     => api.get('/auth/me'),
  updateProfile: (data) => api.post('/auth/profile', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  changePassword: (data) => api.post('/auth/change-password', data),
  googleUrl: () => `${import.meta.env.VITE_API_URL || 'http://localhost:8000/api'}/auth/google`,
}

// ── Properties ───────────────────────────────────────────────────────────────
export const propertyApi = {
  list:       (params) => api.get('/properties', { params }),
  featured:   ()       => api.get('/properties/featured'),
  show:       (id)     => api.get(`/properties/${id}`),
  create:     (data)   => api.post('/properties', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update:     (id, data) => api.post(`/properties/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete:     (id)     => api.delete(`/properties/${id}`),
  myListings: (params) => api.get('/properties/my/listings', { params }),
  deleteImage:(id)     => api.delete(`/properties/images/${id}`),
}

// ── Favorites ────────────────────────────────────────────────────────────────
export const favoriteApi = {
  list:   ()   => api.get('/favorites'),
  toggle: (id) => api.post(`/favorites/${id}/toggle`),
  check:  (id) => api.get(`/favorites/${id}/check`),
}

// ── Messages ─────────────────────────────────────────────────────────────────
export const messageApi = {
  conversations: ()              => api.get('/messages/conversations'),
  thread:        (userId, propertyId) => api.get(`/messages/thread/${userId}`, { params: { property_id: propertyId } }),
  send:          (data)          => api.post('/messages', data),
  unreadCount:   ()              => api.get('/messages/unread-count'),
}

// ── Visits ───────────────────────────────────────────────────────────────────
export const visitApi = {
  request:        (data)       => api.post('/visits', data),
  myVisits:       ()           => api.get('/visits/my'),
  propertyVisits: (propertyId) => api.get(`/visits/property/${propertyId}`),
  updateStatus:   (id, data)   => api.patch(`/visits/${id}/status`, data),
}

// ── Rent ─────────────────────────────────────────────────────────────────────
export const rentApi = {
  request:      (data) => api.post('/rent-requests', data),
  myRequests:   ()     => api.get('/rent-requests/my'),
  updateStatus: (id, data) => api.patch(`/rent-requests/${id}/status`, data),
}

// ── Cities ───────────────────────────────────────────────────────────────────
export const cityApi = {
  list: () => api.get('/cities'),
}

// ── Admin ────────────────────────────────────────────────────────────────────
export const adminApi = {
  stats:           ()       => api.get('/admin/stats'),
  analytics:       ()       => api.get('/admin/analytics'),
  users:           (params) => api.get('/admin/users', { params }),
  updateUser:      (id, data) => api.patch(`/admin/users/${id}`, data),
  deleteUser:      (id)     => api.delete(`/admin/users/${id}`),
  properties:      (params) => api.get('/admin/properties', { params }),
  approveProperty: (id)     => api.post(`/admin/properties/${id}/approve`),
  rejectProperty:  (id, data) => api.post(`/admin/properties/${id}/reject`, data),
  toggleFeatured:  (id)     => api.post(`/admin/properties/${id}/toggle-featured`),
  sendBulkEmail:   (data)   => api.post('/admin/bulk-email', data),
}
