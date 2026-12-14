import { Platform } from 'react-native'
import { apiUrl } from '../config/env'

let token: string | null = null
let onUnauthorized: (() => void) | null = null
export const setToken = (t: string | null) => { token = t }
export const setUnauthorizedHandler = (f: (() => void) | null) => { onUnauthorized = f }

export class ApiError extends Error { status: number; constructor(status: number, message: string) { super(message); this.status = status } }
type Query = Record<string, string | number | undefined | null>
const qs = (q?: Query) => {
  const p = Object.entries(q ?? {}).filter(([, v]) => v !== undefined && v !== null && v !== '').map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(String(v))}`)
  return p.length ? '?' + p.join('&') : ''
}

async function raw(method: string, path: string, body?: unknown, query?: Query): Promise<Response> {
  let res: Response
  try {
    res = await fetch(apiUrl() + path + qs(query), {
      method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch { throw new ApiError(0, 'Tidak dapat terhubung ke server. Pastikan backend berjalan (jalankan "npm run dev" di folder amanahku-backend).') }
  if (!res.ok) {
    let msg = `Permintaan gagal (HTTP ${res.status})`
    try { msg = ((await res.json()) as { message?: string }).message ?? msg } catch { /* abaikan */ }
    if (res.status === 401 && token) onUnauthorized?.()
    throw new ApiError(res.status, msg)
  }
  return res
}
export const api = {
  get: async <T>(path: string, query?: Query) => (await raw('GET', path, undefined, query)).json() as Promise<T>,
  post: async <T>(path: string, body?: unknown) => (await raw('POST', path, body ?? {})).json() as Promise<T>,
  put: async <T>(path: string, body?: unknown) => (await raw('PUT', path, body ?? {})).json() as Promise<T>,
  del: async <T>(path: string) => (await raw('DELETE', path)).json() as Promise<T>,
  patch: async <T>(path: string, body?: unknown) => (await raw('PATCH', path, body ?? {})).json() as Promise<T>,
}
/** Mengunduh file dari backend (hanya web). */
export async function download(path: string, query: Query, filename: string) {
  if (Platform.OS !== 'web') throw new ApiError(0, 'Unduh file tersedia di versi web.')
  const blob = await (await raw('GET', path, undefined, query)).blob()
  const url = URL.createObjectURL(blob), a = document.createElement('a')
  a.href = url; a.download = filename; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url)
}
