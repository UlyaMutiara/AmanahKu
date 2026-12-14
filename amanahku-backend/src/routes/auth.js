import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { db, save } from '../db.js'
import { auth, publicUser, signToken } from '../auth.js'
import { audit } from '../audit.js'
import { KEBIJAKAN } from '../policy.js'
import { HttpError, wrap } from '../util.js'

const r = Router()
r.post('/login', wrap((req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase(), password = String(req.body.password || '')
  if (!email || !password) throw new HttpError(400, 'Email dan kata sandi wajib diisi.')
  const u = db.users.find((x) => x.email === email)
  if (!u || !bcrypt.compareSync(password, u.passwordHash)) { audit(req, u, 'Percobaan Login', 'Autentikasi', 'Gagal'); throw new HttpError(401, 'Email atau kata sandi salah.') }
  if (u.status !== 'Aktif') { audit(req, u, 'Percobaan Login', 'Autentikasi', 'Gagal'); throw new HttpError(403, 'Akun Anda dinonaktifkan. Hubungi administrator.') }
  u.lastLogin = new Date().toISOString(); save(); audit(req, u, 'Login', 'Autentikasi')
  res.json({ token: signToken(u), user: publicUser(u) })
}))
r.post('/register', wrap((req, res) => {
  const name = String(req.body.name || '').trim(), email = String(req.body.email || '').trim().toLowerCase(), password = String(req.body.password || '')
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) throw new HttpError(400, 'Nama dan alamat email yang valid wajib diisi.')
  if (password.length < 8) throw new HttpError(400, 'Kata sandi minimal 8 karakter.')
  if (req.body.consent !== true) throw new HttpError(400, 'Anda harus menyetujui Kebijakan Privasi untuk mendaftar.')
  if (db.users.some((x) => x.email === email)) throw new HttpError(409, 'Email sudah terdaftar. Silakan masuk.')
  const u = { id: 'u' + (db.users.length + 1 + Math.floor(Math.random() * 1e4)), name, email, role: 'muzakki', status: 'Aktif', phone: null, domisili: null, lastLogin: new Date().toISOString(), passwordHash: bcrypt.hashSync(password, 8) }
  db.users.push(u); db.consents.push({ userId: u.id, versi: KEBIJAKAN.versi, waktu: new Date().toISOString() }); save(); audit(req, u, 'Registrasi Akun', 'Autentikasi')
  res.status(201).json({ token: signToken(u), user: publicUser(u) })
}))
r.get('/me', auth(), wrap((req, res) => res.json(publicUser(req.user))))
export default r
