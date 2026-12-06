// Bridge to the local service's storage endpoints ("back up to this computer").
// Lets the app write/read/delete backup files in the app data directory that
// the installed desktop shell (or the manually started python_service) owns.
// Everything stays on 127.0.0.1; nothing leaves this machine.

import { EXECUTION_CONFIG } from './pythonRunner'

function baseUrl() {
  const { protocol, host, port } = EXECUTION_CONFIG
  return `${protocol}://${host}:${port}`
}

async function fetchWithTimeout(url, options = {}, timeoutMs = 6000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { ...options, signal: controller.signal })
  } finally {
    clearTimeout(timer)
  }
}

export const backupBridge = {
  // True when the local service is reachable (probes /health once).
  async available() {
    try {
      const res = await fetchWithTimeout(`${baseUrl()}/health`, { method: 'GET' }, 1500)
      if (!res.ok) return false
      const body = await res.json()
      return body && body.status === 'ready'
    } catch {
      return false
    }
  },

  // List backups already stored in the app data directory.
  async list() {
    try {
      const res = await fetchWithTimeout(`${baseUrl()}/backups`, { method: 'GET' }, 4000)
      if (!res.ok) return { ok: false, backups: [], error: `service returned ${res.status}` }
      const body = await res.json()
      return { ok: true, backups: Array.isArray(body.backups) ? body.backups : [] }
    } catch {
      return { ok: false, backups: [], error: 'service not reachable' }
    }
  },

  // Write `payloadText` (already-built export JSON) as a timestamped file.
  async create(payloadText, name) {
    try {
      const res = await fetchWithTimeout(
        `${baseUrl()}/backups`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name: name || '', payload: payloadText }),
        },
        8000,
      )
      const body = await res.json()
      return { ok: body.ok === true, error: body.error || null, file: body.file || null }
    } catch {
      return { ok: false, error: 'service not reachable' }
    }
  },

  async read(name) {
    try {
      const res = await fetchWithTimeout(`${baseUrl()}/backups/${encodeURIComponent(name)}`, { method: 'GET' }, 8000)
      if (!res.ok) return { ok: false, payload: null, error: `service returned ${res.status}` }
      const body = await res.json()
      return { ok: true, payload: body.payload || null }
    } catch {
      return { ok: false, payload: null, error: 'service not reachable' }
    }
  },

  async remove(name) {
    try {
      const res = await fetchWithTimeout(`${baseUrl()}/backups/${encodeURIComponent(name)}`, { method: 'DELETE' }, 5000)
      const body = await res.json()
      return { ok: body.ok === true }
    } catch {
      return { ok: false }
    }
  },
}