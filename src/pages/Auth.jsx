import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth, ROLES } from '../auth.jsx'

function Hero() {
  return (
    <div className="hero">
      <div className="brand"><div className="brand-ico">🛡️</div><div><b>AmanahKu</b><small>Berbagi Kebaikan, Menebar Keberkahan</small></div></div>
      <div>
        <span className="pill">✦ Platform Zakat &amp; Donasi Terpercaya</span>
        <h1>Setiap <em>Kebaikan</em><br />Membawa <em>Keberkahan</em></h1>
        <p>Kelola zakat, infak, dan sedekah Anda melalui sistem keuangan syariah yang aman, transparan, dan teraudit secara berkala.</p>
        <div className="hero-stats">
          <div><b>100%</b><small>Tercatat &amp; Teraudit</small></div>
          <div><b>8 Asnaf</b><small>Penyaluran Tepat Sasaran</small></div>
          <div><b>24/7</b><small>Akses Laporan Real-time</small></div>
        </div>
      </div>
      <div className="hero-foot"><small>© 2026 AmanahKu Islamic Fintech</small><small>📖 Landasan Syariah</small></div>
    </div>
  )
}
const Pass = ({ label, ph, value, onChange, hint }) => {
  const [show, setShow] = useState(false)
  return (
    <label className="field"><span>{label}</span>
      <div className="pw"><input type={show ? 'text' : 'password'} placeholder={ph} value={value} onChange={onChange} required />
        <button type="button" onClick={() => setShow(!show)} aria-label="Tampilkan kata sandi">{show ? '🙈' : '👁'}</button></div>
      {hint && <small className="muted">{hint}</small>}
    </label>
  )
}

export function Login() {
  const { login } = useAuth(); const nav = useNavigate()
  const [f, setF] = useState({ email: '', pw: '' })
  const submit = (e) => { e.preventDefault(); nav(ROLES[login(f.email)].home) }
  return (
    <div className="auth"><Hero />
      <form className="auth-form" onSubmit={submit}>
        <h1>Masuk ke AmanahKu</h1><p className="muted">Akses layanan zakat dengan akun AmanahKu Anda.</p>
        <label className="field"><span>Alamat email</span><input type="email" placeholder="nama@amanah.id" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required /></label>
        <Pass label="Kata sandi" ph="Masukkan kata sandi" value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} />
        <div className="row-between"><label className="check"><input type="checkbox" /> Ingat saya</label><a href="#" className="lnk">Lupa kata sandi?</a></div>
        <button className="btn dark block">Masuk</button>
        <p className="note">ⓘ Hak akses mengikuti peran akun Anda: muzakki, amil, bendahara, atau admin.</p>
        <hr /><p className="muted">Belum punya akun donatur? <Link className="lnk" to="/daftar">Daftar sebagai muzakki</Link></p>
        <details className="demo"><summary>Akun demo</summary>
          ahmad.fauzan@gmail.com (Muzakki)<br />nadia.amil@amanah.id (Amil)<br />ridwan.bendahara@amanah.id (Bendahara)<br />faisal.admin@amanah.id (Admin)</details>
      </form>
    </div>
  )
}

export function Daftar() {
  const { register } = useAuth(); const nav = useNavigate()
  const [f, setF] = useState({ name: '', email: '', pw: '', pw2: '' }); const [err, setErr] = useState('')
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const submit = (e) => {
    e.preventDefault()
    if (f.pw.length < 8) return setErr('Kata sandi minimal 8 karakter.')
    if (f.pw !== f.pw2) return setErr('Konfirmasi kata sandi tidak sama.')
    register(f.name, f.email); nav('/donasi')
  }
  return (
    <div className="auth"><Hero />
      <form className="auth-form" onSubmit={submit}>
        <h1>Daftar sebagai Muzakki</h1><p className="muted">Buat akun AmanahKu untuk mulai menunaikan zakat dan berdonasi.</p>
        <label className="field"><span>Nama lengkap</span><input placeholder="Masukkan nama lengkap" value={f.name} onChange={set('name')} required /></label>
        <label className="field"><span>Alamat email</span><input type="email" placeholder="nama@amanah.id" value={f.email} onChange={set('email')} required /></label>
        <Pass label="Kata sandi" ph="Buat kata sandi" value={f.pw} onChange={set('pw')} hint="Gunakan minimal 8 karakter." />
        <Pass label="Konfirmasi kata sandi" ph="Masukkan ulang kata sandi" value={f.pw2} onChange={set('pw2')} />
        {err && <p className="err">{err}</p>}
        <button className="btn dark block">Daftar</button>
        <hr /><p className="muted">Sudah punya akun? <Link className="lnk" to="/login">Masuk</Link></p>
      </form>
    </div>
  )
}
