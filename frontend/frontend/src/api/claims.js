import { api } from './client'

export const submitClaim = (payload) => api.post('/claims', payload).then(r => r.data)

export const fetchClaims = (filters = {}) =>
  api.get('/claims', { params: filters }).then(r => r.data)

export const reviewClaim = (id, payload) =>
  api.patch(`/claims/${id}/review`, payload).then(r => r.data)
