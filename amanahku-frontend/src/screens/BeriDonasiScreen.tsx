import React, { useRef, useState } from 'react'
import { Pressable, TextInput, View } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { ArrowRight, FileText, Lock } from 'lucide-react-native'
import { Banner } from '../components/Banner'
import { AppModal, Btn, Card, Field, IconBox, KV, Note, Row, Screen, Split, T, useToast } from '../components/ui'
import { JENIS_DONASI, METODE_BAYAR, NOMINAL_PRESET } from '../constants/donasi'
import { COLORS as C } from '../constants/theme'
import { useAuth } from '../hooks/useAuth'
import { useBreakpoint } from '../hooks/useBreakpoint'
import { donationService } from '../services'
import { Donation, MetodeBayar } from '../types'
import { angka, rupiah } from '../utils/format'

const Opt = ({ on, onPress, children, style }: { on: boolean; onPress: () => void; children: React.ReactNode; style?: object }) => (
  <Pressable onPress={onPress} accessibilityRole="button" style={[{ borderWidth: on ? 1.5 : 1, borderColor: on ? C.navy : C.line, backgroundColor: on ? '#eef4fb' : '#fff', borderRadius: 8 }, style]}>{children}</Pressable>
)

export function BeriDonasiScreen() {
  const { user } = useAuth(); const toast = useToast()
  const [j, setJ] = useState(0); const [nom, setNom] = useState(250000); const [metode, setMetode] = useState<MetodeBayar>('Virtual Account'); const [doa, setDoa] = useState('')
  const [busy, setBusy] = useState(false); const [done, setDone] = useState<Donation | null>(null)
  const nav = useNavigation<any>(); const { width } = useBreakpoint(); const manual = useRef<TextInput>(null); const jenis = JENIS_DONASI[j]
  const submit = async () => {
    setBusy(true)
    try { setDone(await donationService.create({ jenis: jenis.nama, nominal: nom, metode, doa })); setDoa('') }
    catch (e) { toast(e instanceof Error ? e.message : 'Gagal memproses donasi.', 'err') } finally { setBusy(false) }
  }
  return (
    <Screen>
      <Banner eyebrow="Tunaikan Zakat & Sedekah dengan Tenang" title="Mari Berbagi Kebaikan Hari Ini" text="Setiap rupiah yang Anda titipkan melalui AmanahKu disalurkan secara transparan kepada delapan golongan asnaf yang berhak menerimanya." />
      <Split ratios={[2, 1]}>
        <View style={{ gap: 20 }}>
          <Card title="1. Pilih Jenis Donasi" right={<T mut size={12}>Wajib dipilih</T>}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12 }}>
              {JENIS_DONASI.map((x, i) => (
                <Opt key={x.nama} on={i === j} onPress={() => setJ(i)} style={{ flexGrow: 1, flexBasis: width >= 600 ? '45%' : '100%', flexDirection: 'row', gap: 12, padding: 14, alignItems: 'center' }}>
                  <IconBox icon={x.icon} tone="gold" dark={i === j} /><View style={{ flex: 1 }}><T b>{x.nama}</T><T mut size={12}>{x.deskripsi}</T></View>
                </Opt>
              ))}
            </View>
            <View style={{ marginTop: 14 }}><Note blue>{jenis.info}</Note></View>
          </Card>
          <Card title="2. Pilih Nominal Donasi">
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {NOMINAL_PRESET.map((n) => <Opt key={n} on={n === nom} onPress={() => setNom(n)} style={{ flexGrow: 1, flexBasis: '30%', height: 42, alignItems: 'center', justifyContent: 'center' }}><T b size={13}>{rupiah(n)}</T></Opt>)}
              <Opt on={false} onPress={() => manual.current?.focus()} style={{ flexGrow: 1, flexBasis: '30%', height: 42, alignItems: 'center', justifyContent: 'center' }}><T b size={13}>Nominal Lainnya</T></Opt>
            </View>
            <View style={{ marginTop: 14 }}>
              <Field inputRef={manual} label="Nominal Manual (Rupiah)" prefix="Rp" keyboardType="numeric" value={nom ? angka(nom) : ''} onChangeText={(v) => setNom(Number(v.replace(/\D/g, '')))} />
            </View>
          </Card>
          <Card title="3. Metode Pembayaran & Doa">
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
              {METODE_BAYAR.map((m) => (
                <Opt key={m.nama} on={m.nama === metode} onPress={() => setMetode(m.nama)} style={{ flexGrow: 1, flexBasis: '30%', height: 44, flexDirection: 'row', gap: 8, alignItems: 'center', justifyContent: 'center' }}>
                  <m.icon size={16} color={C.ink} /><T b size={13}>{m.nama}</T></Opt>))}
            </View>
            <View style={{ marginTop: 14 }}><Field label="Catatan atau Doa (Opsional)" placeholder="Tuliskan niat atau doa kebaikan untuk keluarga dan sesama..." multiline value={doa} onChangeText={setDoa} boxStyle={{ minHeight: 96, alignItems: 'flex-start' }} /></View>
          </Card>
        </View>
        <Card>
          <Row style={{ alignItems: 'flex-start', marginBottom: 14 }}><View><T h size={16}>Ringkasan Donasi</T><T mut size={12.5}>Periksa detail transaksi Anda</T></View><IconBox icon={FileText} tone="gold" /></Row>
          <KV rows={[['Jenis Donasi', jenis.nama], ['Nama Muzakki', user?.name ?? ''], ['Nominal Donasi', rupiah(nom)], ['Metode Pembayaran', metode]]} />
          <Row style={{ borderTopWidth: 1, borderColor: C.line, paddingVertical: 16, marginTop: 14 }}><T b>Total Pembayaran</T><T h size={22}>{rupiah(nom)}</T></Row>
          <Btn kind="gold" iconRight={ArrowRight} disabled={nom < 1000 || busy} onPress={submit}>{busy ? 'Memproses…' : 'Lanjutkan Donasi'}</Btn>
          <View style={{ marginTop: 14 }}><Note icon={Lock}>Data pribadi Anda dienkripsi saat disimpan & setiap akses petugas tercatat (audit) sesuai prinsip syariah.</Note></View>
        </Card>
      </Split>
      <AppModal visible={!!done} onClose={() => setDone(null)} title="Donasi Tercatat" width={440}>
        <T style={{ lineHeight: 21 }}>Terima kasih. Donasi Anda sudah diterima sistem dan kini menunggu verifikasi oleh Amil.</T>
        {done ? <KV rows={[['ID Donasi', done.id], ['Jenis', done.jenis], ['Nominal', rupiah(done.nominal)], ['Metode', done.metode], ['Status', done.status]]} /> : null}
        <Btn onPress={() => { setDone(null); nav.navigate('RiwayatDonasi') }}>Lihat Riwayat Donasi</Btn>
        <Btn kind="line" onPress={() => setDone(null)}>Tutup</Btn>
      </AppModal>
    </Screen>
  )
}
