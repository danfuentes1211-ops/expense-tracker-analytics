import { apiRequest } from './client.js'

export function getDashboardSummary(params = {}) {
  return apiRequest('/analytics/dashboard-summary', { method: 'POST', body: params })
}

export function getAnomalies(params = {}) {
  return apiRequest('/analytics/anomalies', { method: 'POST', body: params })
}

export function getForecast(params = {}) {
  return apiRequest('/analytics/forecast', { method: 'POST', body: params })
}
