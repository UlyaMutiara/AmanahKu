const BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const BLN_FULL = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember']
const wib = (iso: string) => new Date(new Date(iso).getTime() + 7 * 3600e3)
const p2 = (n: number) => String(n).padStart(2, '0')

export const rupiah = (n: number) => 'Rp' + Math.round(n || 0).toLocaleString('id-ID')
export const angka = (n: number) => Math.round(n || 0).toLocaleString('id-ID')
export const fmtDate = (iso: string) => { const d = wib(iso); return `${p2(d.getUTCDate())} ${BLN[d.getUTCMonth()]} ${d.getUTCFullYear()}` }
export const fmtTime = (iso: string) => { const d = wib(iso); return `${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())} WIB` }
export const fmtDateTime = (iso: string) => `${fmtDate(iso)}, ${fmtTime(iso)}`
export const bulanLabel = (ym: string) => (ym ? `${BLN_FULL[+ym.slice(5) - 1]} ${ym.slice(0, 4)}` : '')
/** "07122026" -> "07/12/2026" saat mengetik. */
export const maskTanggal = (s: string) => { const d = s.replace(/\D/g, '').slice(0, 8); return [d.slice(0, 2), d.slice(2, 4), d.slice(4)].filter(Boolean).join('/') }
/** "07/12/2026" -> "2026-12-07" (kosong bila belum lengkap). */
export const parseTanggal = (s: string) => { const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(s); return m ? `${m[3]}-${m[2]}-${m[1]}` : '' }
export const persen = (n: number) => `${String(n).replace('.', ',')}%`
