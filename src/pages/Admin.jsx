import { useState } from 'react'
import { Card, PageHead, Stat, Table, Badge } from '../Layout.jsx'

const LOG = [
  { id: 'LOG-90421', t: '07 Des 2026, 09:38 WIB', n: 'Nadia Putri', r: 'Amil', a: 'Verifikasi Donasi', m: 'Daftar Donasi', ip: '103.24.112.45', s: 'Berhasil' },
  { id: 'LOG-90420', t: '07 Des 2026, 09:12 WIB', n: 'Ridwan Hakim', r: 'Bendahara', a: 'Export Laporan PDF', m: 'Laporan Agregat', ip: '182.16.44.91', s: 'Berhasil' },
  { id: 'LOG-90419', t: '07 Des 2026, 08:45 WIB', n: 'Ahmad Fauzan', r: 'Muzakki', a: 'Percobaan Login', m: 'Autentikasi', ip: '114.79.28.110', s: 'Gagal' },
]
export function LogAudit() {
  const [q, setQ] = useState(''); const [r, setR] = useState(''); const [s, setS] = useState('')
  const f = LOG.filter((x) => (x.id + x.n + x.ip).toLowerCase().includes(q.toLowerCase()) && (!r || x.r === r) && (!s || x.s === s))
  return (
    <>
      <p className="note blue">🔒 Catatan audit bersifat permanen (read-only) untuk menjaga integritas dan kepatuhan tata kelola sistem.</p>
      <div className="stats4">
        <Stat icon="📈" tag="Semua Waktu" label="Total Aktivitas" value="18.492" />
        <Stat icon="🕒" tag="07 Des 2026" label="Aktivitas Hari Ini" value="316" tone="gold" />
        <Stat icon="✅" tag="98,4%" label="Login Berhasil" value="248" tone="green" />
        <Stat icon="⚠️" tag="Perlu Pantau" label="Login Gagal" value="4" tone="red" />
      </div>
      <Card>
        <div className="toolbar">
          <input className="search" placeholder="🔍 Cari ID log, pengguna, atau alamat IP..." value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={r} onChange={(e) => setR(e.target.value)}><option value="">Semua Role</option>{['Muzakki', 'Amil', 'Bendahara', 'Admin'].map((x) => <option key={x}>{x}</option>)}</select>
          <select value={s} onChange={(e) => setS(e.target.value)}><option value="">Semua Status</option><option>Berhasil</option><option>Gagal</option></select>
        </div>
        <Table rows={f} cols={[
          { h: 'ID Log', r: (x) => <b>{x.id}</b> }, { h: 'Waktu Aktivitas', r: (x) => <span className="muted">{x.t}</span> },
          { h: 'Nama Pengguna', r: (x) => <b>{x.n}</b> }, { h: 'Role', r: (x) => <Badge tone="blue">{x.r}</Badge> },
          { h: 'Jenis Aktivitas', r: (x) => x.a }, { h: 'Modul', r: (x) => <span className="muted">{x.m}</span> },
          { h: 'Alamat IP', r: (x) => <span className="muted">{x.ip}</span> },
          { h: 'Status', r: (x) => <Badge tone={x.s === 'Berhasil' ? 'ok' : 'bad'}>{x.s}</Badge> },
          { h: 'Detail', r: () => <button className="btn line sm">Lihat</button> },
        ]} />
      </Card>
    </>
  )
}

const USR = [
  { n: 'Ahmad Fauzan', e: 'ahmad.fauzan@gmail.com', r: 'Muzakki', s: 'Aktif', l: '07 Des 2026, 08:52 WIB' },
  { n: 'Nadia Putri', e: 'nadia.amil@amanah.id', r: 'Amil', s: 'Aktif', l: '07 Des 2026, 09:21 WIB' },
  { n: 'Ridwan Hakim', e: 'ridwan.bendahara@amanah.id', r: 'Bendahara', s: 'Aktif', l: '07 Des 2026, 08:45 WIB' },
  { n: 'Faisal Akbar', e: 'faisal.admin@amanah.id', r: 'Admin', s: 'Aktif', l: '07 Des 2026, 08:31 WIB' },
  { n: 'Dewi Kartika', e: 'dewi.kartika@example.com', r: 'Muzakki', s: 'Nonaktif', l: '30 Nov 2026, 11:04 WIB' },
]
export function Pengguna() {
  const [q, setQ] = useState(''); const [r, setR] = useState(''); const [s, setS] = useState('')
  const f = USR.filter((x) => (x.n + x.e).toLowerCase().includes(q.toLowerCase()) && (!r || x.r === r) && (!s || x.s === s))
  const aktif = USR.filter((x) => x.s === 'Aktif').length
  return (
    <>
      <PageHead title="Manajemen Pengguna" sub="Kelola akun, status, dan hak akses sesuai peran di AmanahKu." right={<button className="btn dark">+ Tambah Pengguna</button>} />
      <div className="stats3">
        <Stat icon="📈" tag="Semua peran" label="Total Pengguna" value={`${USR.length} Akun`} />
        <Stat icon="✅" tag="Dapat masuk" label="Pengguna Aktif" value={`${aktif} Akun`} tone="green" />
        <Stat icon="⚠️" tag="Akses diblokir" label="Pengguna Nonaktif" value={`${USR.length - aktif} Akun`} tone="red" />
      </div>
      <Card title="Daftar Pengguna">
        <div className="toolbar">
          <input className="search" placeholder="🔍 Cari nama atau alamat email..." value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={r} onChange={(e) => setR(e.target.value)}><option value="">Semua Peran</option>{['Muzakki', 'Amil', 'Bendahara', 'Admin'].map((x) => <option key={x}>{x}</option>)}</select>
          <select value={s} onChange={(e) => setS(e.target.value)}><option value="">Semua Status</option><option>Aktif</option><option>Nonaktif</option></select>
        </div>
        <Table rows={f} cols={[
          { h: 'Nama / Email', r: (x) => <><b>{x.n}</b><small className="muted block">{x.e}</small></> },
          { h: 'Peran', r: (x) => <Badge tone={x.r === 'Muzakki' ? 'warn' : 'blue'}>{x.r}</Badge> },
          { h: 'Status', r: (x) => <Badge tone={x.s === 'Aktif' ? 'ok' : 'gray'}>{x.s}</Badge> },
          { h: 'Login Terakhir', r: (x) => <span className="muted">{x.l}</span> },
          { h: 'Aksi', right: true, r: () => <button className="btn line sm">Detail</button> },
        ]} />
        <p className="muted small">Menampilkan {f.length} pengguna</p>
      </Card>
    </>
  )
}
