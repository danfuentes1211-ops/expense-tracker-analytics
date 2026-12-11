import { apiRequest } from './client.js'

export function login(email, password) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: { email, password },
    auth: false,
  })
}

export function register(name, email, password) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: { name, email, password },
    auth: false,
  })
}

export function fetchMe() {
  return apiRequest('/auth/me')
}
