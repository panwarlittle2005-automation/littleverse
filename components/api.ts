export async function post(path: string, data: unknown = {}) {
  const r = await fetch('/api/' + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-lv': '1' },
    body: JSON.stringify(data),
    keepalive: path === 'event',
  })
  const b = await r.json()
  if (!r.ok) throw new Error(b.error || 'Could not save changes.')
  return b
}
export function read(key: string, fallback = '') {
  try {
    return localStorage.getItem('lv.' + key) ?? fallback
  } catch {
    return fallback
  }
}
export function save(key: string, value: string) {
  try {
    localStorage.setItem('lv.' + key, value)
  } catch {}
}
export function track(event: string, subject = '', value = 1) {
  if (read('analytics') === 'yes')
    post('event', {
      event,
      subject,
      device: matchMedia('(max-width: 760px)').matches ? 'Mobile' : 'Desktop',
      value,
    }).catch(() => {})
}
