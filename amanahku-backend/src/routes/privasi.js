// Dasbor kedaulatan data (khusus Muzakki): hak akses, persetujuan, ekspor, hapus, dan Brankas E2EE.
import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { db, save } from '../db.js'
import { auth } from '../auth.js'
import { audit } from '../audit.js'
import { dec } from '../crypto.js'
import { KEBIJAKAN } from '../policy.js'
import { HttpError, paginate, wrap } from '../util.js'

const r = Router()
const M = auth('muzakki')
const desc = (a, b) => (b.waktu > a.waktu ? 1 : b.waktu < a.waktu ? -1 : 0)
const mine = (u, k) => db[k].filter((x) => x.userId === u.id)

r.get('/ringkasan', M, wrap((req, res) => {
  const acc = mine(req.user, 'access'), c = mine(req.user, 'consents')[0], v = mine(req.user, 'vault')[0]
  res.json({
    akses: { total: acc.length, amil: acc.filter((a) => a.peran === 'Amil').length, admin: acc.filter((a) => a.peran === 'Admin').length },
    persetujuan: c ? { versi: c.versi, waktu: c.waktu } : null, versiKebijakan: KEBIJAKAN.versi,
    brankas: { aktif: !!v, catatan: mine(req.user, 'vaultNotes').length }, donasi: mine(req.user, 'donations').length,
  })
}))

/* ---- Hak akses: siapa yang mengakses data saya ---- */
r.get('/akses', M, wrap((req, res) => {
  const rows = mine(req.user, 'access').filter((a) => !req.query.peran || a.peran === req.query.peran).sort(desc)
  res.json(paginate(rows, req.query, 5))
}))

/* ---- Persetujuan ---- */
r.post('/persetujuan', M, wrap((req, res) => {
  db.consents = db.consents.filter((c) => c.userId !== req.user.id)
  const c = { userId: req.user.id, versi: KEBIJAKAN.versi, waktu: new Date().toISOString() }
  db.consents.push(c); save(); audit(req, req.user, 'Persetujuan Privasi', 'Privasi Data')
  res.json({ versi: c.versi, waktu: c.waktu })
}))

/* ---- Ekspor: salinan seluruh data pribadi ---- */
r.get('/ekspor', M, wrap((req, res) => {
  const u = req.user, v = mine(u, 'vault')[0], c = mine(u, 'consents')[0]
  audit(req, u, 'Ekspor Data Pribadi', 'Privasi Data')
  res.json({
    diekspor: new Date().toISOString(), aplikasi: 'AmanahKu', versiKebijakan: KEBIJAKAN.versi,
    akun: { id: u.id, nama: u.name, email: u.email, peran: u.role, telepon: dec(u.phone), domisili: dec(u.domisili), loginTerakhir: u.lastLogin ?? null },
    persetujuan: c ? { versi: c.versi, waktu: c.waktu } : null,
    donasi: mine(u, 'donations').map((d) => ({ id: d.id, jenis: d.jenis, nominal: d.nominal, metode: d.metode, tanggal: d.tanggal, status: d.status, doa: dec(d.doa), diverifikasiOleh: d.diverifikasiOleh ?? null, diverifikasiPada: d.diverifikasiPada ?? null })),
    riwayatAkses: mine(u, 'access').sort(desc).map(({ waktu, oleh, peran, data, tujuan }) => ({ waktu, oleh, peran, data, tujuan })),
    brankas: { aktif: !!v, catatanTerenkripsi: mine(u, 'vaultNotes').map(({ id, iv, ct, dibuat }) => ({ id, dibuat, iv, ct })),
      keterangan: 'Isi brankas hanya berupa salinan terenkripsi (end-to-end); hanya Anda yang dapat membukanya dengan frasa sandi brankas.' },
  })
}))

/* ---- Hapus akun & data pribadi (hak penghapusan) ---- */
r.post('/hapus', M, wrap((req, res) => {
  const u = req.user
  if (req.body.konfirmasi !== 'HAPUS') throw new HttpError(400, 'Ketik HAPUS (huruf kapital) untuk mengonfirmasi.')
  if (!bcrypt.compareSync(String(req.body.password || ''), u.passwordHash)) throw new HttpError(400, 'Kata sandi tidak sesuai.')
  if (db.donations.some((d) => d.userId === u.id && d.status === 'Menunggu'))
    throw new HttpError(409, 'Masih ada donasi yang menunggu verifikasi. Akun dapat dihapus setelah semua donasi Anda diverifikasi Amil.')
  // Catatan keuangan dipertahankan secara anonim (pembukuan & audit); identitas dilepas.
  db.donations.filter((d) => d.userId === u.id).forEach((d) => { d.userId = null; d.nama = 'Hamba Allah'; d.doa = null })
  db.logs.forEach((l) => { if (l.userId === u.id || (!l.userId && l.role === 'Muzakki' && l.nama === u.name)) { l.nama = 'Pengguna terhapus'; l.userId = null } })
  for (const k of ['access', 'consents', 'vault', 'vaultNotes']) db[k] = db[k].filter((x) => x.userId !== u.id)
  db.users = db.users.filter((x) => x.id !== u.id)
  audit(req, { name: 'Pengguna terhapus', role: 'muzakki' }, 'Hapus Akun (Hak Penghapusan Data)', 'Privasi Data')
  save(); res.json({ ok: true })
}))

/* ---- Brankas Pribadi (E2EE): server hanya menyimpan data terenkripsi ---- */
const B64 = /^[A-Za-z0-9+/]+={0,2}$/
const okB64 = (s, max) => typeof s === 'string' && s.length > 0 && s.length <= max && B64.test(s)
const okBlob = (o, maxCt) => o && okB64(o.iv, 32) && okB64(o.ct, maxCt)
const noteId = () => 'NT-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)

r.get('/brankas', M, wrap((req, res) => {
  const v = mine(req.user, 'vault')[0]
  res.json({ aktif: !!v, salt: v?.salt, iter: v?.iter, verifier: v?.verifier, catatan: mine(req.user, 'vaultNotes').sort((a, b) => (b.dibuat > a.dibuat ? 1 : -1)).map(({ id, iv, ct, dibuat }) => ({ id, iv, ct, dibuat })) })
}))
r.post('/brankas', M, wrap((req, res) => {
  const { salt, iter, verifier } = req.body
  if (mine(req.user, 'vault').length) throw new HttpError(409, 'Brankas sudah aktif.')
  if (!okB64(salt, 64) || !Number.isInteger(iter) || iter < 100000 || iter > 2000000 || !okBlob(verifier, 200)) throw new HttpError(400, 'Data brankas tidak valid.')
  db.vault.push({ userId: req.user.id, salt, iter, verifier: { iv: verifier.iv, ct: verifier.ct }, dibuat: new Date().toISOString() })
  save(); audit(req, req.user, 'Aktifkan Brankas E2EE', 'Privasi Data'); res.status(201).json({ ok: true })
}))
r.delete('/brankas', M, wrap((req, res) => {
  db.vault = db.vault.filter((x) => x.userId !== req.user.id); db.vaultNotes = db.vaultNotes.filter((x) => x.userId !== req.user.id)
  save(); audit(req, req.user, 'Reset Brankas E2EE', 'Privasi Data'); res.json({ ok: true })
}))
r.post('/brankas/catatan', M, wrap((req, res) => {
  if (!mine(req.user, 'vault').length) throw new HttpError(400, 'Aktifkan brankas terlebih dahulu.')
  if (mine(req.user, 'vaultNotes').length >= 50) throw new HttpError(400, 'Batas 50 catatan tercapai.')
  if (!okBlob(req.body, 30000)) throw new HttpError(400, 'Data catatan tidak valid.')
  const n = { id: noteId(), userId: req.user.id, iv: req.body.iv, ct: req.body.ct, dibuat: new Date().toISOString() }
  db.vaultNotes.push(n); save(); res.status(201).json({ id: n.id, iv: n.iv, ct: n.ct, dibuat: n.dibuat })
}))
r.delete('/brankas/catatan/:id', M, wrap((req, res) => {
  const before = db.vaultNotes.length
  db.vaultNotes = db.vaultNotes.filter((x) => !(x.id === req.params.id && x.userId === req.user.id))
  if (db.vaultNotes.length === before) throw new HttpError(404, 'Catatan tidak ditemukan.')
  save(); res.json({ ok: true })
}))
export default r
