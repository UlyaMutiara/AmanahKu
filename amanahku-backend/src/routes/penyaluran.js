import { Router } from 'express'
import { db, save } from '../db.js'
import { auth } from '../auth.js'
import { audit } from '../audit.js'
import { ASNAF, HttpError, JENIS, has, num, paginate, rp, thisMonth, thisYear, wibMonth, wrap } from '../util.js'

const r = Router()
const sorted = (a) => a.sort((x, y) => (y.tanggal > x.tanggal ? 1 : y.tanggal < x.tanggal ? -1 : num(y.id) - num(x.id)))
const latestMonth = () => { const t = db.disbursements.reduce((m, d) => (d.tanggal > m ? d.tanggal : m), ''); return t ? wibMonth(t) : thisMonth() }
/** Dana yang boleh disalurkan per jenis = donasi terverifikasi - semua penyaluran (selesai & dijadwalkan). */
const tersedia = () => Object.fromEntries(JENIS.map((j) => [j,
  db.donations.filter((d) => d.jenis === j && d.status === 'Terverifikasi').reduce((a, d) => a + d.nominal, 0) - db.disbursements.filter((d) => d.jenis === j).reduce((a, d) => a + d.nominal, 0)]))

r.get('/ringkasan', auth('amil'), wrap((req, res) => {
  const bulan = latestMonth(), rows = db.disbursements.filter((d) => wibMonth(d.tanggal) === bulan)
  const penerima = [...new Map(sorted([...db.disbursements]).map((d) => [d.penerima.toLowerCase(), d.penerima])).values()].slice(0, 8)
  res.json({ bulan, danaTersalur: rows.filter((d) => d.status === 'Selesai').reduce((a, d) => a + d.nominal, 0), total: rows.length,
    selesai: rows.filter((d) => d.status === 'Selesai').length, menunggu: rows.filter((d) => d.status === 'Menunggu').length, tersedia: tersedia(), penerima })
}))
r.get('/', auth('amil'), wrap((req, res) => {
  const { search, jenis, status } = req.query
  res.json(paginate(sorted(db.disbursements.filter((d) => (!search || has(d.id + d.penerima, search)) && (!jenis || d.jenis === jenis) && (!status || d.status === status))), req.query))
}))
// Amil menyalurkan dana ke penerima tujuan (mis. Yayasan Bani Ismail)
r.post('/', auth('amil'), wrap((req, res) => {
  const { asnaf, jenis, status = 'Selesai' } = req.body, penerima = String(req.body.penerima || '').trim(), keterangan = String(req.body.keterangan || '').trim(), nominal = Math.round(Number(req.body.nominal))
  if (penerima.length < 3) throw new HttpError(400, 'Tujuan / penerima penyaluran wajib diisi (mis. Yayasan Bani Ismail).')
  if (!ASNAF.includes(asnaf) || !JENIS.includes(jenis) || !['Selesai', 'Menunggu'].includes(status)) throw new HttpError(400, 'Asnaf, jenis dana, atau status tidak valid.')
  if (!(nominal >= 1000)) throw new HttpError(400, 'Nominal penyaluran minimal Rp1.000.')
  const sisa = tersedia()[jenis]
  if (nominal > sisa) throw new HttpError(400, `Dana ${jenis} tidak mencukupi. Tersedia ${rp(Math.max(0, sisa))}.`)
  const seq = Math.max(0, ...db.disbursements.map((x) => num(x.id))) + 1
  const d = { id: `PNY-${thisYear()}-${String(seq).padStart(3, '0')}`, penerima, asnaf, jenis, nominal, keterangan: keterangan || null, tanggal: new Date().toISOString(), status, dibuatOleh: req.user.name }
  db.disbursements.push(d); save(); audit(req, req.user, 'Salurkan Dana', 'Penyaluran')
  res.status(201).json(d)
}))
r.post('/:id/selesai', auth('amil'), wrap((req, res) => {
  const d = db.disbursements.find((x) => x.id === req.params.id)
  if (!d) throw new HttpError(404, 'Catatan penyaluran tidak ditemukan.')
  d.status = 'Selesai'; save(); audit(req, req.user, 'Selesaikan Penyaluran', 'Penyaluran')
  res.json(d)
}))
export default r
