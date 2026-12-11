const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api'

export function getToken() {
  return localStorage.getItem('token')
}

export async function apiRequest(path, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' }

  if (auth) {
    const token = getToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  const response = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  const text = await response.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = { raw: text }
  }

  if (!response.ok) {
    const error = new Error(data?.error || data?.detail || `Error ${response.status}`)
    error.status = response.status
    error.data = data
    throw error
  }

  return data
}
