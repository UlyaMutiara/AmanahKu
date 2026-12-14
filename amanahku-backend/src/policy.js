import { db, save } from './db.js'

export const RETENSI = { aksesBulan: 12, donasiTahun: 5 }
export const KEBIJAKAN = {
  versi: '1.0',
  diperbarui: '13 Desember 2026',
  bagian: [
    { judul: 'Data yang kami kumpulkan (minimal)', isi: [
      'Nama lengkap, alamat email, dan kata sandi (disimpan hanya dalam bentuk hash).',
      'Nomor telepon dan domisili bersifat opsional.',
      'Catatan donasi: jenis, nominal, metode, tanggal, dan doa (opsional).',
      'Kami tidak memasang pelacak iklan atau analitik, dan tidak mengambil lokasi, kontak, maupun data perangkat Anda.'] },
    { judul: 'Tujuan penggunaan', isi: [
      'Hanya untuk pengelolaan zakat, infak, dan sedekah: mencatat, memverifikasi, menyalurkan, dan melaporkan dana.',
      'Data tidak dijual, tidak dibagikan ke pihak ketiga, dan tidak dipakai untuk tujuan lain tanpa persetujuan Anda.'] },
    { judul: 'Siapa yang dapat mengakses (RBAC)', isi: [
      'Amil: data donasi untuk keperluan verifikasi dan penyaluran.',
      'Bendahara: hanya laporan agregat, tanpa data pribadi individu.',
      'Admin: pengelolaan akun dan log audit untuk menjaga keamanan sistem.',
      'Setiap akses petugas ke data Anda dicatat dan dapat Anda lihat di menu Privasi Data.'] },
    { judul: 'Perlindungan data', isi: [
      'Data pribadi (telepon, domisili, doa) dienkripsi saat disimpan dengan AES-256-GCM.',
      'Brankas Pribadi memakai enkripsi end-to-end: isinya dienkripsi di perangkat Anda dan tidak dapat dibaca server, Amil, maupun Admin.',
      'Akses dibatasi menurut peran dan diperiksa di server pada setiap permintaan.'] },
    { judul: 'Retensi (masa simpan)', isi: [
      'Data akun: selama akun aktif; dihapus saat Anda meminta penghapusan.',
      `Catatan donasi: dipertahankan secara anonim untuk pembukuan dan audit. Nama Anda dianonimkan saat Anda menghapus akun, atau otomatis setelah ${RETENSI.donasiTahun} tahun.`,
      `Riwayat akses data: ${RETENSI.aksesBulan} bulan, lalu dihapus otomatis.`,
      'Log audit: disimpan permanen dan tidak dapat diubah; nama Anda dianonimkan saat akun dihapus.'] },
    { judul: 'Hak Anda', isi: [
      'Mengetahui siapa saja yang mengakses data Anda.',
      'Mengunduh salinan seluruh data Anda (format JSON).',
      'Menghapus akun dan data pribadi Anda.',
      'Menarik persetujuan kapan saja (dengan menghapus akun).'] },
    { judul: 'Landasan syariah', isi: [
      'Amanah: QS. An-Nisa: 58 dan QS. Al-Anfal: 27.',
      'Larangan tajassus (mencari-cari kesalahan/memata-matai): QS. Al-Hujurat: 12.',
      'Maqashid: Hifz al-Nafs dan Hifz al-\'Irdh (menjaga jiwa dan kehormatan).'] },
  ],
}

/** Menjalankan aturan retensi: hapus riwayat akses lama dan anonimkan donasi yang melewati masa simpan. */
export function applyRetention() {
  const cut = (m) => { const d = new Date(); d.setMonth(d.getMonth() - m); return d.toISOString() }
  const a = cut(RETENSI.aksesBulan), y = cut(RETENSI.donasiTahun * 12)
  const nAkses = db.access.length
  db.access = db.access.filter((x) => x.waktu >= a)
  let anon = 0
  db.donations.forEach((d) => { if (d.tanggal < y && (d.userId || d.doa)) { d.userId = null; d.nama = 'Hamba Allah'; d.doa = null; anon++ } })
  if (anon || nAkses !== db.access.length) { save(); console.log(`Retensi: ${nAkses - db.access.length} riwayat akses dihapus, ${anon} donasi dianonimkan.`) }
}
