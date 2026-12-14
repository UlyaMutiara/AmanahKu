import React, { useState } from 'react'
import { Platform, Share, View } from 'react-native'
import { Download, Eye, HeartHandshake, KeyRound, ShieldCheck, Trash2, TriangleAlert } from 'lucide-react-native'
import { BrankasCard } from '../components/Brankas'
import { Col, DataTable } from '../components/DataTable'
import { KebijakanModal } from '../components/KebijakanModal'
import { AppModal, Badge, Btn, Card, ErrorBox, Field, Loading, Note, PageHead, Pagination, Row, Screen, Select, Split, Stats, T, toOpts, useToast } from '../components/ui'
import { COLORS as C } from '../constants/theme'
import { useAsync } from '../hooks/useAsync'
import { useAuth } from '../hooks/useAuth'
import { privasiService } from '../services'
import { AccessItem } from '../types'
import { fmtDate, fmtDateTime, fmtTime } from '../utils/format'

const cols: Col<AccessItem>[] = [
  { h: 'Waktu Akses', role: 'title', r: (a) => <View><T b size={13}>{fmtDate(a.waktu)}</T><T mut size={11.5}>{fmtTime(a.waktu)}</T></View> },
  { h: 'Diakses Oleh', role: 'sub', r: (a) => <View><T b size={13}>{a.oleh}</T><T mut size={11.5}>{a.peran}</T></View> },
  { h: 'Data yang Diakses', muted: true, flex: 1.2, r: (a) => a.data },
  { h: 'Tujuan Akses', r: (a) => a.tujuan },
]

/** Dasbor kedaulatan data: hak akses, persetujuan, ekspor, brankas E2EE, dan hapus data. */
export function PrivasiScreen() {
  const { logout } = useAuth(); const toast = useToast()
  const sum = useAsync(privasiService.ringkasan)
  const [peran, setPeran] = useState(''); const [page, setPage] = useState(1)
  const akses = useAsync(() => privasiService.akses({ peran, page, pageSize: 5 }), [peran, page])
  const [policy, setPolicy] = useState(false); const [exp, setExp] = useState(false)
  const [del, setDel] = useState(false); const [pw, setPw] = useState(''); const [konf, setKonf] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const s = sum.data

  const setuju = async () => { try { await privasiService.setuju(); await sum.reload(); toast('Persetujuan Anda dicatat.') } catch (e) { toast(e instanceof Error ? e.message : 'Gagal.', 'err') } }
  const ekspor = async () => {
    setExp(true)
    try {
      const text = JSON.stringify(await privasiService.ekspor(), null, 2)
      if (Platform.OS === 'web') {
        const url = URL.createObjectURL(new Blob([text], { type: 'application/json' })), a = document.createElement('a')
        a.href = url; a.download = `data-amanahku-${new Date().toISOString().slice(0, 10)}.json`; document.body.appendChild(a); a.click(); a.remove(); URL.revokeObjectURL(url)
      } else await Share.share({ title: 'Data AmanahKu', message: text })
      toast('Salinan data Anda berhasil diunduh.')
    } catch (e) { toast(e instanceof Error ? e.message : 'Gagal mengekspor.', 'err') } finally { setExp(false) }
  }
  const hapus = async () => {
    setBusy(true); setErr('')
    try { await privasiService.hapus(pw, konf); setDel(false); logout() } catch (e) { setErr(e instanceof Error ? e.message : 'Gagal menghapus.') } finally { setBusy(false) }
  }
  return (
    <Screen>
      <PageHead title="Privasi Data" sub="Kedaulatan data Anda: ketahui siapa yang mengakses, unduh salinan, kunci dengan enkripsi, atau hapus data Anda kapan saja." />
      {s ? <Stats items={[
        { icon: Eye, tag: `${s.akses.amil} Amil · ${s.akses.admin} Admin`, label: 'Akses Petugas ke Data Saya', value: `${s.akses.total} Kali` },
        { icon: ShieldCheck, tone: s.persetujuan ? 'green' : 'gold', tag: s.persetujuan ? `Versi ${s.persetujuan.versi}` : 'Perlu persetujuan', tagTone: s.persetujuan ? 'green' : 'gold', label: 'Persetujuan Kebijakan Privasi', value: s.persetujuan ? 'Disetujui' : 'Belum' },
        { icon: KeyRound, tone: 'gold', tag: `${s.brankas.catatan} catatan`, label: 'Brankas E2EE', value: s.brankas.aktif ? 'Aktif' : 'Belum aktif' },
        { icon: HeartHandshake, tag: 'Dianonimkan saat dihapus', label: 'Donasi Tercatat', value: `${s.donasi} Donasi` },
      ]} /> : null}

      <Card title="Hak Akses: Siapa yang Mengakses Data Saya" sub="Setiap akses petugas ke data Anda dicatat. Catatan dihapus otomatis setelah 12 bulan."
        right={<View style={{ width: 150 }}><Select title="Peran" value={peran} onChange={(v) => { setPeran(v); setPage(1) }} options={[{ value: '', label: 'Semua Peran' }, ...toOpts(['Amil', 'Admin'])]} /></View>}>
        {akses.error ? <ErrorBox>{akses.error}</ErrorBox> : null}
        {akses.loading || !akses.data ? <Loading /> : (<><DataTable cols={cols} rows={akses.data.items} empty="Belum ada petugas yang mengakses data Anda." />
          <Pagination page={akses.data.page} pageSize={akses.data.pageSize} total={akses.data.total} onPage={setPage} unit="catatan akses" /></>)}
      </Card>

      <Split>
        <Card title="Persetujuan & Kebijakan Privasi" sub="Dasar pemrosesan data Anda.">
          <Row style={{ justifyContent: 'flex-start', marginBottom: 12 }}>
            {s?.persetujuan ? <Badge tone="ok">Disetujui {fmtDate(s.persetujuan.waktu)}</Badge> : <Badge tone="warn">Belum ada persetujuan tercatat</Badge>}
          </Row>
          <T mut size={13} style={{ lineHeight: 19, marginBottom: 14 }}>Pelajari data apa yang dikumpulkan, siapa yang dapat mengaksesnya, perlindungan yang diterapkan, dan masa simpan data (retensi).</T>
          <Row style={{ justifyContent: 'flex-start', flexWrap: 'wrap', gap: 10 }}>
            <Btn kind="line" onPress={() => setPolicy(true)}>Baca Kebijakan & Retensi</Btn>
            {s && !s.persetujuan ? <Btn onPress={setuju}>Setujui Kebijakan Privasi</Btn> : null}
          </Row>
        </Card>
        <Card title="Ekspor Data Saya" sub="Hak atas salinan data pribadi Anda.">
          <T mut size={13} style={{ lineHeight: 19, marginBottom: 14 }}>Unduh seluruh data Anda dalam format JSON: akun, donasi, riwayat akses, persetujuan, dan salinan terenkripsi isi brankas.</T>
          <View style={{ alignSelf: 'flex-start' }}><Btn icon={Download} disabled={exp} onPress={ekspor}>{exp ? 'Menyiapkan…' : 'Unduh Data Saya (JSON)'}</Btn></View>
        </Card>
      </Split>

      <BrankasCard onChange={sum.reload} />

      <Card title="Hapus Akun & Data Saya" sub="Hak penghapusan data pribadi." style={{ borderColor: '#f1c3bf' }}>
        <T size={13} style={{ lineHeight: 20 }}>Akun, telepon, domisili, doa, riwayat akses, persetujuan, dan brankas Anda akan dihapus permanen. Catatan donasi tetap disimpan secara <T b size={13}>anonim</T> (atas nama “Hamba Allah”) untuk pembukuan dan audit zakat.</T>
        <View style={{ marginTop: 14, alignSelf: 'flex-start' }}><Btn kind="danger" icon={Trash2} onPress={() => { setPw(''); setKonf(''); setErr(''); setDel(true) }}>Hapus Akun & Data Saya</Btn></View>
      </Card>

      <Card title="Dasar Syariah" sub="Mengapa hak-hak ini penting dalam pengelolaan ZISWAF.">
        <View style={{ gap: 10 }}>
          {[['Amanah (QS. An-Nisa: 58; QS. Al-Anfal: 27)', 'Penyelenggara adalah pemegang amanah atas data Anda: hanya pihak yang berhak yang dapat mengaksesnya, dan akses itu dapat Anda periksa.'],
            ['Larangan tajassus (QS. Al-Hujurat: 12)', 'Memata-matai dan mencari-cari kesalahan dilarang. Karena itu data dikumpulkan seminimal mungkin dan setiap akses petugas dicatat.'],
            ['Hifz al-Nafs & Hifz al-‘Irdh', 'Menjaga jiwa dan kehormatan: identitas donatur dan status ekonomi tidak boleh terbuka tanpa hak; enkripsi dan anonimisasi melindungi hal itu.']].map(([t, d]) => (
            <View key={t} style={{ borderLeftWidth: 3, borderLeftColor: C.gold, paddingLeft: 12 }}><T b size={13.5}>{t}</T><T mut size={12.5} style={{ lineHeight: 18, marginTop: 2 }}>{d}</T></View>))}
        </View>
      </Card>

      <KebijakanModal visible={policy} onClose={() => setPolicy(false)} />
      <AppModal visible={del} onClose={() => setDel(false)} title="Hapus Akun & Data Saya" width={460}>
        <View style={{ flexDirection: 'row', gap: 10, backgroundColor: C.redSoft, padding: 12, borderRadius: 8 }}>
          <TriangleAlert size={16} color={C.red} style={{ marginTop: 1 }} /><T size={12.5} color={C.red} style={{ flex: 1, lineHeight: 18 }}>Tindakan ini permanen dan tidak dapat dibatalkan. Akun dapat dihapus setelah semua donasi Anda diverifikasi.</T>
        </View>
        <Field label="Kata sandi" secure value={pw} onChangeText={setPw} />
        <Field label="Ketik HAPUS untuk mengonfirmasi" autoCapitalize="characters" value={konf} onChangeText={setKonf} />
        {err ? <ErrorBox>{err}</ErrorBox> : null}
        <Btn kind="danger" disabled={busy || konf !== 'HAPUS' || !pw} onPress={hapus}>{busy ? 'Menghapus…' : 'Hapus Permanen'}</Btn>
      </AppModal>
    </Screen>
  )
}
