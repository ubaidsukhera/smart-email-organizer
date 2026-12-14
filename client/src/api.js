async function request(path, options) {
  const res = await fetch(path, options)
  if (!res.ok) {
    const body = await res.json().catch(() => ({}))
    throw Object.assign(new Error(body.error || `${path} failed with ${res.status}`), { status: res.status })
  }
  return res.json()
}

const send = (method, path, body) =>
  request(path, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })

// null means signed out
export async function getMe() {
  try {
    return await request('/api/me')
  } catch (err) {
    if (err.status === 401) return null
    throw err
  }
}

export const logout = () => send('POST', '/auth/logout')
export const startSync = () => send('POST', '/api/sync')
export const getSyncStatus = () => request('/api/sync/status')
export const getOpportunities = () => request('/api/opportunities')
export const getTrackedOpportunities = () => request('/api/opportunities?tracked=1')
export const getStand = month => request(month === undefined ? '/api/stand' : `/api/stand?month=${encodeURIComponent(month)}`)
export const getCv = () => request('/api/cv')
export const saveCvSkills = skills => send('PUT', '/api/cv/skills', { skills })

export async function getOpportunity(id) {
  try {
    return await request(`/api/opportunities/${id}`)
  } catch (err) {
    if (err.status === 404) return null
    throw err
  }
}

export const getOpportunityEmail = id => request(`/api/opportunities/${id}/email`)
export const updateOpportunity = (id, changes) => send('PATCH', `/api/opportunities/${id}`, changes)

export function uploadCv(file) {
  const body = new FormData()
  body.set('file', file)
  return request('/api/cv', { method: 'POST', body })
}

export const deleteAccount = () => request('/api/account', { method: 'DELETE' })
