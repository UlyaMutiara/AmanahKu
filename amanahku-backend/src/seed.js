// Database awal: KOSONG. Hanya 4 akun (satu per peran) agar bisa masuk ke aplikasi.
import bcrypt from 'bcryptjs'

export const SCHEMA = 2
export function buildSeed() {
  const passwordHash = bcrypt.hashSync('amanah123', 8)   // kata sandi semua akun demo
  const akun = (id, name, email, role, title) => ({ id, name, email, role, title, status: 'Aktif', phone: null, domisili: null, lastLogin: null, passwordHash })
  return {
    meta: { schema: SCHEMA },
    users: [
      akun('u1', 'Ahmad Fauzan', 'ahmad.fauzan@gmail.com', 'muzakki'),
      akun('u2', 'Nadia Putri', 'nadia.amil@amanah.id', 'amil', 'Verifikator Zakat'),
      akun('u3', 'Ridwan Hakim', 'ridwan.bendahara@amanah.id', 'bendahara', 'Bendahara Umum'),
      akun('u4', 'Faisal Akbar', 'faisal.admin@amanah.id', 'admin', 'Administrator Sistem'),
    ],
    donations: [],
    disbursements: [],
    logs: [],
    access: [],      // riwayat akses petugas ke data muzakki
    consents: [],    // catatan persetujuan kebijakan privasi
    vault: [],       // Brankas Pribadi (E2EE): hanya salt + verifier terenkripsi
    vaultNotes: [],  // catatan terenkripsi end-to-end (server tidak dapat membaca)
  }
}
