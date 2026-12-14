import { useState } from 'react'
import { Card, PageHead, Stat, Table, Badge, rp } from '../Layout.jsx'

const Pager = ({ text }) => <div className="row-between"><small className="muted">{text}</small>
  <div className="pager"><button disabled>Sebelumnya</button><button className="on">1</button><button>2</button><button>3</button><button>Berikutnya</button></div></div>

const DON = [
  { id: 'DON-2026-0848', n: 'Hendra Wijaya', j: 'Zakat Maal', v: 12500000, t: '07 Des 2026', m: 'Transfer Bank', s: 'Menunggu' },
  { id: 'DON-2026-0847', n: 'Siti Rahmawati', j: 'Infak', v: 750000, t: '07 Des 2026', m: 'QRIS', s: 'Menunggu' },
  { id: 'DON-2026-0846', n: 'Ahmad Fauzan', j: 'Zakat Fitrah', v: 200000, t: '06 Des 2026', m: 'Virtual Account', s: 'Terverifikasi' },
  { id: 'DON-2026-0845', n: 'Dewi Kartika', j: 'Sedekah', v: 1000000, t: '06 Des 2026', m: 'Virtual Account', s: 'Terverifikasi' },
]
export function DaftarDonasi() {
  const [rows, setRows] = useState(DON); const [q, setQ] = useState(''); const [j, setJ] = useState(''); const [s, setS] = useState('')
  const verif = (id) => setRows(rows.map((r) => (r.id === id ? { ...r, s: 'Terverifikasi' } : r)))
  const f = rows.filter((r) => (r.id + r.n).toLowerCase().includes(q.toLowerCase()) && (!j || r.j === j) && (!s || r.s === s))
  const pending = rows.filter((r) => r.s === 'Menunggu').length
  return (
    <>
      <div className="stats4">
        <Stat icon="🗓️" tag="Desember 2026" label="Total Donasi" value="Rp548.750.000" />
        <Stat icon="↙" tag="+18 hari ini" label="Donasi Masuk" value="142 Transaksi" tone="green" />
        <Stat icon="🕒" tag="Perlu Tindakan" label="Menunggu Verifikasi" value={`${12 + pending} Transaksi`} tone="gold" />
        <Stat icon="✅" tag="90,1%" label="Donasi Terverifikasi" value="128 Transaksi" tone="green" />
      </div>
      <Card>
        <div className="toolbar">
          <input className="search" placeholder="🔍 Cari ID donasi atau nama muzakki..." value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={j} onChange={(e) => setJ(e.target.value)}><option value="">Semua Jenis</option>{['Zakat Maal', 'Zakat Fitrah', 'Infak', 'Sedekah'].map((x) => <option key={x}>{x}</option>)}</select>
          <select value={s} onChange={(e) => setS(e.target.value)}><option value="">Semua Status</option><option>Menunggu</option><option>Terverifikasi</option></select>
        </div>
        <Table rows={f} cols={[
          { h: 'ID Donasi', r: (r) => <b>{r.id}</b> }, { h: 'Nama Muzakki', r: (r) => <b>{r.n}</b> },
          { h: 'Jenis Donasi', r: (r) => <span className="muted">{r.j}</span> }, { h: 'Nominal', right: true, r: (r) => <b>{rp(r.v)}</b> },
          { h: 'Tanggal', r: (r) => <span className="muted">{r.t}</span> }, { h: 'Metode', r: (r) => <span className="muted">{r.m}</span> },
          { h: 'Status', r: (r) => <Badge tone={r.s === 'Menunggu' ? 'warn' : 'ok'}>{r.s}</Badge> },
          { h: 'Aksi', right: true, r: (r) => <div className="actions"><button className="btn line sm">Detail</button>
            {r.s === 'Menunggu' && <button className="btn dark sm" onClick={() => verif(r.id)}>Verifikasi</button>}</div> },
        ]} />
        <Pager text={`Menampilkan 1-${f.length} dari 142 transaksi`} />
      </Card>
    </>
  )
}

const PNY = [
  { id: 'PNY-2026-028', p: 'Bantuan Pangan', a: 'Fakir', j: 'Zakat Maal', v: 5000000, t: '07 Des 2026', s: 'Selesai' },
  { id: 'PNY-2026-027', p: 'Beasiswa AmanahKu', a: 'Pendidikan', j: 'Infak', v: 3500000, t: '07 Des 2026', s: 'Menunggu' },
  { id: 'PNY-2026-026', p: 'Paket Kebutuhan Pokok', a: 'Miskin', j: 'Zakat Fitrah', v: 2400000, t: '06 Des 2026', s: 'Selesai' },
  { id: 'PNY-2026-025', p: 'Dapur Umum', a: 'Bantuan Sosial', j: 'Sedekah', v: 1200000, t: '05 Des 2026', s: 'Selesai' },
]
export function Penyaluran() {
  const [q, setQ] = useState(''); const [j, setJ] = useState(''); const [s, setS] = useState('')
  const f = PNY.filter((r) => (r.id + r.p).toLowerCase().includes(q.toLowerCase()) && (!j || r.j === j) && (!s || r.s === s))
  return (
    <>
      <PageHead title="Ringkasan Penyaluran" sub="Catat dan pantau penyaluran dana zakat, infak, dan sedekah kepada penerima manfaat." right={<button className="btn dark">+ Catat Penyaluran</button>} />
      <div className="stats4">
        <Stat icon="👛" tag="Desember 2026" label="Dana Tersalurkan" value="Rp48.500.000" />
        <Stat icon="↙" tag="Desember 2026" label="Total Penyaluran" value="28 Catatan" tone="gold" />
        <Stat icon="✅" tag="Desember 2026" label="Penyaluran Selesai" value="22 Catatan" tone="green" />
        <Stat icon="🕒" tag="Desember 2026" label="Menunggu Penyaluran" value="6 Catatan" tone="gold" />
      </div>
      <Card title="Daftar Penyaluran">
        <div className="toolbar">
          <input className="search" placeholder="🔍 Cari ID penyaluran atau program..." value={q} onChange={(e) => setQ(e.target.value)} />
          <select value={j} onChange={(e) => setJ(e.target.value)}><option value="">Semua Jenis Dana</option>{['Zakat Maal', 'Zakat Fitrah', 'Infak', 'Sedekah'].map((x) => <option key={x}>{x}</option>)}</select>
          <select value={s} onChange={(e) => setS(e.target.value)}><option value="">Semua Status</option><option>Selesai</option><option>Menunggu</option></select>
        </div>
        <Table rows={f} cols={[
          { h: 'ID Penyaluran', r: (r) => <b>{r.id}</b> }, { h: 'Program / Asnaf', r: (r) => <><b>{r.p}</b><small className="muted block">{r.a}</small></> },
          { h: 'Jenis Dana', r: (r) => <span className="muted">{r.j}</span> }, { h: 'Nominal', r: (r) => <b>{rp(r.v)}</b> },
          { h: 'Tanggal', r: (r) => <span className="muted">{r.t}</span> }, { h: 'Status', r: (r) => <Badge tone={r.s === 'Selesai' ? 'ok' : 'warn'}>{r.s}</Badge> },
          { h: 'Aksi', right: true, r: () => <button className="btn line sm">Detail</button> },
        ]} />
        <Pager text={`Menampilkan 1-${f.length} dari 28 catatan penyaluran`} />
      </Card>
    </>
  )
}
