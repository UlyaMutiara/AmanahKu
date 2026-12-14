import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth, ROLES } from './auth.jsx'

export const Logo = () => (
  <div className="brand">
    <div className="brand-ico">🛡️</div>
    <div><b>AmanahKu</b><small>Portal {ROLES[useAuth().user?.role]?.label || ''}</small></div>
  </div>
)
export const Initials = ({ name }) => <span className="avatar">{name.split(' ').map((w) => w[0]).slice(0, 2).join('')}</span>

export default function Layout({ title, children }) {
  const { user, logout } = useAuth()
  const nav = useNavigate()
  const role = ROLES[user.role]
  const out = () => { logout(); nav('/login') }
  return (
    <div className="shell">
      <aside className="side">
        <Logo />
        <nav>{role.menu.map((m) => (
          <NavLink key={m.to} to={m.to} className={({ isActive }) => 'nav' + (isActive ? ' on' : '')}><span>{m.icon}</span>{m.label}</NavLink>
        ))}</nav>
        <div className="side-foot">
          <div className="me"><Initials name={user.name} /><div><b>{user.name}</b><small>{user.email}</small></div></div>
          <button className="link-out" onClick={out}>⎋ Keluar</button>
        </div>
      </aside>
      <div className="main">
        <header className="top">
          <div><small className="crumb">{role.label} › {title}</small><h2>{title}</h2></div>
          <div className="top-r"><span className="chip gold">{role.label}</span>
            <Initials name={user.name} /><div className="who"><b>{user.name}</b><small>{user.role === 'muzakki' ? 'Akun Terverifikasi' : user.title || role.label}</small></div></div>
        </header>
        <main className="content">{children}</main>
      </div>
    </div>
  )
}

export const Card = ({ title, sub, right, children, className = '' }) => (
  <section className={'card ' + className}>
    {(title || right) && <div className="card-h"><div><h3>{title}</h3>{sub && <p className="muted">{sub}</p>}</div>{right}</div>}
    {children}
  </section>
)
export const PageHead = ({ title, sub, right }) => (
  <div className="pagehead"><div><h1>{title}</h1><p className="muted">{sub}</p></div>{right}</div>
)
export const Stat = ({ icon, tag, label, value, tone = '' }) => (
  <div className="card stat"><div className="stat-t"><span className={'ico ' + tone}>{icon}</span><small className="muted">{tag}</small></div><p className="muted">{label}</p><b>{value}</b></div>
)
export const Badge = ({ tone, children }) => <span className={'badge ' + tone}>{children}</span>
export const Table = ({ cols, rows }) => (
  <div className="tbl-wrap"><table className="tbl">
    <thead><tr>{cols.map((c) => <th key={c.h} style={{ textAlign: c.right ? 'right' : 'left' }}>{c.h}</th>)}</tr></thead>
    <tbody>{rows.length ? rows.map((r, i) => <tr key={i}>{cols.map((c) => <td key={c.h} style={{ textAlign: c.right ? 'right' : 'left' }}>{c.r(r)}</td>)}</tr>)
      : <tr><td colSpan={cols.length} className="empty">Tidak ada data yang cocok dengan pencarian.</td></tr>}</tbody>
  </table></div>
)
export const rp = (n) => 'Rp' + Number(n).toLocaleString('id-ID')
