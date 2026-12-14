import React, { useState } from 'react'
import { View } from 'react-native'
import { ArrowDownLeft, CalendarDays, CircleCheck, Clock, Search } from 'lucide-react-native'
import { Col, DataTable } from '../components/DataTable'
import { AppModal, Badge, Btn, Card, ErrorBox, Field, KV, Loading, Pagination, Row, Screen, Select, Stats, T, toOpts, useToast } from '../components/ui'
import { JENIS_LIST } from '../constants/donasi'
import { useAsync, useDebounce } from '../hooks/useAsync'
import { donationService } from '../services'
import { Donation, DonationDetail } from '../types'
import { bulanLabel, fmtDate, fmtDateTime, maskTanggal, parseTanggal, persen, rupiah } from '../utils/format'

export function DaftarDonasiScreen() {
  const toast = useToast()
  const [q, setQ] = useState(''); const [jenis, setJenis] = useState(''); const [status, setStatus] = useState(''); const [tgl, setTgl] = useState(''); const [page, setPage] = useState(1)
  const search = useDebounce(q), tanggal = parseTanggal(tgl)
  const sum = useAsync(donationService.summary)
  const list = useAsync(() => donationService.list({ search, jenis, status, tanggal, page, pageSize: 4 }), [search, jenis, status, tanggal, page])
  const [detail, setDetail] = useState<DonationDetail | null>(null); const [busy, setBusy] = useState(false)
  const refresh = () => Promise.all([list.reload(), sum.reload()])
  const verify = async (id: string) => {
    setBusy(true)
    try { await donationService.verify(id); setDetail(null); await refresh(); toast(`Donasi ${id} berhasil diverifikasi.`) }
    catch (e) { toast(e instanceof Error ? e.message : 'Gagal memverifikasi.', 'err') } finally { setBusy(false) }
  }
  const open = async (id: string) => { try { setDetail(await donationService.detail(id)) } catch (e) { toast(e instanceof Error ? e.message : 'Gagal memuat detail.', 'err') } }
  const f = (set: (v: string) => void) => (v: string) => { set(v); setPage(1) }
  const cols: Col<Donation>[] = [
    { h: 'ID Donasi', role: 'sub', flex: 1.1, r: (d) => d.id },
    { h: 'Nama Muzakki', role: 'title', flex: 1.2, r: (d) => d.nama },
    { h: 'Jenis Donasi', muted: true, r: (d) => d.jenis },
    { h: 'Nominal', right: true, r: (d) => <T b size={13}>{rupiah(d.nominal)}</T> },
    { h: 'Tanggal', muted: true, r: (d) => fmtDate(d.tanggal) },
    { h: 'Metode', muted: true, r: (d) => d.metode },
    { h: 'Status', role: 'badge', r: (d) => <Badge tone={d.status === 'Menunggu' ? 'warn' : 'ok'}>{d.status}</Badge> },
    { h: 'Aksi', role: 'actions', right: true, flex: 1.5, r: (d) => (<><Btn kind="line" small onPress={() => open(d.id)}>Detail</Btn>{d.status === 'Menunggu' ? <Btn small onPress={() => verify(d.id)}>Verifikasi</Btn> : null}</>) },
  ]
  const s = sum.data
  return (
    <Screen>
      {s ? <Stats items={[
        { icon: CalendarDays, tag: bulanLabel(s.bulan), label: 'Total Donasi', value: rupiah(s.total) },
        { icon: ArrowDownLeft, tone: 'gold', tag: `+${s.hariIni} hari ini`, tagTone: 'green', label: 'Donasi Masuk', value: `${s.jumlah} Transaksi` },
        { icon: Clock, tone: 'gold', tag: 'Perlu Tindakan', tagTone: 'gold', label: 'Menunggu Verifikasi', value: `${s.menunggu} Transaksi` },
        { icon: CircleCheck, tone: 'green', tag: persen(s.persenVerifikasi), label: 'Donasi Terverifikasi', value: `${s.terverifikasi} Transaksi` },
      ]} /> : null}
      <Card>
        <Row style={{ flexWrap: 'wrap', marginBottom: 16, gap: 10 }}>
          <View style={{ flexGrow: 3, flexBasis: 260 }}><Field icon={Search} placeholder="Cari ID donasi atau nama muzakki..." value={q} onChangeText={f(setQ)} /></View>
          <View style={{ flexGrow: 1, flexBasis: 150 }}><Select title="Jenis Donasi" value={jenis} onChange={f(setJenis)} options={[{ value: '', label: 'Semua Jenis' }, ...toOpts(JENIS_LIST)]} /></View>
          <View style={{ flexGrow: 1, flexBasis: 150 }}><Select title="Status" value={status} onChange={f(setStatus)} options={[{ value: '', label: 'Semua Status' }, ...toOpts(['Menunggu', 'Terverifikasi'])]} /></View>
          <View style={{ flexGrow: 1, flexBasis: 150 }}><Field icon={CalendarDays} placeholder="dd/mm/yyyy" keyboardType="numeric" maxLength={10} value={tgl} onChangeText={(v) => f(setTgl)(maskTanggal(v))} /></View>
        </Row>
        {list.error ? <ErrorBox>{list.error}</ErrorBox> : null}
        {list.loading || !list.data ? <Loading /> : (<><DataTable cols={cols} rows={list.data.items} />
          <Pagination page={list.data.page} pageSize={list.data.pageSize} total={list.data.total} onPage={setPage} unit="transaksi" /></>)}
      </Card>
      <AppModal visible={!!detail} onClose={() => setDetail(null)} title={detail ? `Detail ${detail.id}` : ''} width={460}>
        {detail ? (<>
          <KV rows={[['Nama Muzakki', detail.nama], ['Jenis Donasi', detail.jenis], ['Nominal', rupiah(detail.nominal)], ['Metode', detail.metode], ['Tanggal', fmtDateTime(detail.tanggal)],
            ['Status', <Badge key="s" tone={detail.status === 'Menunggu' ? 'warn' : 'ok'}>{detail.status}</Badge>], ['Catatan / Doa', detail.doa || '—'],
            ...(detail.diverifikasiOleh ? [['Diverifikasi oleh', `${detail.diverifikasiOleh} · ${fmtDateTime(detail.diverifikasiPada ?? detail.tanggal)}`] as [string, string]] : [])]} />
          {detail.status === 'Menunggu' ? <Btn disabled={busy} onPress={() => verify(detail.id)}>Verifikasi Donasi</Btn> : null}
        </>) : null}
      </AppModal>
    </Screen>
  )
}
