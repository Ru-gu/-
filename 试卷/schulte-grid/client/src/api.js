const TOKEN_KEY = 'schulte_token'
const GUEST_KEY = 'schulte_guest_id'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  if (token) localStorage.setItem(TOKEN_KEY, token)
  else localStorage.removeItem(TOKEN_KEY)
}

export function getGuestId() {
  let id = localStorage.getItem(GUEST_KEY)
  if (!id) {
    id = crypto.randomUUID()
    localStorage.setItem(GUEST_KEY, id)
  }
  return id
}

async function request(path, options = {}) {
  const headers = { 'Content-Type': 'application/json', ...options.headers }
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(`/api${path}`, { ...options, headers })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const err = new Error(data.error || 'REQUEST_FAILED')
    err.code = data.error
    err.status = res.status
    throw err
  }
  return data
}

export const api = {
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/auth/me'),
  startSession: (gridSize) =>
    request('/sessions/start', { method: 'POST', body: JSON.stringify({ gridSize }) }),
  submitScore: (body) => request('/scores', { method: 'POST', body: JSON.stringify(body) }),
  leaderboard: (size, period) => request(`/leaderboard?size=${size}&period=${period}`),
  myRuns: (size) => request(`/me/runs${size ? `?size=${size}` : ''}`),
}
