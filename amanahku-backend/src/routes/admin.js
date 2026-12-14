import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { db, save } from '../db.js'
import { auth } from '../auth.js'
import { audit, logAccess } from '../audit.js'
import { dec } from '../crypto.js'
import { HttpError, ROLE_LABEL, has, num, paginate, today, wibDay, wrap } from '../util.js'

const r = Router()
const userView = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role, roleLabel: ROLE_LABEL[u.role], status: u.status, lastLogin: u.lastLogin ?? null })
const logsSorted = () => [...db.logs].sort((a, b) => (b.waktu > a.waktu ? 1 : b.waktu < a.waktu ? -1 : num(b.id) - num(a.id)))

r.get('/log/ringkasan', auth('admin'), wrap((req, res) => {
  const ok = db.logs.filter((l) => l.aktivitas === 'Login' && l.status === 'Berhasil').length, fail = db.logs.filter((l) => l.aktivitas === 'Percobaan Login' && l.status === 'Gagal').length
  res.json({ total: db.logs.length, hariIni: db.logs.filter((l) => wibDay(l.waktu) === today()).length, hariIniTanggal: new Date().toISOString(),
    loginBerhasil: ok, persenBerhasil: ok + fail ? Math.round((ok / (ok + fail)) * 1000) / 10 : null, loginGagal: fail })
}))
r.get('/log', auth('admin'), wrap((req, res) => {
  const { search, role, status } = req.query
  res.json(paginate(logsSorted().filter((l) => (!search || has(l.id + l.nama + l.ip, search)) && (!role || l.role === role) && (!status || l.status === status)), req.query, 8))
}))
r.get('/pengguna', auth('admin'), wrap((req, res) => {
  const { search, role, status } = req.query
  res.json(db.users.filter((u) => (!search || has(u.name + u.email, search)) && (!role || ROLE_LABEL[u.role] === role) && (!status || u.status === status)).map(userView))
}))
r.get('/pengguna/:id', auth('admin'), wrap((req, res) => {
  const u = db.users.find((x) => x.id === req.params.id)
  if (!u) throw new HttpError(404, 'Pengguna tidak ditemukan.')
  if (u.role === 'muzakki') logAccess(u.id, req.user, 'Profil akun', 'Peninjauan status akun')
  res.json({ ...userView(u), phone: dec(u.phone), domisili: dec(u.domisili) })
}))
r.post('/pengguna', auth('admin'), wrap((req, res) => {
  const name = String(req.body.name || '').trim(), email = String(req.body.email || '').trim().toLowerCase(), { role, password = '' } = req.body
  if (!name || !/^\S+@\S+\.\S+$/.test(email)) throw new HttpError(400, 'Nama dan alamat email yang valid wajib diisi.')
  if (!ROLE_LABEL[role]) throw new HttpError(400, 'Peran tidak valid.')
  if (String(password).length < 8) throw new HttpError(400, 'Kata sandi minimal 8 karakter.')
  if (db.users.some((x) => x.email === email)) throw new HttpError(409, 'Email sudah terdaftar.')
  const u = { id: 'u' + (db.users.length + 1 + Math.floor(Math.random() * 1e4)), name, email, role, status: 'Aktif', passwordHash: bcrypt.hashSync(String(password), 8), lastLogin: null }
  db.users.push(u); save(); audit(req, req.user, 'Tambah Pengguna', 'Pengguna')
  res.status(201).json(userView(u))
}))
r.patch('/pengguna/:id', auth('admin'), wrap((req, res) => {
  const u = db.users.find((x) => x.id === req.params.id)
  if (!u) throw new HttpError(404, 'Pengguna tidak ditemukan.')
  if (!['Aktif', 'Nonaktif'].includes(req.body.status)) throw new HttpError(400, 'Status tidak valid.')
  if (u.id === req.user.id) throw new HttpError(400, 'Anda tidak dapat menonaktifkan akun sendiri.')
  u.status = req.body.status; save(); audit(req, req.user, 'Ubah Status Pengguna', 'Pengguna')
  if (u.role === 'muzakki') logAccess(u.id, req.user, 'Profil akun', 'Pembaruan status akun')
  res.json(userView(u))
}))
export default r
