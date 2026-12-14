import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth, ROLES } from './auth.jsx'
import Layout from './Layout.jsx'
import { Login, Daftar } from './pages/Auth.jsx'
import { BeriDonasi, DataSaya, RiwayatAkses } from './pages/Muzakki.jsx'
import { DaftarDonasi, Penyaluran } from './pages/Amil.jsx'
import { LaporanAgregat } from './pages/Bendahara.jsx'
import { LogAudit, Pengguna } from './pages/Admin.jsx'
import Landasan from './pages/Landasan.jsx'

function Guard({ roles, title, crumb, children }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (!roles.includes(user.role)) return <Navigate to={ROLES[user.role].home} replace />
  return <Layout title={title}>{children}</Layout>
}
const ALL = ['muzakki', 'amil', 'bendahara', 'admin']
const R = (path, roles, title, El) => <Route key={path} path={path} element={<Guard roles={roles} title={title}><El /></Guard>} />

export default function App() {
  const { user } = useAuth()
  const home = user ? ROLES[user.role].home : '/login'
  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to={home} replace /> : <Login />} />
      <Route path="/daftar" element={user ? <Navigate to={home} replace /> : <Daftar />} />
      {R('/donasi', ['muzakki'], 'Beri Donasi', BeriDonasi)}
      {R('/data-saya', ['muzakki'], 'Data Saya', DataSaya)}
      {R('/riwayat-akses', ['muzakki'], 'Riwayat Akses', RiwayatAkses)}
      {R('/daftar-donasi', ['amil'], 'Daftar Donasi', DaftarDonasi)}
      {R('/penyaluran', ['amil'], 'Penyaluran', Penyaluran)}
      {R('/laporan', ['bendahara'], 'Laporan Agregat', LaporanAgregat)}
      {R('/log-audit', ['admin'], 'Log Audit', LogAudit)}
      {R('/pengguna', ['admin'], 'Pengguna', Pengguna)}
      {R('/landasan', ALL, 'Landasan Syariah', Landasan)}
      <Route path="*" element={<Navigate to={home} replace />} />
    </Routes>
  )
}
