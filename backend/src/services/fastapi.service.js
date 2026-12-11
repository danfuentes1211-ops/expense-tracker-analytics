import { env } from '../config/env.js'

async function post(path, payload) {
  let response

  try {
    response = await fetch(`${env.fastapiUrl}${path}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(env.internalKey ? { 'X-Internal-Key': env.internalKey } : {}),
      },
      body: JSON.stringify(payload),
    })
  } catch {
    const error = new Error('No se pudo conectar con el servicio de analisis (FastAPI)')
    error.status = 503
    throw error
  }

  const text = await response.text()
  let data = null
  try {
    data = text ? JSON.parse(text) : null
  } catch {
    data = { raw: text }
  }

  if (!response.ok) {
    const error = new Error(
      data?.detail || data?.error || `FastAPI respondio con estado ${response.status}`,
    )
    error.status = response.status >= 500 ? 502 : response.status
    error.details = data
    throw error
  }

  return data
}

export function fetchAnomalies(payload) {
  return post('/api/v1/analytics/anomalies', payload)
}

export function fetchForecast(payload) {
  return post('/api/v1/analytics/forecast', payload)
}

export function fetchDashboardSummary(payload) {
  return post('/api/v1/analytics/dashboard-summary', payload)
}
