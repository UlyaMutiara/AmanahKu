import { api, download } from '../api/client'
import {
  AccessItem, AggregateReport, AuditLog, Disbursement, DonasiRingkasan, DonasiSaya, Donation, DonationDetail, KebijakanDoc, LogRingkasan, NewDisbursement, NewDonation,
  Page, PenyaluranRingkasan, PrivasiRingkasan, Profile, ReportOptions, SessionUser, UserAccount, UserDetail, VaultNoteEnc, VaultState,
} from '../types'

type Q = Record<string, string | number | undefined | null>
export const authService = {
  login: (email: string, password: string) => api.post<{ token: string; user: SessionUser }>('/auth/login', { email, password }),
  register: (name: string, email: string, password: string, consent: boolean) => api.post<{ token: string; user: SessionUser }>('/auth/register', { name, email, password, consent }),
}
export const profilService = {
  get: () => api.get<Profile>('/profil'),
  update: (b: { name: string; phone: string; domisili: string }) => api.put<Profile>('/profil', b),
  changePassword: (oldPassword: string, newPassword: string) => api.put<{ ok: true }>('/profil/password', { oldPassword, newPassword }),
}
export const donationService = {
  create: (b: NewDonation) => api.post<Donation>('/donasi', b),
  summary: () => api.get<DonasiRingkasan>('/donasi/ringkasan'),
  list: (q: Q) => api.get<Page<Donation>>('/donasi', q),
  detail: (id: string) => api.get<DonationDetail>(`/donasi/${id}`),
  verify: (id: string) => api.post<Donation>(`/donasi/${id}/verifikasi`),
  mine: (q: Q) => api.get<DonasiSaya>('/donasi/saya', q),
  mineDetail: (id: string) => api.get<DonationDetail>(`/donasi/saya/${id}`),
}
export const disbursementService = {
  summary: () => api.get<PenyaluranRingkasan>('/penyaluran/ringkasan'),
  list: (q: Q) => api.get<Page<Disbursement>>('/penyaluran', q),
  create: (b: NewDisbursement) => api.post<Disbursement>('/penyaluran', b),
  complete: (id: string) => api.post<Disbursement>(`/penyaluran/${id}/selesai`),
}
export const reportService = {
  options: () => api.get<ReportOptions>('/laporan/opsi'),
  aggregate: (q: Q) => api.get<AggregateReport>('/laporan/agregat', q),
  export: (format: 'pdf' | 'csv', q: Q) => download('/laporan/export', { ...q, format }, format === 'pdf' ? 'laporan-agregat.pdf' : 'laporan-agregat.csv'),
}
export const adminService = {
  logSummary: () => api.get<LogRingkasan>('/admin/log/ringkasan'),
  logs: (q: Q) => api.get<Page<AuditLog>>('/admin/log', q),
  users: (q: Q) => api.get<UserAccount[]>('/admin/pengguna', q),
  user: (id: string) => api.get<UserDetail>(`/admin/pengguna/${id}`),
  createUser: (b: { name: string; email: string; role: string; password: string }) => api.post<UserAccount>('/admin/pengguna', b),
  setStatus: (id: string, status: 'Aktif' | 'Nonaktif') => api.patch<UserAccount>(`/admin/pengguna/${id}`, { status }),
}

export const privasiService = {
  kebijakan: () => api.get<KebijakanDoc>('/kebijakan'),
  ringkasan: () => api.get<PrivasiRingkasan>('/privasi/ringkasan'),
  akses: (q: Q) => api.get<Page<AccessItem>>('/privasi/akses', q),
  setuju: () => api.post<{ versi: string; waktu: string }>('/privasi/persetujuan'),
  ekspor: () => api.get<Record<string, unknown>>('/privasi/ekspor'),
  hapus: (password: string, konfirmasi: string) => api.post<{ ok: true }>('/privasi/hapus', { password, konfirmasi }),
  brankas: () => api.get<VaultState>('/privasi/brankas'),
  aktifkanBrankas: (b: { salt: string; iter: number; verifier: { iv: string; ct: string } }) => api.post<{ ok: true }>('/privasi/brankas', b),
  resetBrankas: () => api.del<{ ok: true }>('/privasi/brankas'),
  tambahCatatan: (b: { iv: string; ct: string }) => api.post<VaultNoteEnc>('/privasi/brankas/catatan', b),
  hapusCatatan: (id: string) => api.del<{ ok: true }>(`/privasi/brankas/catatan/${id}`),
}
