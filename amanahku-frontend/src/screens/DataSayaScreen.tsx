import React, { useState } from 'react'
import { View } from 'react-native'
import { useNavigation } from '@react-navigation/native'
import { History } from 'lucide-react-native'
import { Avatar } from '../components/AppShell'
import { AppModal, Badge, Btn, Card, ErrorBox, Field, Loading, Note, PageHead, Row, Screen, Split, T, useToast } from '../components/ui'
import { COLORS as C } from '../constants/theme'
import { useAsync } from '../hooks/useAsync'
import { useAuth } from '../hooks/useAuth'
import { profilService } from '../services'

const F = ({ l, v }: { l: string; v?: string | null }) => <View style={{ width: '48%', marginBottom: 18 }}><T mut size={12.5}>{l}</T><T b mut={!v} style={{ marginTop: 3 }}>{v || 'Belum ditambahkan'}</T></View>

export function DataSayaScreen() {
  const { user, updateUser } = useAuth(); const toast = useToast(); const nav = useNavigation<any>()
  const { data: p, loading, error, reload } = useAsync(profilService.get)
  const [edit, setEdit] = useState(false); const [pwd, setPwd] = useState(false)
  const [f, setF] = useState({ name: '', phone: '', domisili: '' }); const [pw, setPw] = useState({ old: '', next: '', again: '' })
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const openEdit = () => { setF({ name: p?.name ?? '', phone: p?.phone ?? '', domisili: p?.domisili ?? '' }); setErr(''); setEdit(true) }
  const run = async (fn: () => Promise<void>, ok: string, close: () => void) => {
    setBusy(true); setErr('')
    try { await fn(); close(); toast(ok) } catch (e) { setErr(e instanceof Error ? e.message : 'Gagal menyimpan.') } finally { setBusy(false) }
  }
  return (
    <Screen>
      <PageHead title="Profil Saya" sub="Lihat dan perbarui informasi pribadi serta pengaturan keamanan akun Anda." />
      {error ? <ErrorBox>{error}</ErrorBox> : null}
      {loading || !p || !user ? <Loading /> : (<>
        <Split ratios={[2, 1]}>
          <Card title="Informasi Pribadi" right={<Btn kind="line" small onPress={openEdit}>Edit Profil</Btn>}>
            <Row style={{ justifyContent: 'flex-start', gap: 14, paddingBottom: 18, marginBottom: 18, borderBottomWidth: 1, borderColor: C.line }}>
              <Avatar user={user} size={48} /><View style={{ flex: 1 }}><T h size={16}>{p.name}</T><T mut size={12.5}>Muzakki</T></View><Badge tone="ok">Terverifikasi</Badge>
            </Row>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' }}>
              <F l="Nama Lengkap" v={p.name} /><F l="Alamat Email" v={p.email} /><F l="Nomor Telepon" v={p.phone} /><F l="Domisili" v={p.domisili} />
            </View>
          </Card>
          <Card title="Keamanan Akun">
            <T b size={13.5}>Kata Sandi</T><T mut size={12.5} style={{ marginVertical: 6, lineHeight: 18 }}>Gunakan kata sandi yang unik untuk melindungi akun Anda.</T>
            <View style={{ alignSelf: 'flex-start' }}><Btn kind="line" small onPress={() => { setPw({ old: '', next: '', again: '' }); setErr(''); setPwd(true) }}>Ubah Kata Sandi</Btn></View>
            <View style={{ height: 1, backgroundColor: C.line, marginVertical: 18 }} />
            <T b size={13.5}>Riwayat Donasi</T><T mut size={12.5} style={{ marginVertical: 6, lineHeight: 18 }}>Tinjau semua donasi yang pernah Anda berikan beserta status verifikasinya.</T>
            <View style={{ alignSelf: 'flex-start' }}><Btn kind="line" small onPress={() => nav.navigate('RiwayatDonasi')}>Lihat Riwayat Donasi</Btn></View>
          </Card>
        </Split>
        <Note blue icon={History}>Seluruh donasi Anda tercatat dan dapat ditinjau kapan saja di halaman Riwayat Donasi.</Note>
      </>)}
      <AppModal visible={edit} onClose={() => setEdit(false)} title="Edit Profil" width={460}>
        <Field label="Nama lengkap" value={f.name} onChangeText={(v) => setF({ ...f, name: v })} />
        <Field label="Nomor telepon" placeholder="08xxxxxxxxxx" keyboardType="phone-pad" value={f.phone} onChangeText={(v) => setF({ ...f, phone: v })} />
        <Field label="Domisili" placeholder="Kota / kabupaten" value={f.domisili} onChangeText={(v) => setF({ ...f, domisili: v })} />
        {err ? <ErrorBox>{err}</ErrorBox> : null}
        <Btn disabled={busy} onPress={() => run(async () => { const r = await profilService.update(f); updateUser({ name: r.name }); await reload() }, 'Profil diperbarui.', () => setEdit(false))}>Simpan</Btn>
      </AppModal>
      <AppModal visible={pwd} onClose={() => setPwd(false)} title="Ubah Kata Sandi" width={460}>
        <Field label="Kata sandi lama" secure value={pw.old} onChangeText={(v) => setPw({ ...pw, old: v })} />
        <Field label="Kata sandi baru" secure hint="Minimal 8 karakter." value={pw.next} onChangeText={(v) => setPw({ ...pw, next: v })} />
        <Field label="Ulangi kata sandi baru" secure value={pw.again} onChangeText={(v) => setPw({ ...pw, again: v })} />
        {err ? <ErrorBox>{err}</ErrorBox> : null}
        <Btn disabled={busy} onPress={() => (pw.next !== pw.again ? setErr('Konfirmasi kata sandi baru tidak sama.') : run(() => profilService.changePassword(pw.old, pw.next).then(() => undefined), 'Kata sandi diubah.', () => setPwd(false)))}>Simpan</Btn>
      </AppModal>
    </Screen>
  )
}
