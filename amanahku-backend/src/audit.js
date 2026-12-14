import { db, save } from './db.js'
import { ROLE_LABEL, num } from './util.js'

const ip = (req) => (req.ip || '').replace('::ffff:', '').replace('::1', '127.0.0.1')

/** Menyamarkan email pada log (minimisasi data): budi@gmail.com -> b***@gmail.com */
const maskEmail = (e) => (typeof e === 'string' && e.includes('@') ? e[0] + '***' + e.slice(e.indexOf('@')) : null)

/** Catat aktivitas ke Log Audit (tampil di layar Admin). */
export function audit(req, user, aktivitas, modul, status = 'Berhasil') {
  const next = Math.max(0, ...db.logs.map((l) => num(l.id))) + 1
  db.logs.push({ id: 'LOG-' + String(next).padStart(5, '0'), waktu: new Date().toISOString(), nama: user?.name ?? maskEmail(req.body?.email) ?? 'Tidak dikenal',
    role: user ? ROLE_LABEL[user.role] : 'Tamu', userId: user?.id ?? null, aktivitas, modul, ip: ip(req), status })
  save()
}

/** Catat bahwa petugas mengakses data seorang muzakki (tampil di Privasi Data milik muzakki). */
export function logAccess(userId, oleh, data, tujuan) {
  if (!userId) return
  db.access.push({ id: 'ACC-' + (Math.max(0, ...db.access.map((a) => num(a.id))) + 1), userId, waktu: new Date().toISOString(), oleh: oleh.name, peran: ROLE_LABEL[oleh.role], data, tujuan })
  save()
}
