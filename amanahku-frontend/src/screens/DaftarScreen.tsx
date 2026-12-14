import React, { useState } from 'react'
import { View } from 'react-native'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { AuthLayout } from '../components/AuthLayout'
import { KebijakanModal } from '../components/KebijakanModal'
import { Btn, Checkbox, ErrorBox, Field, H, T } from '../components/ui'
import { COLORS as C } from '../constants/theme'
import { useAuth } from '../hooks/useAuth'
import { AuthStackParams } from '../types'

export function DaftarScreen({ navigation }: NativeStackScreenProps<AuthStackParams, 'Daftar'>) {
  const { register } = useAuth()
  const [f, setF] = useState({ name: '', email: '', pw: '', pw2: '' }); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const [consent, setConsent] = useState(false); const [policy, setPolicy] = useState(false)
  const set = (k: keyof typeof f) => (v: string) => setF({ ...f, [k]: v })
  const submit = async () => {
    if (busy) return
    if (f.pw !== f.pw2) return setErr('Konfirmasi kata sandi tidak sama.')
    setErr(''); setBusy(true)
    try { await register(f.name, f.email, f.pw, consent) } catch (e) { setErr(e instanceof Error ? e.message : 'Gagal mendaftar.'); setBusy(false) }
  }
  return (
    <AuthLayout>
      <View><H size={30}>Daftar sebagai Muzakki</H><T mut size={14}>Buat akun AmanahKu untuk mulai menunaikan zakat dan berdonasi.</T></View>
      <Field label="Nama lengkap" placeholder="Masukkan nama lengkap" value={f.name} onChangeText={set('name')} />
      <Field label="Alamat email" placeholder="nama@amanah.id" value={f.email} onChangeText={set('email')} autoCapitalize="none" keyboardType="email-address" />
      <Field label="Kata sandi" placeholder="Buat kata sandi" secure hint="Gunakan minimal 8 karakter." value={f.pw} onChangeText={set('pw')} />
      <Field label="Konfirmasi kata sandi" placeholder="Masukkan ulang kata sandi" secure value={f.pw2} onChangeText={set('pw2')} onSubmitEditing={submit} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 4 }}>
        <Checkbox checked={consent} onChange={setConsent} label="Saya menyetujui" />
        <T b size={13} color="#1d4f91" style={{ textDecorationLine: 'underline' }} onPress={() => setPolicy(true)}>Kebijakan Privasi</T>
        <T size={13}>dan pemrosesan data pribadi saya untuk layanan zakat.</T>
      </View>
      {err ? <ErrorBox>{err}</ErrorBox> : null}
      <KebijakanModal visible={policy} onClose={() => setPolicy(false)} />
      <Btn onPress={submit} disabled={busy || !consent}>{busy ? 'Memproses…' : 'Daftar'}</Btn>
      <View style={{ height: 1, backgroundColor: C.line }} />
      <T mut size={13.5}>Sudah punya akun? <T b size={13.5} color="#1d4f91" style={{ textDecorationLine: 'underline' }} onPress={() => navigation.navigate('Login')}>Masuk</T></T>
    </AuthLayout>
  )
}
