import React, { useState } from 'react'
import { Pressable, View } from 'react-native'
import { NativeStackScreenProps } from '@react-navigation/native-stack'
import { AuthLayout } from '../components/AuthLayout'
import { Btn, Checkbox, ErrorBox, Field, H, Note, Row, T, useToast } from '../components/ui'
import { COLORS as C } from '../constants/theme'
import { useAuth } from '../hooks/useAuth'
import { AuthStackParams } from '../types'

export function LoginScreen({ navigation }: NativeStackScreenProps<AuthStackParams, 'Login'>) {
  const { login } = useAuth(); const toast = useToast()
  const [email, setEmail] = useState(''); const [pw, setPw] = useState(''); const [remember, setRemember] = useState(false)
  const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const submit = async () => {
    if (busy) return
    setErr(''); setBusy(true)
    try { await login(email, pw, remember) } catch (e) { setErr(e instanceof Error ? e.message : 'Gagal masuk.'); setBusy(false) }
  }
  return (
    <AuthLayout>
      <View><H size={30}>Masuk ke AmanahKu</H><T mut size={14}>Akses layanan zakat dengan akun AmanahKu Anda.</T></View>
      <Field label="Alamat email" placeholder="nama@amanah.id" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
      <Field label="Kata sandi" placeholder="Masukkan kata sandi" secure value={pw} onChangeText={setPw} onSubmitEditing={submit} />
      <Row><Checkbox checked={remember} onChange={setRemember} label="Ingat saya" />
        <Pressable onPress={() => toast('Hubungi administrator AmanahKu untuk mengatur ulang kata sandi.')}><T b size={13} color="#1d4f91" style={{ textDecorationLine: 'underline' }}>Lupa kata sandi?</T></Pressable></Row>
      {err ? <ErrorBox>{err}</ErrorBox> : null}
      <Btn onPress={submit} disabled={busy}>{busy ? 'Memproses…' : 'Masuk'}</Btn>
      <Note>Hak akses mengikuti peran akun Anda: muzakki, amil, bendahara, atau admin.</Note>
      <View style={{ height: 1, backgroundColor: C.line }} />
      <T mut size={13.5}>Belum punya akun donatur? <T b size={13.5} color="#1d4f91" style={{ textDecorationLine: 'underline' }} onPress={() => navigation.navigate('Daftar')}>Daftar sebagai muzakki</T></T>
    </AuthLayout>
  )
}
