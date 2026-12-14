import React, { useState } from 'react'
import { View } from 'react-native'
import { Activity, CircleCheck, Plus, Search, TriangleAlert } from 'lucide-react-native'
import { Col, DataTable } from '../components/DataTable'
import { AppModal, Badge, Btn, Card, ErrorBox, Field, KV, Loading, PageHead, Row, Screen, Select, Stats, T, toOpts, useToast } from '../components/ui'
import { useAsync, useDebounce } from '../hooks/useAsync'
import { useAuth } from '../hooks/useAuth'
import { adminService } from '../services'
import { UserAccount, UserDetail } from '../types'
import { fmtDateTime } from '../utils/format'

const ROLES = ['Muzakki', 'Amil', 'Bendahara', 'Admin']
export function PenggunaScreen() {
  const toast = useToast(); const { user: me } = useAuth()
  const [q, setQ] = useState(''); const [role, setRole] = useState(''); const [status, setStatus] = useState('')
  const search = useDebounce(q)
  const all = useAsync(() => adminService.users({}), [])
  const list = useAsync(() => adminService.users({ search, role, status }), [search, role, status])
  const [detail, setDetail] = useState<UserDetail | null>(null); const [form, setForm] = useState(false); const [busy, setBusy] = useState(false); const [err, setErr] = useState('')
  const [f, setF] = useState({ name: '', email: '', role: 'amil', password: '' })
  const refresh = () => Promise.all([all.reload(), list.reload()])
  const open = async (id: string) => { try { setDetail(await adminService.user(id)) } catch (e) { toast(e instanceof Error ? e.message : 'Gagal memuat.', 'err') } }
  const toggle = async (u: UserDetail) => {
    setBusy(true)
    try { const r = await adminService.setStatus(u.id, u.status === 'Aktif' ? 'Nonaktif' : 'Aktif'); setDetail(null); await refresh(); toast(`${r.name} kini ${r.status}.`) } catch (e) { toast(e instanceof Error ? e.message : 'Gagal.', 'err') } finally { setBusy(false) }
  }
  const create = async () => {
    setBusy(true); setErr('')
    try { await adminService.createUser(f); setForm(false); await refresh(); toast('Pengguna ditambahkan.') } catch (e) { setErr(e instanceof Error ? e.message : 'Gagal menyimpan.') } finally { setBusy(false) }
  }
  const cols: Col<UserAccount>[] = [
    { h: 'Nama / Email', role: 'title', flex: 1.6, r: (u) => <View><T b size={13}>{u.name}</T><T mut size={11.5}>{u.email}</T></View> },
    { h: 'Peran', r: (u) => <Badge tone={u.role === 'muzakki' ? 'warn' : 'blue'}>{u.roleLabel}</Badge> },
    { h: 'Status', role: 'badge', r: (u) => <Badge tone={u.status === 'Aktif' ? 'ok' : 'gray'}>{u.status}</Badge> },
    { h: 'Login Terakhir', muted: true, flex: 1.2, r: (u) => (u.lastLogin ? fmtDateTime(u.lastLogin) : 'Belum pernah') },
    { h: 'Aksi', role: 'actions', right: true, r: (u) => <Btn kind="line" small onPress={() => open(u.id)}>Detail</Btn> },
  ]
  const a = all.data ?? [], aktif = a.filter((u) => u.status === 'Aktif').length
  return (
    <Screen>
      <PageHead title="Manajemen Pengguna" sub="Kelola akun, status, dan hak akses sesuai peran di AmanahKu."
        right={<Btn icon={Plus} onPress={() => { setErr(''); setF({ name: '', email: '', role: 'amil', password: '' }); setForm(true) }}>Tambah Pengguna</Btn>} />
      <Stats items={[
        { icon: Activity, tag: 'Semua peran', label: 'Total Pengguna', value: `${a.length} Akun` },
        { icon: CircleCheck, tone: 'green', tag: 'Dapat masuk', label: 'Pengguna Aktif', value: `${aktif} Akun` },
        { icon: TriangleAlert, tone: 'red', tag: 'Akses diblokir', label: 'Pengguna Nonaktif', value: `${a.length - aktif} Akun` },
      ]} />
      <Card title="Daftar Pengguna">
        <Row style={{ flexWrap: 'wrap', marginBottom: 16, gap: 10 }}>
          <View style={{ flexGrow: 3, flexBasis: 260 }}><Field icon={Search} placeholder="Cari nama atau alamat email..." value={q} onChangeText={setQ} /></View>
          <View style={{ flexGrow: 1, flexBasis: 150 }}><Select title="Peran" value={role} onChange={setRole} options={[{ value: '', label: 'Semua Peran' }, ...toOpts(ROLES)]} /></View>
          <View style={{ flexGrow: 1, flexBasis: 150 }}><Select title="Status" value={status} onChange={setStatus} options={[{ value: '', label: 'Semua Status' }, ...toOpts(['Aktif', 'Nonaktif'])]} /></View>
        </Row>
        {list.error ? <ErrorBox>{list.error}</ErrorBox> : null}
        {list.loading || !list.data ? <Loading /> : (<><DataTable cols={cols} rows={list.data} /><T mut size={12.5} style={{ marginTop: 14 }}>Menampilkan {list.data.length} pengguna</T></>)}
      </Card>
      <AppModal visible={!!detail} onClose={() => setDetail(null)} title="Detail Pengguna" width={440}>
        {detail ? (<>
          <KV rows={[['Nama', detail.name], ['Email', detail.email], ['Peran', detail.roleLabel], ['Telepon', detail.phone || '—'], ['Domisili', detail.domisili || '—'],
            ['Status', <Badge key="s" tone={detail.status === 'Aktif' ? 'ok' : 'gray'}>{detail.status}</Badge>], ['Login terakhir', detail.lastLogin ? fmtDateTime(detail.lastLogin) : 'Belum pernah']]} />
          {detail.id !== me?.id ? <Btn kind={detail.status === 'Aktif' ? 'line' : 'dark'} disabled={busy} onPress={() => toggle(detail)}>{detail.status === 'Aktif' ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}</Btn> : null}
        </>) : null}
      </AppModal>
      <AppModal visible={form} onClose={() => setForm(false)} title="Tambah Pengguna" width={460}>
        <Field label="Nama lengkap" value={f.name} onChangeText={(v) => setF({ ...f, name: v })} />
        <Field label="Alamat email" autoCapitalize="none" keyboardType="email-address" value={f.email} onChangeText={(v) => setF({ ...f, email: v })} />
        <View style={{ gap: 6 }}><T b size={13.5}>Peran</T><Select title="Peran" value={f.role} onChange={(v) => setF({ ...f, role: v })} options={[{ value: 'muzakki', label: 'Muzakki' }, { value: 'amil', label: 'Amil' }, { value: 'bendahara', label: 'Bendahara' }, { value: 'admin', label: 'Admin' }]} /></View>
        <Field label="Kata sandi awal" secure hint="Minimal 8 karakter." value={f.password} onChangeText={(v) => setF({ ...f, password: v })} />
        {err ? <ErrorBox>{err}</ErrorBox> : null}
        <Btn disabled={busy} onPress={create}>Simpan</Btn>
      </AppModal>
    </Screen>
  )
}
