import { api } from './client'

export const fetchOptions = () => api.get('/meta/options').then(r => r.data)
