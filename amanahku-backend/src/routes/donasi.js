import { Router } from 'express'
import { db, save } from '../db.js'
import { auth } from '../auth.js'
import { audit, logAccess } from '../audit.js'
import { dec, enc } from '../crypto.js'
import { HttpError, JENIS, METODE, has, num, paginate, thisMonth, thisYear, wibDay, wibMonth, wrap } from '../util.js'

const r = Router()
const view = (d) => ({ id: d.id, nama: d.nama, jenis: d.jenis, nominal: d.nominal, tanggal: d.tanggal, metode: d.metode, status: d.status })
const detail = (d) => ({ ...view(d), doa: dec(d.doa), diverifikasiOleh: d.diverifikasiOleh ?? null, diverifikasiPada: d.diverifikasiPada ?? null })
const sorted = (a) => a.sort((x, y) => (y.tanggal > x.tanggal ? 1 : y.tanggal < x.tanggal ? -1 : num(y.id) - num(x.id)))
const latestMonth = () => { const t = db.donations.reduce((m, d) => (d.tanggal > m ? d.tanggal : m), ''); return t ? wibMonth(t) : thisMonth() }

/* ---------- Muzakki ---------- */
// Memberi donasi -> langsung muncul "Menunggu" di layar Amil
r.post('/', auth('muzakki'), wrap((req, res) => {
  const { jenis, metode, doa } = req.body, nominal = Math.round(Number(req.body.nominal))
  if (!JENIS.includes(jenis) || !METODE.includes(metode)) throw new HttpError(400, 'Jenis donasi atau metode pembayaran tidak valid.')
  if (!(nominal >= 1000)) throw new HttpError(400, 'Nominal donasi minimal Rp1.000.')
  const seq = Math.max(0, ...db.donations.map((x) => num(x.id))) + 1
  const d = { id: `DON-${thisYear()}-${String(seq).padStart(4, '0')}`, userId: req.user.id, nama: req.user.name, jenis, nominal, tanggal: new Date().toISOString(), metode, status: 'Menunggu', doa: enc(String(doa || '').trim()) }
  db.donations.push(d); save(); audit(req, req.user, 'Beri Donasi', 'Beri Donasi')
  res.status(201).json(view(d))
}))
// Riwayat donasi milik muzakki yang sedang login
r.get('/saya', auth('muzakki'), wrap((req, res) => {
  const mine = db.donations.filter((d) => d.userId === req.user.id), { search, jenis, status } = req.query
  const rows = sorted(mine.filter((d) => (!search || has(d.id, search)) && (!jenis || d.jenis === jenis) && (!status || d.status === status)))
  const p = paginate(rows, req.query, 5)
  res.json({ ...p, items: p.items.map(view), ringkasan: { total: mine.reduce((a, d) => a + d.nominal, 0), jumlah: mine.length,
    terverifikasi: mine.filter((d) => d.status === 'Terverifikasi').length, menunggu: mine.filter((d) => d.status === 'Menunggu').length } })
}))
r.get('/saya/:id', auth('muzakki'), wrap((req, res) => {
  const d = db.donations.find((x) => x.id === req.params.id && x.userId === req.user.id)
  if (!d) throw new HttpError(404, 'Donasi tidak ditemukan.')
  res.json(detail(d))
}))

/* ---------- Amil ---------- */
r.get('/ringkasan', auth('amil'), wrap((req, res) => {
  const bulan = latestMonth(), rows = db.donations.filter((d) => wibMonth(d.tanggal) === bulan)
  const last = rows.reduce((m, d) => (d.tanggal > m ? d.tanggal : m), ''), ver = rows.filter((d) => d.status === 'Terverifikasi').length
  res.json({ bulan, total: rows.reduce((a, d) => a + d.nominal, 0), jumlah: rows.length, hariIni: last ? rows.filter((d) => wibDay(d.tanggal) === wibDay(last)).length : 0,
    menunggu: db.donations.filter((d) => d.status === 'Menunggu').length, terverifikasi: ver, persenVerifikasi: rows.length ? Math.round((ver / rows.length) * 1000) / 10 : 0 })
}))
r.get('/', auth('amil'), wrap((req, res) => {
  const { search, jenis, status, tanggal } = req.query
  const rows = sorted(db.donations.filter((d) => (!tanggal || wibDay(d.tanggal) === tanggal) && (!search || has(d.id + d.nama, search)) && (!jenis || d.jenis === jenis) && (!status || d.status === status)))
  const p = paginate(rows, req.query); res.json({ ...p, items: p.items.map(view) })
}))
r.get('/:id', auth('amil'), wrap((req, res) => {
  const d = db.donations.find((x) => x.id === req.params.id)
  if (!d) throw new HttpError(404, 'Donasi tidak ditemukan.')
  logAccess(d.userId, req.user, 'Data donasi dan bukti bayar', 'Peninjauan donasi')
  res.json(detail(d))
}))
// Verifikasi -> status berubah, tercatat di Log Audit, dan dana masuk ke saldo penyaluran serta Laporan Agregat
r.post('/:id/verifikasi', auth('amil'), wrap((req, res) => {
  const d = db.donations.find((x) => x.id === req.params.id)
  if (!d) throw new HttpError(404, 'Donasi tidak ditemukan.')
  if (d.status === 'Terverifikasi') throw new HttpError(409, 'Donasi ini sudah terverifikasi.')
  Object.assign(d, { status: 'Terverifikasi', diverifikasiOleh: req.user.name, diverifikasiPada: new Date().toISOString() }); save()
  audit(req, req.user, 'Verifikasi Donasi', 'Daftar Donasi'); logAccess(d.userId, req.user, 'Data donasi dan bukti bayar', 'Verifikasi donasi')
  res.json(view(d))
}))
export default r
