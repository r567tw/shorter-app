const apiOrigin = (import.meta.env.VITE_API_ORIGIN || '').replace(/\/$/, '')
const shortOrigin = (
  import.meta.env.VITE_SHORT_URL_ORIGIN ||
  apiOrigin ||
  (import.meta.env.DEV ? __DEV_SHORT_URL_ORIGIN__ : window.location.origin)
).replace(/\/$/, '')
const shortUrlBase = (import.meta.env.VITE_SHORT_URL_BASE || `${shortOrigin}/s`).replace(/\/+$/, '')

export function shortLink(code) {
  return `${shortUrlBase}/${encodeURIComponent(code)}`
}

export async function request(path, { method = 'GET', token, body } = {}) {
  const headers = { Accept: 'application/json' }
  if (token) headers.Authorization = `Bearer ${token}`
  if (body !== undefined) headers['Content-Type'] = 'application/json'

  const response = await fetch(`${apiOrigin}/api${path}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  const data = await response.json().catch(() => null)

  if (!response.ok || !data) {
    const message = Object.values(data?.errors || {}).flat()[0] ||
      data?.message || '連線發生問題，請稍後再試。'
    throw Object.assign(new Error(message), { status: response.status })
  }

  return data
}
