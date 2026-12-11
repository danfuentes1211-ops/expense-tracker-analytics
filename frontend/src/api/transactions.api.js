import { apiRequest } from './client.js'

function toQuery(params) {
  const search = new URLSearchParams()
  Object.entries(params ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      search.set(key, value)
    }
  })
  const query = search.toString()
  return query ? `?${query}` : ''
}

export function listTransactions(params) {
  return apiRequest(`/transactions${toQuery(params)}`)
}

export function createTransaction(data) {
  return apiRequest('/transactions', { method: 'POST', body: data })
}

export function updateTransaction(id, data) {
  return apiRequest(`/transactions/${id}`, { method: 'PUT', body: data })
}

export function deleteTransaction(id) {
  return apiRequest(`/transactions/${id}`, { method: 'DELETE' })
}
