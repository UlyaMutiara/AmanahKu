import React, { useState } from 'react'
import { CircleCheck, Clock, HeartHandshake, Search, Wallet } from 'lucide-react-native'
import { Col, DataTable } from '../components/DataTable'
import { AppModal, Badge, Btn, Card, ErrorBox, Field, KV, Loading, Note, PageHead, Pagination, Row, Screen, Select, Stats, T, toOpts, useToast } from '../components/ui'
import { JENIS_LIST } from '../constants/donasi'
import { useAsync, useDebounce } from '../hooks/useAsync'
import { donationService } from '../services'
import { Donation, DonationDetail } from '../types'
import { fmtDate, fmtDateTime, rupiah } from '../utils/format'
import { View } from 'react-native'

export function RiwayatDonasiScreen() {
  const toast = useToast()
  const [q, setQ] = useState(''); const [jenis, setJenis] = useState(''); const [status, setStatus] = useState(''); const [page, setPage] = useState(1)
  const search = useDebounce(q)
  const { data: d, loading, error } = useAsync(() => donationService.mine({ search, jenis, status, page, pageSize: 5 }), [search, jenis, status, page])
  const [detail, setDetail] = useState<DonationDetail | null>(null)
  const f = (set: (v: string) => void) => (v: string) => { set(v); setPage(1) }
  const open = async (id: string) => { try { setDetail(await donationService.mineDetail(id)) } catch (e) { toast(e instanceof Error ? e.message : 'Gagal memuat detail.', 'err') } }
  const cols: Col<Donation>[] = [
    { h: 'ID Donasi', role: 'sub', flex: 1.2, r: (x) => x.id },
    { h: 'Jenis Donasi', role: 'title', r: (x) => x.jenis },
    { h: 'Nominal', right: true, r: (x) => <T b size={13}>{rupiah(x.nominal)}</T> },
    { h: 'Tanggal', muted: true, r: (x) => fmtDate(x.tanggal) },
    { h: 'Metode', muted: true, r: (x) => x.metode },
    { h: 'Status', role: 'badge', r: (x) => <Badge tone={x.status === 'Menunggu' ? 'warn' : 'ok'}>{x.status}</Badge> },
    { h: 'Aksi', role: 'actions', right: true, r: (x) => <Btn kind="line" small onPress={() => open(x.id)}>Detail</Btn> },
  ]
  const s = d?.ringkasan
  return (
    <Screen>
      <PageHead title="Riwayat Donasi" sub="Pantau seluruh donasi yang pernah Anda berikan beserta status verifikasinya." />
      {error ? <ErrorBox>{error}</ErrorBox> : null}
      {loading || !d || !s ? <Loading /> : (<>
        <Stats items={[
          { icon: Wallet, tag: 'Semua Waktu', label: 'Total Donasi', value: rupiah(s.total) },
          { icon: HeartHandshake, tone: 'gold', tag: 'Donasi Anda', label: 'Jumlah Donasi', value: `${s.jumlah} Donasi` },
          { icon: CircleCheck, tone: 'green', tag: 'Sudah diverifikasi', label: 'Terverifikasi', value: `${s.terverifikasi} Donasi` },
          { icon: Clock, tone: 'gold', tag: 'Menunggu Amil', tagTone: 'gold', label: 'Menunggu Verifikasi', value: `${s.menunggu} Donasi` },
        ]} />
        <Card title="Catatan Donasi">
          <Row style={{ flexWrap: 'wrap', marginBottom: 16, gap: 10 }}>
            <View style={{ flexGrow: 3, flexBasis: 240 }}><Field icon={Search} placeholder="Cari ID donasi..." value={q} onChangeText={f(setQ)} /></View>
            <View style={{ flexGrow: 1, flexBasis: 150 }}><Select title="Jenis Donasi" value={jenis} onChange={f(setJenis)} options={[{ value: '', label: 'Semua Jenis' }, ...toOpts(JENIS_LIST)]} /></View>
            <View style={{ flexGrow: 1, flexBasis: 150 }}><Select title="Status" value={status} onChange={f(setStatus)} options={[{ value: '', label: 'Semua Status' }, ...toOpts(['Menunggu', 'Terverifikasi'])]} /></View>
          </Row>
          <DataTable cols={cols} rows={d.items} empty="Belum ada donasi. Mulai berbagi kebaikan lewat menu Beri Donasi." />
          <Pagination page={d.page} pageSize={d.pageSize} total={d.total} onPage={setPage} unit="donasi" />
        </Card>
      </>)}
      <AppModal visible={!!detail} onClose={() => setDetail(null)} title={detail ? `Detail ${detail.id}` : ''} width={440}>
        {detail ? (<>
          <KV rows={[['Jenis Donasi', detail.jenis], ['Nominal', rupiah(detail.nominal)], ['Metode', detail.metode], ['Tanggal', fmtDateTime(detail.tanggal)],
            ['Status', <Badge key="s" tone={detail.status === 'Menunggu' ? 'warn' : 'ok'}>{detail.status}</Badge>], ['Catatan / Doa', detail.doa || '—'],
            ...(detail.diverifikasiOleh ? [['Diverifikasi oleh', `${detail.diverifikasiOleh} · ${fmtDateTime(detail.diverifikasiPada ?? detail.tanggal)}`] as [string, string]] : [])]} />
          {detail.status === 'Menunggu' ? <Note>Donasi Anda sudah diterima dan sedang menunggu verifikasi oleh Amil.</Note> : null}
        </>) : null}
      </AppModal>
    </Screen>
  )
}
