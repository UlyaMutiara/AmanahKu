import React, { useState } from 'react'
import { View } from 'react-native'
import { Activity, CircleCheck, Clock, Lock, Search, TriangleAlert } from 'lucide-react-native'
import { Col, DataTable } from '../components/DataTable'
import { AppModal, Badge, Btn, Card, ErrorBox, Field, KV, Loading, Note, Pagination, Row, Screen, Select, Stats, T, toOpts } from '../components/ui'
import { useAsync, useDebounce } from '../hooks/useAsync'
import { adminService } from '../services'
import { AuditLog } from '../types'
import { angka, fmtDate, fmtDateTime, fmtTime, persen } from '../utils/format'

export function LogAuditScreen() {
  const [q, setQ] = useState(''); const [role, setRole] = useState(''); const [status, setStatus] = useState(''); const [page, setPage] = useState(1)
  const search = useDebounce(q)
  const sum = useAsync(adminService.logSummary)
  const list = useAsync(() => adminService.logs({ search, role, status, page, pageSize: 8 }), [search, role, status, page])
  const [detail, setDetail] = useState<AuditLog | null>(null)
  const flt = (set: (v: string) => void) => (v: string) => { set(v); setPage(1) }
  const cols: Col<AuditLog>[] = [
    { h: 'ID Log', role: 'sub', r: (l) => l.id },
    { h: 'Waktu Aktivitas', muted: true, r: (l) => <View><T size={13} mut>{fmtDate(l.waktu)},</T><T size={13} mut>{fmtTime(l.waktu)}</T></View> },
    { h: 'Nama Pengguna', r: (l) => l.nama },
    { h: 'Role', r: (l) => <Badge tone="blue">{l.role}</Badge> },
    { h: 'Jenis Aktivitas', role: 'title', r: (l) => l.aktivitas },
    { h: 'Modul', muted: true, r: (l) => l.modul },
    { h: 'Alamat IP', muted: true, r: (l) => l.ip },
    { h: 'Status', role: 'badge', r: (l) => <Badge tone={l.status === 'Berhasil' ? 'ok' : 'bad'}>{l.status}</Badge> },
    { h: 'Detail', role: 'actions', right: true, r: (l) => <Btn kind="line" small onPress={() => setDetail(l)}>Lihat</Btn> },
  ]
  const s = sum.data
  return (
    <Screen>
      <Note blue icon={Lock}>Catatan audit bersifat permanen (read-only) untuk menjaga integritas dan kepatuhan tata kelola sistem.</Note>
      {s ? <Stats items={[
        { icon: Activity, tag: 'Semua Waktu', label: 'Total Aktivitas', value: angka(s.total) },
        { icon: Clock, tone: 'gold', tag: s.hariIniTanggal ? fmtDate(s.hariIniTanggal) : '', label: 'Aktivitas Hari Ini', value: angka(s.hariIni) },
        { icon: CircleCheck, tone: 'green', tag: s.persenBerhasil === null ? '–' : persen(s.persenBerhasil), tagTone: 'green', label: 'Login Berhasil', value: angka(s.loginBerhasil) },
        { icon: TriangleAlert, tone: 'red', tag: 'Perlu Pantau', tagTone: 'red', label: 'Login Gagal', value: angka(s.loginGagal) },
      ]} /> : null}
      <Card>
        <Row style={{ flexWrap: 'wrap', marginBottom: 16, gap: 10 }}>
          <View style={{ flexGrow: 3, flexBasis: 260 }}><Field icon={Search} placeholder="Cari ID log, pengguna, atau alamat IP..." value={q} onChangeText={flt(setQ)} /></View>
          <View style={{ flexGrow: 1, flexBasis: 140 }}><Select title="Role" value={role} onChange={flt(setRole)} options={[{ value: '', label: 'Semua Role' }, ...toOpts(['Muzakki', 'Amil', 'Bendahara', 'Admin'])]} /></View>
          <View style={{ flexGrow: 1, flexBasis: 140 }}><Select title="Status" value={status} onChange={flt(setStatus)} options={[{ value: '', label: 'Semua Status' }, ...toOpts(['Berhasil', 'Gagal'])]} /></View>
        </Row>
        {list.error ? <ErrorBox>{list.error}</ErrorBox> : null}
        {list.loading || !list.data ? <Loading /> : (<><DataTable cols={cols} rows={list.data.items} /><Pagination page={list.data.page} pageSize={list.data.pageSize} total={list.data.total} onPage={setPage} unit="log" /></>)}
      </Card>
      <AppModal visible={!!detail} onClose={() => setDetail(null)} title={detail ? `Detail ${detail.id}` : ''} width={440}>
        {detail ? <KV rows={[['Waktu', fmtDateTime(detail.waktu)], ['Pengguna', detail.nama], ['Role', detail.role], ['Aktivitas', detail.aktivitas], ['Modul', detail.modul], ['Alamat IP', detail.ip],
          ['Status', <Badge key="s" tone={detail.status === 'Berhasil' ? 'ok' : 'bad'}>{detail.status}</Badge>]]} /> : null}
      </AppModal>
    </Screen>
  )
}
