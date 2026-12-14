import React, { useState } from 'react'
import { View } from 'react-native'
import { Calculator, FileSpreadsheet, FileText, Layers, Send, TrendingUp } from 'lucide-react-native'
import { AreaChart, Donut } from '../components/Charts'
import { Col, DataTable } from '../components/DataTable'
import { Badge, Btn, Card, ErrorBox, Loading, PageHead, Row, Screen, Select, Split, Stats, T, useToast } from '../components/ui'
import { CHART_COLORS, COLORS as C } from '../constants/theme'
import { useAsync } from '../hooks/useAsync'
import { reportService } from '../services'
import { AggregateReport } from '../types'
import { angka, persen, rupiah } from '../utils/format'

type Rekap = AggregateReport['rekap'][number]

export function LaporanAgregatScreen() {
  const toast = useToast()
  const [periode, setPeriode] = useState(''); const [jenis, setJenis] = useState('Semua Jenis Dana')
  const opt = useAsync(reportService.options)
  const rep = useAsync(() => reportService.aggregate({ periode, jenis }), [periode, jenis])
  const d = rep.data
  const exp = async (f: 'pdf' | 'csv') => { try { await reportService.export(f, { periode, jenis }); toast(f === 'pdf' ? 'Laporan PDF diunduh.' : 'Laporan Excel (CSV) diunduh.') } catch (e) { toast(e instanceof Error ? e.message : 'Gagal mengekspor.', 'err') } }
  const cols: Col<Rekap>[] = [
    { h: 'Periode', role: 'sub', muted: true, r: () => d?.periodeLabel ?? '' },
    { h: 'Jenis Dana', role: 'title', r: (r) => r.jenis },
    { h: 'Total Penerimaan', right: true, r: (r) => rupiah(r.terima) },
    { h: 'Total Penyaluran', right: true, r: (r) => rupiah(r.salur) },
    { h: 'Saldo', right: true, r: (r) => <T b size={13} color={C.ok}>{rupiah(r.terima - r.salur)}</T> },
  ]
  return (
    <Screen>
      <PageHead title="Analitik Keuangan Agregat" sub="Ringkasan penerimaan dan penyaluran dana zakat, infak, dan sedekah tanpa data pribadi individu."
        right={<View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
          <Select title="Periode" width={250} value={periode || d?.periode || ''} onChange={setPeriode} options={opt.data?.periode ?? (d ? [{ value: d.periode, label: d.periodeLabel }] : [])} />
          <Select title="Jenis Dana" width={170} value={jenis} onChange={setJenis} options={(opt.data?.jenis ?? ['Semua Jenis Dana']).map((v) => ({ value: v, label: v }))} />
          <Btn kind="line" icon={FileText} iconColor={C.red} onPress={() => exp('pdf')}>Export PDF</Btn><Btn icon={FileSpreadsheet} onPress={() => exp('csv')}>Export Excel</Btn></View>} />
      {rep.error ? <ErrorBox>{rep.error}</ErrorBox> : null}
      {rep.loading || !d ? <Loading /> : (<>
        <Stats items={[
          { icon: TrendingUp, tag: d.stats.pertumbuhan === null ? undefined : `${d.stats.pertumbuhan >= 0 ? '+' : ''}${persen(d.stats.pertumbuhan)}`, tagTone: 'green', label: 'Total Penerimaan', value: rupiah(d.stats.penerimaan) },
          { icon: Send, tone: 'green', tag: `Rasio ${persen(d.stats.rasio)}`, label: 'Total Penyaluran', value: rupiah(d.stats.penyaluran) },
          { icon: Calculator, tone: 'gold', tag: 'Siap Salur', label: 'Saldo Dana', value: rupiah(d.stats.saldo) },
          { icon: Layers, tag: 'Terverifikasi', label: 'Jumlah Transaksi', value: angka(d.stats.transaksi) },
        ]} />
        <Split ratios={[2, 1]}>
          <Card title="Tren Penerimaan & Penyaluran" sub="Perbandingan arus dana bulanan (dalam Juta Rupiah)"
            right={<View style={{ flexDirection: 'row', gap: 14 }}>{[['Penerimaan', C.navy], ['Penyaluran', C.ok]].map(([n, c]) => <View key={n} style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}><View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c }} /><T size={12}>{n}</T></View>)}</View>}>
            <AreaChart labels={d.trend.labels} series={[{ data: d.trend.terima, color: C.navy }, { data: d.trend.salur, color: C.ok }]} />
          </Card>
          <Card title="Komposisi Jenis Dana" sub="Proporsi penerimaan periode berjalan">
            <Donut parts={d.komposisi} colors={CHART_COLORS} empty={d.komposisi.every((p) => p.persen === 0)} />
            <View style={{ gap: 10, marginTop: 14 }}>{d.komposisi.map((p, i) => (
              <Row key={p.nama}><View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}><View style={{ width: 9, height: 9, borderRadius: 5, backgroundColor: CHART_COLORS[i] }} /><T size={13}>{p.nama}</T></View><T mut size={13}>{p.persen}%</T></Row>))}</View>
          </Card>
        </Split>
        <Card title="Penyaluran Berdasarkan Kategori Asnaf" sub={`Realisasi penyaluran mencapai ${persen(d.stats.rasio)} dari total dana terhimpun`} right={<Badge tone="ok">Efektivitas Salur: {persen(d.stats.rasio)}</Badge>}>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 22 }}>
            {d.asnaf.map((a, i) => (
              <View key={a.nama} style={{ flexGrow: 1, flexBasis: '45%', minWidth: 240 }}>
                <Row><T size={13} style={{ flex: 1 }}>{a.nama}</T><T b size={12.5}>{rupiah(a.nominal)} ({a.persen}%)</T></Row>
                <View style={{ height: 8, backgroundColor: '#e9edf3', borderRadius: 9, marginTop: 8 }}><View style={{ width: `${Math.min(100, a.persen)}%`, height: 8, backgroundColor: CHART_COLORS[i], borderRadius: 9 }} /></View>
              </View>))}
          </View>
        </Card>
        <Card title="Rekapitulasi Laporan Agregat"><DataTable cols={cols} rows={d.rekap} /></Card>
      </>)}
    </Screen>
  )
}
