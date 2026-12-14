import { createContext, useContext, useState } from 'react'

export const USERS = [
  { name: 'Ahmad Fauzan', email: 'ahmad.fauzan@gmail.com', role: 'muzakki' },
  { name: 'Nadia Putri', email: 'nadia.amil@amanah.id', role: 'amil', title: 'Verifikator Zakat' },
  { name: 'Ridwan Hakim', email: 'ridwan.bendahara@amanah.id', role: 'bendahara', title: 'Bendahara Umum' },
  { name: 'Faisal Akbar', email: 'faisal.admin@amanah.id', role: 'admin', title: 'Administrator Sistem' },
]
const L = { to: '/landasan', label: 'Landasan Syariah', icon: '📖' }
export const ROLES = {
  muzakki: { label: 'Muzakki', home: '/donasi', menu: [
    { to: '/donasi', label: 'Beri Donasi', icon: '💝' }, { to: '/data-saya', label: 'Data Saya', icon: '👤' },
    { to: '/riwayat-akses', label: 'Riwayat Akses', icon: '🕘' }, L ] },
  amil: { label: 'Amil', home: '/daftar-donasi', menu: [
    { to: '/daftar-donasi', label: 'Daftar Donasi', icon: '📥' }, { to: '/penyaluran', label: 'Penyaluran', icon: '📤' }, L ] },
  bendahara: { label: 'Bendahara', home: '/laporan', menu: [{ to: '/laporan', label: 'Laporan Agregat', icon: '📊' }, L] },
  admin: { label: 'Admin', home: '/log-audit', menu: [
    { to: '/log-audit', label: 'Log Audit', icon: '🛡️' }, { to: '/pengguna', label: 'Pengguna', icon: '👥' }, L ] },
}

const Ctx = createContext()
export const useAuth = () => useContext(Ctx)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => JSON.parse(localStorage.getItem('amanahku-user') || 'null'))
  const save = (u) => { setUser(u); u ? localStorage.setItem('amanahku-user', JSON.stringify(u)) : localStorage.removeItem('amanahku-user') }
  const login = (email) => {
    const u = USERS.find((x) => x.email === email.trim().toLowerCase())
    save(u || { name: email.split('@')[0], email, role: 'muzakki' })
    return (u || { role: 'muzakki' }).role
  }
  const register = (name, email) => save({ name, email, role: 'muzakki' })
  return <Ctx.Provider value={{ user, login, register, logout: () => save(null) }}>{children}</Ctx.Provider>
}
