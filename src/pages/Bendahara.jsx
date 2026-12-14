import { Card, PageHead, Stat, Table, rp } from '../Layout.jsx'

const TERIMA = [230, 250, 285, 300, 330, 345, 385, 420, 470, 560, 600]
const SALUR = [170, 210, 240, 255, 290, 305, 330, 365, 400, 450, 490]
const BULAN = ['Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']
const COMP = [['Zakat Maal', 52, '#0b1b3a'], ['Infak', 22, '#d4a72c'], ['Zakat Fitrah', 16, '#2a4f86'], ['Sedekah', 10, '#12896a']]
const ASNAF = [['Fakir & Miskin', 645000000, 51, '#0b1b3a'], ['Ibnu Sabil & Gharimin', 184200000, 15, '#d4a72c'], ['Fi Sabilillah (Pendidikan & Dakwah)', 312000000, 25, '#2a4f86'], ['Amil & Mualaf', 113000000, 9, '#12896a']]
const REKAP = [['Zakat Maal', 770900000, 652000000], ['Infak', 326150000, 278400000], ['Zakat Fitrah', 237200000, 205800000], ['Sedekah', 148250000, 118000000]]

function Line({ data, color, fill }) {
  const W = 520, H = 170, max = 640
  const pts = data.map((v, i) => [(i / (data.length - 1)) * W, H - (v / max) * H])
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ')
  return <>{fill && <path d={`${d} L${W} ${H} L0 ${H} Z`} fill={color} opacity=".1" />}<path d={d} fill="none" stroke={color} strokeWidth="2.5" /></>
}

export function LaporanAgregat() {
  let acc = 0
  const stops = COMP.map(([, v, c]) => `${c} ${acc}% ${(acc += v)}%`).join(',')
  return (
    <>
      <PageHead title="Analitik Keuangan Agregat" sub="Ringkasan penerimaan dan penyaluran dana zakat, infak, dan sedekah tanpa data pribadi individu."
        right={<div className="filters"><select><option>Kuartal IV 2026 (Okt–Des)</option></select><select><option>Semua Jenis Dana</option></select>
          <button className="btn line" onClick={() => alert('Demo: Export PDF')}>📄 Export PDF</button><button className="btn dark" onClick={() => alert('Demo: Export Excel')}>📄 Export Excel</button></div>} />
      <div className="stats4">
        <Stat icon="📈" tag="+14,2%" label="Total Penerimaan" value="Rp1.482.500.000" tone="green" />
        <Stat icon="📤" tag="Rasio 84,6%" label="Total Penyaluran" value="Rp1.254.200.000" tone="green" />
        <Stat icon="🧮" tag="Siap Salur" label="Saldo Dana" value="Rp228.300.000" tone="gold" />
        <Stat icon="📚" tag="Terverifikasi" label="Jumlah Transaksi" value="1.284" />
      </div>
      <div className="grid-chart">
        <Card title="Tren Penerimaan & Penyaluran" sub="Perbandingan arus dana bulanan (dalam Juta Rupiah)" right={<small><i className="dot" style={{ background: '#0b1b3a' }} /> Penerimaan <i className="dot" style={{ background: '#12896a' }} /> Penyaluran</small>}>
          <svg viewBox="-34 -10 560 200" className="chart">
            {[0, 200, 400, 600].map((g) => <g key={g}><line x1="0" x2="520" y1={170 - (g / 640) * 170} y2={170 - (g / 640) * 170} stroke="#e5e9f0" /><text x="-8" y={174 - (g / 640) * 170} fontSize="10" textAnchor="end" fill="#8a94a6">{g}jt</text></g>)}
            <Line data={TERIMA} color="#0b1b3a" fill /><Line data={SALUR} color="#12896a" fill />
            {BULAN.map((b, i) => <text key={b} x={(i / 5) * 520} y="188" fontSize="10" textAnchor="middle" fill="#8a94a6">{b}</text>)}
          </svg>
        </Card>
        <Card title="Komposisi Jenis Dana" sub="Proporsi penerimaan periode berjalan">
          <div className="donut" style={{ background: `conic-gradient(${stops})` }}><div><b>100%</b><small>Teraudit</small></div></div>
          <ul className="legend">{COMP.map(([n, v, c]) => <li key={n}><i className="dot" style={{ background: c }} />{n}<b>{v}%</b></li>)}</ul>
        </Card>
      </div>
      <Card title="Penyaluran Berdasarkan Kategori Asnaf" sub="Realisasi penyaluran mencapai 84,6% dari total dana terhimpun" right={<span className="badge ok">Efektivitas Salur: 84,6%</span>}>
        <div className="asnaf">{ASNAF.map(([n, v, p, c]) => (
          <div key={n}><div className="row-between"><small>{n}</small><small><b>{rp(v)} ({p}%)</b></small></div>
            <div className="bar"><span style={{ width: p * 2 + '%', background: c }} /></div></div>))}</div>
      </Card>
      <Card title="Rekapitulasi Laporan Agregat">
        <Table rows={REKAP} cols={[
          { h: 'Periode', r: () => 'Desember 2026' }, { h: 'Jenis Dana', r: (r) => <b>{r[0]}</b> },
          { h: 'Total Penerimaan', right: true, r: (r) => rp(r[1]) }, { h: 'Total Penyaluran', right: true, r: (r) => rp(r[2]) },
          { h: 'Saldo', right: true, r: (r) => <b className="green">{rp(r[1] - r[2])}</b> },
        ]} />
      </Card>
    </>
  )
}
