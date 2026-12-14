import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { save } from '../db.js'
import { auth, publicUser } from '../auth.js'
import { audit } from '../audit.js'
import { dec, enc } from '../crypto.js'
import { HttpError, wrap } from '../util.js'

const r = Router()
const view = (u) => ({ ...publicUser(u), phone: dec(u.phone), domisili: dec(u.domisili), verified: true })
r.get('/', auth('muzakki'), wrap((req, res) => res.json(view(req.user))))
r.put('/', auth('muzakki'), wrap((req, res) => {
  const name = String(req.body.name ?? req.user.name).trim()
  if (!name) throw new HttpError(400, 'Nama lengkap wajib diisi.')
  Object.assign(req.user, { name, phone: enc(String(req.body.phone || '').trim()), domisili: enc(String(req.body.domisili || '').trim()) })
  save(); audit(req, req.user, 'Perbarui Profil', 'Data Saya')
  res.json(view(req.user))
}))
r.put('/password', auth('muzakki'), wrap((req, res) => {
  const { oldPassword = '', newPassword = '' } = req.body
  if (!bcrypt.compareSync(String(oldPassword), req.user.passwordHash)) throw new HttpError(400, 'Kata sandi lama tidak sesuai.')
  if (String(newPassword).length < 8) throw new HttpError(400, 'Kata sandi baru minimal 8 karakter.')
  req.user.passwordHash = bcrypt.hashSync(String(newPassword), 8); save(); audit(req, req.user, 'Ubah Kata Sandi', 'Data Saya')
  res.json({ ok: true })
}))
export default r
