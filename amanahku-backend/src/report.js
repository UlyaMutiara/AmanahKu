import { db } from './db.js'
import { CATS, CAT_OF, JENIS, nowWib, wibMonth } from './util.js'

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const ROMAN = ['I', 'II', 'III', 'IV']
const key = (y, m) => `${y}-${String(m).padStart(2, '0')}`
const monthsOf = (p) => { const y = +p.slice(0, 4), s = (+p.slice(6) - 1) * 3 + 1; return [0, 1, 2].map((i) => key(y, s + i)) }
const prevPeriod = (p) => { const y = +p.slice(0, 4), q = +p.slice(6); return q === 1 ? `${y - 1}-Q4` : `${y}-Q${q - 1}` }
export const currentPeriod = () => { const d = nowWib(); return `${d.getUTCFullYear()}-Q${Math.floor(d.getUTCMonth() / 3) + 1}` }
const label = (p) => { const q = +p.slice(6) - 1; return `Kuartal ${ROMAN[q]} ${p.slice(0, 4)} (${MON[q * 3]}–${MON[q * 3 + 2]})` }
/** Kuartal berjalan dan 3 kuartal sebelumnya. */
export function periodOptions() { let p = currentPeriod(); const out = []; for (let i = 0; i < 4; i++) { out.push({ value: p, label: label(p) }); p = prevPeriod(p) } return out }

const sum = (a) => a.reduce((x, d) => x + d.nominal, 0)
/** Rekap satu bulan dari transaksi nyata: donasi terverifikasi & penyaluran (selesai + dijadwalkan). */
function month(m, jf) {
  const don = db.donations.filter((d) => d.status === 'Terverifikasi' && wibMonth(d.tanggal) === m)
  const dis = db.disbursements.filter((d) => wibMonth(d.tanggal) === m && (!jf || d.jenis === jf))
  const jenis = {}; JENIS.forEach((j) => { const v = don.filter((d) => d.jenis === j); jenis[j] = { terima: sum(v), trx: v.length, salur: sum(dis.filter((d) => d.jenis === j)) } })
  const cat = [0, 0, 0, 0]; dis.forEach((d) => (cat[CAT_OF[d.asnaf]] += d.nominal))
  return { jenis, cat }
}
const tot = (d, jf, f) => JENIS.filter((j) => !jf || j === jf).reduce((a, j) => a + d.jenis[j][f], 0)
const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0)

export function buildReport(periode, jenisFilter = '') {
  const p = /^\d{4}-Q[1-4]$/.test(periode || '') ? periode : currentPeriod(), jf = JENIS.includes(jenisFilter) ? jenisFilter : ''
  const ms = monthsOf(p).map((m) => month(m, jf)), prev = monthsOf(prevPeriod(p)).map((m) => month(m, jf))
  const sumF = (arr, f) => arr.reduce((a, d) => a + tot(d, jf, f), 0)
  const terima = sumF(ms, 'terima'), salur = sumF(ms, 'salur'), prevTerima = sumF(prev, 'terima')
  const trend = [...prev, ...ms]
  const perJenis = (j) => ms.reduce((a, d) => a + d.jenis[j].terima, 0), allJ = JENIS.reduce((a, j) => a + perJenis(j), 0)
  const cat = [0, 1, 2, 3].map((i) => ms.reduce((a, d) => a + d.cat[i], 0)), catTotal = cat.reduce((a, b) => a + b, 0)
  return {
    periode: p, periodeLabel: label(p), jenis: jf || 'Semua Jenis Dana',
    stats: { penerimaan: terima, penyaluran: salur, saldo: terima - salur, transaksi: sumF(ms, 'trx'), pertumbuhan: prevTerima ? pct(terima - prevTerima, prevTerima) : null, rasio: pct(salur, terima) },
    trend: { labels: [...monthsOf(prevPeriod(p)), ...monthsOf(p)].map((m) => MON[+m.slice(5) - 1]), terima: trend.map((d) => tot(d, jf, 'terima') / 1e6), salur: trend.map((d) => tot(d, jf, 'salur') / 1e6) },
    komposisi: JENIS.map((j) => ({ nama: j, nominal: perJenis(j), persen: Math.round(pct(perJenis(j), allJ)) })),
    asnaf: CATS.map((nama, i) => ({ nama, nominal: cat[i], persen: Math.round(pct(cat[i], catTotal)) })),
    rekap: JENIS.filter((j) => !jf || j === jf).map((j) => ({ jenis: j, terima: perJenis(j), salur: ms.reduce((a, d) => a + d.jenis[j].salur, 0) })),
  }
}
