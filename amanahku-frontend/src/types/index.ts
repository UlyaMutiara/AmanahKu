export type Role = 'muzakki' | 'amil' | 'bendahara' | 'admin'
export interface SessionUser { id: string; name: string; email: string; role: Role; title?: string }
export interface Page<T> { items: T[]; total: number; page: number; pageSize: number }
export type JenisDonasi = 'Zakat Maal' | 'Zakat Fitrah' | 'Infak' | 'Sedekah'
export type MetodeBayar = 'Virtual Account' | 'Transfer Bank' | 'QRIS'

export interface Donation { id: string; nama: string; jenis: JenisDonasi; nominal: number; tanggal: string; metode: MetodeBayar; status: 'Menunggu' | 'Terverifikasi' }
export interface DonationDetail extends Donation { doa: string | null; diverifikasiOleh: string | null; diverifikasiPada: string | null }
export interface NewDonation { jenis: JenisDonasi; nominal: number; metode: MetodeBayar; doa?: string }
export interface DonasiRingkasan { bulan: string; total: number; jumlah: number; hariIni: number; menunggu: number; terverifikasi: number; persenVerifikasi: number }

export interface Disbursement { id: string; penerima: string; asnaf: string; jenis: JenisDonasi; nominal: number; tanggal: string; status: 'Selesai' | 'Menunggu'; keterangan: string | null; dibuatOleh: string }
export interface NewDisbursement { penerima: string; asnaf: string; jenis: JenisDonasi; nominal: number; keterangan?: string; status: 'Selesai' | 'Menunggu' }
export interface PenyaluranRingkasan { bulan: string; danaTersalur: number; total: number; selesai: number; menunggu: number; tersedia: Record<JenisDonasi, number>; penerima: string[] }

export interface DonasiSaya extends Page<Donation> { ringkasan: { total: number; jumlah: number; terverifikasi: number; menunggu: number } }
export interface AuditLog { id: string; waktu: string; nama: string; role: string; aktivitas: string; modul: string; ip: string; status: 'Berhasil' | 'Gagal' }
export interface LogRingkasan { total: number; hariIni: number; hariIniTanggal: string | null; loginBerhasil: number; persenBerhasil: number | null; loginGagal: number }
export interface UserAccount { id: string; name: string; email: string; role: Role; roleLabel: string; status: 'Aktif' | 'Nonaktif'; lastLogin: string | null }
export interface UserDetail extends UserAccount { phone: string | null; domisili: string | null }
export interface Profile { id: string; name: string; email: string; role: Role; phone: string | null; domisili: string | null; verified: boolean }

export interface AggregateReport {
  periode: string; periodeLabel: string; jenis: string
  stats: { penerimaan: number; penyaluran: number; saldo: number; transaksi: number; pertumbuhan: number | null; rasio: number }
  trend: { labels: string[]; terima: number[]; salur: number[] }
  komposisi: { nama: string; nominal: number; persen: number }[]
  asnaf: { nama: string; nominal: number; persen: number }[]
  rekap: { jenis: string; terima: number; salur: number }[]
}
export interface ReportOptions { periode: { value: string; label: string }[]; default: string; jenis: string[] }
export type AuthStackParams = { Login: undefined; Daftar: undefined }

/* ---- Privasi Data (kedaulatan data) ---- */
export interface AccessItem { id: string; waktu: string; oleh: string; peran: 'Amil' | 'Admin'; data: string; tujuan: string }
export interface PrivasiRingkasan {
  akses: { total: number; amil: number; admin: number }
  persetujuan: { versi: string; waktu: string } | null; versiKebijakan: string
  brankas: { aktif: boolean; catatan: number }; donasi: number
}
export interface KebijakanDoc { versi: string; diperbarui: string; bagian: { judul: string; isi: string[] }[] }
export interface VaultNoteEnc { id: string; iv: string; ct: string; dibuat: string }
export interface VaultState { aktif: boolean; salt?: string; iter?: number; verifier?: { iv: string; ct: string }; catatan: VaultNoteEnc[] }
