export class HttpError extends Error { constructor(status, message) { super(message); this.status = status } }
export const wrap = (fn) => (req, res, next) => { try { fn(req, res) } catch (e) { next(e) } }
/** Kunci bulan (YYYY-MM) dan hari (YYYY-MM-DD) menurut WIB (UTC+7). */
const wibDate = (iso) => new Date(new Date(iso).getTime() + 7 * 3600e3).toISOString()
export const wibMonth = (iso) => wibDate(iso).slice(0, 7)
export const wibDay = (iso) => wibDate(iso).slice(0, 10)
export const num = (id) => Number(String(id).split('-').pop())
export function paginate(arr, q, def = 4) {
  const pageSize = Math.min(100, Math.max(1, Number(q.pageSize) || def))
  const total = arr.length
  const page = Math.min(Math.max(1, Number(q.page) || 1), Math.max(1, Math.ceil(total / pageSize)))
  return { items: arr.slice((page - 1) * pageSize, page * pageSize), total, page, pageSize }
}
export const has = (text, q) => String(text).toLowerCase().includes(String(q || '').trim().toLowerCase())
export const ROLE_LABEL = { muzakki: 'Muzakki', amil: 'Amil', bendahara: 'Bendahara', admin: 'Admin' }
export const JENIS = ['Zakat Maal', 'Infak', 'Zakat Fitrah', 'Sedekah']
export const METODE = ['Virtual Account', 'Transfer Bank', 'QRIS']
export const ASNAF = ['Fakir', 'Miskin', 'Amil', 'Mualaf', 'Riqab', 'Gharimin', 'Fi Sabilillah', 'Ibnu Sabil', 'Pendidikan', 'Bantuan Sosial']
export const CATS = ['Fakir & Miskin', 'Ibnu Sabil & Gharimin', 'Fi Sabilillah (Pendidikan & Dakwah)', 'Amil & Mualaf']
export const CAT_OF = { Fakir: 0, Miskin: 0, 'Bantuan Sosial': 0, Gharimin: 1, 'Ibnu Sabil': 1, Riqab: 1, 'Fi Sabilillah': 2, Pendidikan: 2, Amil: 3, Mualaf: 3 }

/** Waktu sekarang dalam WIB (UTC+7), dibaca lewat getUTC*. */
export const nowWib = () => new Date(Date.now() + 7 * 3600e3)
export const today = () => nowWib().toISOString().slice(0, 10)
export const thisMonth = () => nowWib().toISOString().slice(0, 7)
export const thisYear = () => nowWib().getUTCFullYear()
export const rp = (n) => 'Rp' + Math.round(n).toLocaleString('id-ID')
