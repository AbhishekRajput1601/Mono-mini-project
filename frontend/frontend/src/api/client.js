import axios from 'axios'

export const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
})

// Normalizes backend error payloads (ApiErrorResponse) into a single readable string.
export function extractErrorMessage(error) {
  const data = error?.response?.data
  if (data?.messages?.length) {
    return data.messages.join(' • ')
  }
  if (data?.error) return data.error
  if (error?.message) return error.message
  return 'Something went wrong. Please try again.'
}
