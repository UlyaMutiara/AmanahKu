import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../auth.jsx'
import { Card, PageHead, Stat, Table, Initials, rp } from '../Layout.jsx'

const JENIS = [
  { k: 'Zakat Maal', d: 'Zakat harta 2,5% sesuai nisab', icon: '🏛️', info: 'Kewajiban 2,5% atas harta yang mencapai nisab (85g emas) dan haul 1 tahun.' },
  { k: 'Zakat Fitrah', d: 'Kewajiban jiwa Rp50.000/jiwa', icon: '🌾', info: 'Dibayarkan setiap jiwa pada bulan Ramadhan sebelum salat Idulfitri.' },
  { k: 'Infak', d: 'Dukungan program pendidikan & sosial', icon: '🤲', info: 'Dukungan program pendidikan dan sosial, tanpa batas nisab.' },
  { k: 'Sedekah', d: 'Berbagi kebaikan kapan saja', icon: '💛', info: 'Berbagi kebaikan kapan saja, sebesar apa pun.' },
]
const NOMINAL = [25000, 50000, 100000, 250000, 500000]
const METODE = ['Virtual Account', 'Transfer Bank', 'QRIS']

export function BeriDonasi() {
  const [jenis, setJenis] = useState(0); const [nom, setNom] = useState(250000)
  const [metode, setMetode] = useState('Virtual Account'); const [doa, setDoa] = useState(''); const [ok, setOk] = useState(false)
  const { user } = useAuth()
  return (
    <>
      <div className="banner"><span className="pill">✦ Tunaikan Zakat &amp; Sedekah dengan Tenang</span><h2>Mari Berbagi Kebaikan Hari Ini</h2>
        <p>Setiap rupiah yang Anda titipkan melalui AmanahKu disalurkan secara transparan kepada delapan golongan asnaf yang berhak menerimanya.</p></div>
      <div className="grid-main">
        <div className="stack">
          <Card title="1. Pilih Jenis Donasi" right={<small className="muted">Wajib dipilih</small>}>
            <div className="opt-grid">{JENIS.map((j, i) => (
              <button key={j.k} className={'opt' + (i === jenis ? ' on' : '')} onClick={() => setJenis(i)}>
                <span className="ico gold">{j.icon}</span><span><b>{j.k}</b><small>{j.d}</small></span></button>))}</div>
            <p className="note blue">ⓘ {JENIS[jenis].info}</p>
          </Card>
          <Card title="2. Pilih Nominal Donasi">
            <div className="opt-grid three">{NOMINAL.map((n) => <button key={n} className={'chipbtn' + (n === nom ? ' on' : '')} onClick={() => setNom(n)}>{rp(n)}</button>)}
              <button className="chipbtn" onClick={() => document.getElementById('manual').focus()}>Nominal Lainnya</button></div>
            <label className="field"><span>Nominal Manual (Rupiah)</span>
              <div className="prefix"><i>Rp</i><input id="manual" type="number" min="0" value={nom} onChange={(e) => setNom(Number(e.target.value))} /></div></label>
          </Card>
          <Card title="3. Metode Pembayaran & Doa">
            <div className="opt-grid three">{METODE.map((m) => <button key={m} className={'chipbtn' + (m === metode ? ' on' : '')} onClick={() => setMetode(m)}>{m}</button>)}</div>
            <label className="field"><span>Catatan atau Doa (Opsional)</span>
              <textarea rows="3" placeholder="Tuliskan niat atau doa kebaikan untuk keluarga dan sesama..." value={doa} onChange={(e) => setDoa(e.target.value)} /></label>
          </Card>
        </div>
        <Card title="Ringkasan Donasi" sub="Periksa detail transaksi Anda" className="sticky">
          <dl className="sum">
            <dt>Jenis Donasi</dt><dd>{JENIS[jenis].k}</dd><dt>Nama Muzakki</dt><dd>{user.name}</dd>
            <dt>Nominal Donasi</dt><dd>{rp(nom)}</dd><dt>Metode Pembayaran</dt><dd>{metode}</dd>
          </dl>
          <div className="total"><span>Total Pembayaran</span><b>{rp(nom)}</b></div>
          <button className="btn gold block" disabled={!nom} onClick={() => setOk(true)}>Lanjutkan Donasi →</button>
          {ok && <p className="note blue">✓ Donasi {JENIS[jenis].k} sebesar {rp(nom)} dicatat (demo, belum terhubung pembayaran).</p>}
          <p className="note">🔒 Transaksi dienkripsi &amp; diaudit sesuai prinsip syariah.</p>
        </Card>
      </div>
    </>
  )
}

export function DataSaya() {
  const { user } = useAuth()
  const F = ({ l, v }) => <div><small className="muted">{l}</small><b className={v ? '' : 'muted'}>{v || 'Belum ditambahkan'}</b></div>
  return (
    <>
      <PageHead title="Profil Saya" sub="Lihat dan perbarui informasi pribadi serta pengaturan keamanan akun Anda." />
      <div className="grid-two">
        <Card title="Informasi Pribadi" right={<button className="btn line">Edit Profil</button>}>
          <div className="profile"><Initials name={user.name} /><div><b>{user.name}</b><small className="muted">Muzakki</small></div><span className="badge ok">Terverifikasi</span></div>
          <div className="fields2"><F l="Nama Lengkap" v={user.name} /><F l="Alamat Email" v={user.email} /><F l="Nomor Telepon" /><F l="Domisili" /></div>
        </Card>
        <Card title="🔒 Keamanan Akun">
          <b>Kata Sandi</b><p className="muted">Gunakan kata sandi yang unik untuk melindungi akun Anda.</p><button className="btn line">Ubah Kata Sandi</button>
          <hr /><b>Akses Data Pribadi</b><p className="muted">Tinjau catatan akses terhadap data pribadi Anda.</p>
          <a className="btn line" href="/riwayat-akses">Lihat Riwayat Akses</a>
        </Card>
      </div>
      <p className="note blue">🔒 Untuk transparansi, akses oleh petugas yang berwenang dapat Anda tinjau di halaman Riwayat Akses.</p>
    </>
  )
}

const AKSES = [
  { t: '07 Des 2026', j: '09:38 WIB', by: 'Nadia Putri', r: 'Amil', d: 'Data donasi dan bukti bayar', p: 'Verifikasi donasi' },
  { t: '06 Des 2026', j: '14:20 WIB', by: 'Faisal Akbar', r: 'Admin', d: 'Profil akun', p: 'Peninjauan status akun' },
  { t: '05 Des 2026', j: '11:10 WIB', by: 'Nadia Putri', r: 'Amil', d: 'Data donasi dan bukti bayar', p: 'Verifikasi donasi' },
  { t: '02 Des 2026', j: '10:05 WIB', by: 'Faisal Akbar', r: 'Admin', d: 'Profil akun', p: 'Pembaruan status verifikasi' },
]
export function RiwayatAkses() {
  const [peran, setPeran] = useState('')
  const rows = AKSES.filter((a) => !peran || a.r === peran)
  const n = (r) => AKSES.filter((a) => a.r === r).length
  return (
    <>
      <PageHead title="Riwayat Akses Data" sub="Lihat siapa yang mengakses data Anda, kapan akses terjadi, dan untuk tujuan apa." />
      <div className="stats3">
        <Stat icon="📈" tag="Desember 2026" label="Total Akses" value={`${AKSES.length} Akses`} />
        <Stat icon="✅" tag="Amil" label="Verifikasi Donasi" value={`${n('Amil')} Akses`} tone="green" />
        <Stat icon="🕒" tag="Admin" label="Administrasi Akun" value={`${n('Admin')} Akses`} tone="gold" />
      </div>
      <Card title="Catatan Akses Data" right={<div className="filters">
        <select value={peran} onChange={(e) => setPeran(e.target.value)}><option value="">Semua Peran</option><option>Amil</option><option>Admin</option></select>
        <select><option>Desember 2026</option></select></div>}>
        <Table rows={rows} cols={[
          { h: 'Waktu Akses', r: (a) => <><b>{a.t}</b><small className="muted block">{a.j}</small></> },
          { h: 'Diakses Oleh', r: (a) => <><b>{a.by}</b><small className="muted block">{a.r}</small></> },
          { h: 'Data yang Diakses', r: (a) => <span className="muted">{a.d}</span> },
          { h: 'Tujuan Akses', r: (a) => a.p },
        ]} />
        <p className="muted small">Menampilkan {rows.length} catatan akses</p>
      </Card>
    </>
  )
}
