import React from 'react'
import Svg, { Circle, Defs, LinearGradient, Line, Path, Stop, Text as SText } from 'react-native-svg'
import { COLORS as C } from '../constants/theme'

export function AreaChart({ labels, series }: { labels: string[]; series: { data: number[]; color: string }[] }) {
  const W = 560, H = 190, L = 44, B = 26, PT = 10
  const mx = Math.max(...series.flatMap((s) => s.data), 0)
  const nice = (m: number) => { const p = Math.pow(10, Math.floor(Math.log10(m))), f = m / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p }
  const step = mx > 0 ? nice(mx / 3) : 1, top = step * 3   // skala menyesuaikan besar data (juta rupiah)
  const fmt = (v: number) => (v === 0 ? '0' : v >= 1 ? `${Number.isInteger(v) ? v : v.toFixed(1).replace('.', ',')}jt` : `${Math.round(v * 1000)}rb`)
  const ih = H - B - PT, x = (i: number, n: number) => L + (i / Math.max(1, n - 1)) * (W - L - 8), y = (v: number) => PT + ih - (v / top) * ih
  const smooth = (d: number[]) => d.map((v, i) => {
    if (!i) return `M${x(0, d.length)} ${y(v)}`
    const x0 = x(i - 1, d.length), y0 = y(d[i - 1]), x1 = x(i, d.length), cx = (x0 + x1) / 2
    return `C${cx} ${y0} ${cx} ${y(v)} ${x1} ${y(v)}`
  }).join(' ')
  const ticks = [0, 1, 2, 3].map((i) => i * step)
  return (
    <Svg width="100%" height={230} viewBox={`0 0 ${W} ${H}`}>
      <Defs>{series.map((s, i) => <LinearGradient key={i} id={`g${i}`} x1="0" y1="0" x2="0" y2="1"><Stop offset="0" stopColor={s.color} stopOpacity="0.16" /><Stop offset="1" stopColor={s.color} stopOpacity="0.02" /></LinearGradient>)}</Defs>
      {ticks.map((g) => <React.Fragment key={g}><Line x1={L} x2={W - 8} y1={y(g)} y2={y(g)} stroke="#e5e9f0" strokeDasharray="3 4" /><SText x={L - 8} y={y(g) + 3.5} fontSize="10" fontFamily="Inter_400Regular" fill="#8a94a6" textAnchor="end">{fmt(g)}</SText></React.Fragment>)}
      {series.map((s, i) => <Path key={'a' + i} d={`${smooth(s.data)} L${x(s.data.length - 1, s.data.length)} ${y(0)} L${x(0, s.data.length)} ${y(0)} Z`} fill={`url(#g${i})`} />)}
      {series.map((s, i) => <Path key={'l' + i} d={smooth(s.data)} stroke={s.color} strokeWidth="2.5" fill="none" strokeLinecap="round" />)}
      {labels.map((b, i) => <SText key={b + i} x={x(i, labels.length)} y={H - 6} fontSize="10" fontFamily="Inter_400Regular" fill="#8a94a6" textAnchor="middle">{b}</SText>)}
    </Svg>
  )
}
export function Donut({ parts, colors, empty }: { parts: { nama: string; persen: number }[]; colors: string[]; empty?: boolean }) {
  const R = 38, L = 2 * Math.PI * R
  let acc = 0
  return (
    <Svg width={170} height={170} viewBox="0 0 100 100" style={{ alignSelf: 'center' }}>
      <Circle cx="50" cy="50" r={R} stroke="#eef1f6" strokeWidth="15" fill="none" />
      {parts.map((p, i) => {
        const len = (p.persen / 100) * L, off = -acc
        acc += len
        return <Circle key={p.nama} cx="50" cy="50" r={R} stroke={colors[i % colors.length]} strokeWidth="15" fill="none" strokeDasharray={`${len} ${L - len}`} strokeDashoffset={off} rotation="-90" origin="50,50" />
      })}
      <SText x="50" y="51" fontSize="13" fontFamily="PlusJakartaSans_800ExtraBold" textAnchor="middle" fill={C.ink}>{empty ? '–' : '100%'}</SText>
      <SText x="50" y="61" fontSize="6" fontFamily="Inter_400Regular" textAnchor="middle" fill={C.mut}>{empty ? 'Belum ada data' : 'Teraudit'}</SText>
    </Svg>
  )
}
