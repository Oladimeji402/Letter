export async function requestLetter(payload, options = {}) {
  const response = await fetch('/api/letters', {
    method: options.method || 'POST',
    headers: { 'content-type': 'application/json' },
    cache: 'no-store',
    body: options.method === 'GET' ? undefined : JSON.stringify(payload),
    ...(options.method === 'GET' ? {} : {}),
  })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || 'The request could not be completed.')
  return data
}

export async function readLetter(id) {
  const response = await fetch(`/api/letters?id=${encodeURIComponent(id)}`, { cache: 'no-store' })
  const data = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(data.error || 'This letter could not be found.')
  return data
}

export function credential() {
  return sessionStorage.getItem('love-letter-create-session') || ''
}

export function editTokenFromLocation() {
  const token = window.location.hash.slice(1)
  if (token) sessionStorage.setItem(`love-letter-edit-${window.location.pathname.split('/').pop()}`, token)
  return token || sessionStorage.getItem(`love-letter-edit-${window.location.pathname.split('/').pop()}`) || ''
}
