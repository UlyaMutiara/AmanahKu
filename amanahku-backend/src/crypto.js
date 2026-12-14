// Enkripsi field data pribadi saat disimpan (at-rest): AES-256-GCM.
// Kunci: env DATA_KEY (hex 64 karakter / base64 32 byte) atau dibuat otomatis di data/.data-key.
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { db, save } from './db.js'

const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'data')
function loadKey() {
  const env = process.env.DATA_KEY
  if (env) {
    const k = Buffer.from(env, /^[0-9a-f]{64}$/i.test(env) ? 'hex' : 'base64')
    if (k.length !== 32) throw new Error('DATA_KEY harus 32 byte (hex 64 karakter atau base64).')
    return k
  }
  const file = path.join(dir, '.data-key')
  fs.mkdirSync(dir, { recursive: true })
  if (fs.existsSync(file)) return Buffer.from(fs.readFileSync(file, 'utf8').trim(), 'hex')
  const k = crypto.randomBytes(32); fs.writeFileSync(file, k.toString('hex'), { mode: 0o600 }); return k
}
const KEY = loadKey()
const PREFIX = 'enc:v1:'
export const isEnc = (v) => typeof v === 'string' && v.startsWith(PREFIX)

export function enc(v) {
  if (v == null || v === '') return null
  if (isEnc(v)) return v
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv('aes-256-gcm', KEY, iv)
  const ct = Buffer.concat([c.update(String(v), 'utf8'), c.final()])
  return PREFIX + [iv, c.getAuthTag(), ct].map((b) => b.toString('base64')).join('.')
}
export function dec(v) {
  if (!isEnc(v)) return v ?? null                       // data lama (belum terenkripsi) tetap terbaca
  try {
    const [iv, tag, ct] = v.slice(PREFIX.length).split('.').map((s) => Buffer.from(s, 'base64'))
    const d = crypto.createDecipheriv('aes-256-gcm', KEY, iv); d.setAuthTag(tag)
    return Buffer.concat([d.update(ct), d.final()]).toString('utf8')
  } catch { return null }
}
/** Mengenkripsi data lama yang masih berupa teks biasa (dijalankan saat server start). */
export function encryptAtRest() {
  let n = 0
  db.users.forEach((u) => ['phone', 'domisili'].forEach((f) => { if (u[f] && !isEnc(u[f])) { u[f] = enc(u[f]); n++ } }))
  db.donations.forEach((d) => { if (d.doa && !isEnc(d.doa)) { d.doa = enc(d.doa); n++ } })
  if (n) { save(); console.log(`Enkripsi data pribadi: ${n} field lama dienkripsi.`) }
}
