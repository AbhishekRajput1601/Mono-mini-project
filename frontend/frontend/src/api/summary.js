import { api } from './client'

export const fetchSummary = (department, month, year) =>
  api.get('/summary', { params: { department, month, year } }).then(r => r.data)
