import React, { useState } from 'react'
import { View } from 'react-native'
import { ArrowDownLeft, CircleCheck, Clock, Search, Send, Wallet } from 'lucide-react-native'
import { Col, DataTable } from '../components/DataTable'
import { AppModal, Badge, Btn, Card, Chips, ErrorBox, Field, KV, Loading, Note, PageHead, Pagination, Row, Screen, Select, Stats, T, toOpts, useToast } from '../components/ui'
import { ASNAF_OPTIONS, JENIS_LIST } from '../constants/donasi'
import { COLORS as C } from '../constants/theme'
import { useAsync, useDebounce } from '../hooks/useAsync'
import { disbursementService } from '../services'
import { Disbursement, JenisDonasi } from '../types'
import { angka, bulanLabel, fmtDate, fmtDateTime, rupiah } from '../utils/format'

const EMPTY = { penerima: '', asnaf: 'Fakir', jenis: 'Zakat Maal' as JenisDonasi, nominal: 0, keterangan: '', status: 'Selesai' as 'Selesai' | 'Menunggu' }

export function PenyaluranScreen() {
  const toast = useToast()
  const [q, setQ] = useState(''); const [jenis, setJenis] = useState(''); const [status, setStatus] = useState(''); const [page, setPage] = useState(1)
  const search = useDebounce(q)
  const sum = useAsync(disbursementService.summary)
  const list = useAsync(() => disbursementService.list({ search, jenis, status, page, pageSize: 4 }), [search, jenis, status, page])
  const [detail, setDetail] = useState<Disbursement | null>(null); const [form, setForm] = useState(false); const [busy, setBusy] = useState(false); const [err, setErr] = useState('')
  const [f, setF] = useState(EMPTY)
  const s = sum.data, sisa = s?.tersedia[f.jenis] ?? 0
  const refresh = () => Promise.all([list.reload(), sum.reload()])
  const flt = (set: (v: string) => void) => (v: string) => { set(v); setPage(1) }
  const save = async () => {
    setBusy(true); setErr('')
    try { const d = await disbursementService.create(f); setForm(false); await refresh(); toast(`${rupiah(d.nominal)} disalurkan ke ${d.penerima} (${d.id}).`) } catch (e) { setErr(e instanceof Error ? e.message : 'Gagal menyalurkan.') } finally { setBusy(false) }
  }
  const complete = async (id: string) => {
    setBusy(true)
    try { await disbursementService.complete(id); setDetail(null); await refresh(); toast(`Penyaluran ${id} ditandai selesai.`) } catch (e) { toast(e instanceof Error ? e.message : 'Gagal.', 'err') } finally { setBusy(false) }
  }
  const cols: Col<Disbursement>[] = [
    { h: 'ID Penyaluran', role: 'sub', r: (d) => d.id },
    { h: 'Penerima / Asnaf', role: 'title', flex: 1.6, r: (d) => <View><T b size={13}>{d.penerima}</T><T mut size={11.5}>{d.asnaf}</T></View> },
    { h: 'Jenis Dana', muted: true, r: (d) => d.jenis },
    { h: 'Nominal', r: (d) => <T b size={13}>{rupiah(d.nominal)}</T> },
    { h: 'Tanggal', muted: true, r: (d) => fmtDate(d.tanggal) },
    { h: 'Status', role: 'badge', r: (d) => <Badge tone={d.status === 'Selesai' ? 'ok' : 'warn'}>{d.status}</Badge> },
    { h: 'Aksi', role: 'actions', right: true, r: (d) => <Btn kind="line" small onPress={() => setDetail(d)}>Detail</Btn> },
  ]
  const tag = s ? bulanLabel(s.bulan) : ''
  return (
    <Screen>
      <PageHead title="Penyaluran Dana" sub="Salurkan dana zakat, infak, dan sedekah kepada penerima manfaat (mis. Yayasan Bani Ismail) dan pantau riwayatnya."
        right={<Btn icon={Send} onPress={() => { setErr(''); setF(EMPTY); setForm(true) }}>Salurkan Dana</Btn>} />
      {s ? <>
        <Stats items={[
          { icon: Wallet, tag, label: 'Dana Tersalurkan', value: rupiah(s.danaTersalur) }, { icon: ArrowDownLeft, tone: 'gold', tag, label: 'Total Penyaluran', value: `${s.total} Catatan` },
          { icon: CircleCheck, tone: 'green', tag, label: 'Penyaluran Selesai', value: `${s.selesai} Catatan` }, { icon: Clock, tone: 'gold', tag, label: 'Menunggu Penyaluran', value: `${s.menunggu} Catatan` },
        ]} />
        <Card title="Dana Tersedia untuk Disalurkan" sub="Dari donasi yang sudah diverifikasi, dikurangi penyaluran yang telah dicatat.">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
            {JENIS_LIST.map((j) => (
              <View key={j} style={{ flexGrow: 1, flexBasis: 170, borderLeftWidth: 3, borderLeftColor: s.tersedia[j] > 0 ? C.gold : C.line, paddingLeft: 12 }}>
                <T mut size={12.5}>{j}</T><T h size={17}>{rupiah(s.tersedia[j])}</T>
              </View>))}
          </View>
        </Card>
      </> : null}
      <Card title="Daftar Penyaluran">
        <Row style={{ flexWrap: 'wrap', marginBottom: 16, gap: 10 }}>
          <View style={{ flexGrow: 3, flexBasis: 260 }}><Field icon={Search} placeholder="Cari ID penyaluran atau nama penerima..." value={q} onChangeText={flt(setQ)} /></View>
          <View style={{ flexGrow: 1, flexBasis: 170 }}><Select title="Jenis Dana" value={jenis} onChange={flt(setJenis)} options={[{ value: '', label: 'Semua Jenis Dana' }, ...toOpts(JENIS_LIST)]} /></View>
          <View style={{ flexGrow: 1, flexBasis: 150 }}><Select title="Status" value={status} onChange={flt(setStatus)} options={[{ value: '', label: 'Semua Status' }, ...toOpts(['Selesai', 'Menunggu'])]} /></View>
        </Row>
        {list.error ? <ErrorBox>{list.error}</ErrorBox> : null}
        {list.loading || !list.data ? <Loading /> : (<><DataTable cols={cols} rows={list.data.items} empty="Belum ada penyaluran. Klik “Salurkan Dana” untuk mulai menyalurkan." />
          <Pagination page={list.data.page} pageSize={list.data.pageSize} total={list.data.total} onPage={setPage} unit="catatan penyaluran" /></>)}
      </Card>

      <AppModal visible={!!detail} onClose={() => setDetail(null)} title={detail ? `Detail ${detail.id}` : ''} width={440}>
        {detail ? (<>
          <KV rows={[['Tujuan / Penerima', detail.penerima], ['Asnaf', detail.asnaf], ['Jenis Dana', detail.jenis], ['Nominal', rupiah(detail.nominal)], ['Tanggal', fmtDateTime(detail.tanggal)],
            ['Disalurkan oleh', detail.dibuatOleh], ['Keterangan', detail.keterangan || '—'], ['Status', <Badge key="s" tone={detail.status === 'Selesai' ? 'ok' : 'warn'}>{detail.status}</Badge>]]} />
          {detail.status === 'Menunggu' ? <Btn disabled={busy} onPress={() => complete(detail.id)}>Tandai Selesai</Btn> : null}
        </>) : null}
      </AppModal>

      <AppModal visible={form} onClose={() => setForm(false)} title="Salurkan Dana" width={480}>
        <Field label="Tujuan / penerima" placeholder="mis. Yayasan Bani Ismail" value={f.penerima} onChangeText={(v) => setF({ ...f, penerima: v })} />
        {s && s.penerima.length ? <View style={{ gap: 6 }}><T mut size={12}>Penerima sebelumnya</T><Chips opts={s.penerima} val={f.penerima} set={(v) => setF({ ...f, penerima: v })} /></View> : null}
        <View style={{ gap: 6 }}><T b size={13.5}>Asnaf</T><Select title="Asnaf" value={f.asnaf} onChange={(v) => setF({ ...f, asnaf: v })} options={toOpts(ASNAF_OPTIONS)} /></View>
        <View style={{ gap: 6 }}><T b size={13.5}>Sumber dana</T><Select title="Jenis Dana" value={f.jenis} onChange={(v) => setF({ ...f, jenis: v as JenisDonasi })} options={toOpts(JENIS_LIST)} />
          <T size={12} color={f.nominal > sisa ? C.red : C.mut}>Dana {f.jenis} tersedia: {rupiah(sisa)}</T></View>
        <Field label="Nominal" prefix="Rp" keyboardType="numeric" error={f.nominal > sisa} value={f.nominal ? angka(f.nominal) : ''} onChangeText={(v) => setF({ ...f, nominal: Number(v.replace(/\D/g, '')) })} />
        <Field label="Keterangan (opsional)" placeholder="mis. Bantuan pangan untuk santri" value={f.keterangan} onChangeText={(v) => setF({ ...f, keterangan: v })} />
        <View style={{ gap: 6 }}><T b size={13.5}>Status</T><Select title="Status" value={f.status} onChange={(v) => setF({ ...f, status: v as 'Selesai' | 'Menunggu' })}
          options={[{ value: 'Selesai', label: 'Selesai — dana langsung disalurkan' }, { value: 'Menunggu', label: 'Menunggu — dijadwalkan' }]} /></View>
        {sisa <= 0 ? <Note>Belum ada dana {f.jenis} yang tersedia. Dana muncul setelah donasi diverifikasi di menu Daftar Donasi.</Note> : null}
        {err ? <ErrorBox>{err}</ErrorBox> : null}
        <Btn disabled={busy || !f.penerima.trim() || f.nominal < 1000 || f.nominal > sisa} onPress={save}>{busy ? 'Memproses…' : 'Salurkan Dana'}</Btn>
      </AppModal>
    </Screen>
  )
}
