import type { LucideIcon } from 'lucide-react-native'
import { BookOpen, ChartColumn, CircleUser, HeartHandshake, History, Inbox, LockKeyhole, Send, ShieldCheck, Users } from 'lucide-react-native'
import { Role } from '../types'

export const ROLE_LABEL: Record<Role, string> = { muzakki: 'Muzakki', amil: 'Amil', bendahara: 'Bendahara', admin: 'Admin' }
export interface NavDef { name: string; title: string; short: string; icon: LucideIcon; path: string }
const LANDASAN: NavDef = { name: 'Landasan', title: 'Landasan Syariah', short: 'Landasan', icon: BookOpen, path: 'landasan' }

/** Hak akses layar per peran (sesuai matriks akses). */
export const ROLE_NAV: Record<Role, NavDef[]> = {
  muzakki: [
    { name: 'Donasi', title: 'Beri Donasi', short: 'Donasi', icon: HeartHandshake, path: 'donasi' },
    { name: 'DataSaya', title: 'Data Saya', short: 'Data Saya', icon: CircleUser, path: 'data-saya' },
    { name: 'RiwayatDonasi', title: 'Riwayat Donasi', short: 'Riwayat', icon: History, path: 'riwayat-donasi' },
    { name: 'Privasi', title: 'Privasi Data', short: 'Privasi', icon: LockKeyhole, path: 'privasi-data' }, LANDASAN,
  ],
  amil: [
    { name: 'DaftarDonasi', title: 'Daftar Donasi', short: 'Donasi', icon: Inbox, path: 'daftar-donasi' },
    { name: 'Penyaluran', title: 'Penyaluran', short: 'Penyaluran', icon: Send, path: 'penyaluran' }, LANDASAN,
  ],
  bendahara: [{ name: 'Laporan', title: 'Laporan Agregat', short: 'Laporan', icon: ChartColumn, path: 'laporan' }, LANDASAN],
  admin: [
    { name: 'LogAudit', title: 'Log Audit', short: 'Log Audit', icon: ShieldCheck, path: 'log-audit' },
    { name: 'Pengguna', title: 'Pengguna', short: 'Pengguna', icon: Users, path: 'pengguna' }, LANDASAN,
  ],
}
