import React, { useMemo, useState } from 'react'
import { Platform, Pressable, View } from 'react-native'
import { Lock, Trash2 } from 'lucide-react-native'
import { COLORS as C } from '../constants/theme'
import { useAsync } from '../hooks/useAsync'
import { useAuth } from '../hooks/useAuth'
import { privasiService } from '../services'
import { KDF_ITER, VAULT_CHECK, decryptText, deriveKey, encryptText, getVaultKey, lockVault, randomBytes, setVaultKey, toB64 } from '../utils/e2ee'
import { fmtDateTime } from '../utils/format'
import { AppModal, Badge, Btn, Card, ErrorBox, Field, Loading, Note, Row, T, useToast } from './ui'

const tick = () => new Promise<void>((r) => setTimeout(r, 40))   // beri waktu UI menampilkan "Memproses…" sebelum perhitungan berat
const mono = Platform.select({ web: 'monospace', default: 'Courier' })

/** Brankas Pribadi: catatan yang dienkripsi end-to-end di perangkat. Server hanya menyimpan ciphertext. */
export function BrankasCard({ onChange }: { onChange: () => void }) {
  const { user } = useAuth(); const toast = useToast(); const uid = user?.id ?? ''
  const v = useAsync(privasiService.brankas)
  const [key, setKey] = useState<Uint8Array | null>(getVaultKey(uid))
  const [modal, setModal] = useState<'aktif' | 'buka' | 'reset' | null>(null)
  const [pass, setPass] = useState(''); const [pass2, setPass2] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false)
  const [judul, setJudul] = useState(''); const [isi, setIsi] = useState('')
  const data = v.data
  const notes = useMemo(() => (key && data ? data.catatan.map((n) => {
    try { const o = JSON.parse(decryptText(key, n)) as { judul: string; isi: string }; return { n, judul: o.judul, isi: o.isi } } catch { return { n, judul: '(tidak dapat dibuka)', isi: '' } }
  }) : []), [key, data])
  const open = (m: 'aktif' | 'buka' | 'reset') => { setPass(''); setPass2(''); setErr(''); setModal(m) }
  const run = async (fn: () => Promise<void>) => { setBusy(true); setErr(''); await tick(); try { await fn() } catch (e) { setErr(e instanceof Error ? e.message : 'Terjadi kesalahan.') } finally { setBusy(false) } }
  const refresh = async () => { await v.reload(); onChange() }

  const activate = () => run(async () => {
    if (pass.length < 8) throw new Error('Frasa sandi minimal 8 karakter.')
    if (pass !== pass2) throw new Error('Konfirmasi frasa sandi tidak sama.')
    const salt = toB64(randomBytes(16)), k = deriveKey(pass, salt, KDF_ITER)
    await privasiService.aktifkanBrankas({ salt, iter: KDF_ITER, verifier: encryptText(k, VAULT_CHECK) })
    setVaultKey(uid, k); setKey(k); setModal(null); await refresh(); toast('Brankas diaktifkan. Isinya hanya dapat dibuka dengan frasa sandi Anda.')
  })
  const unlock = () => run(async () => {
    if (!data?.salt || !data.iter || !data.verifier) throw new Error('Data brankas tidak lengkap.')
    const k = deriveKey(pass, data.salt, data.iter)
    let okay = false
    try { okay = decryptText(k, data.verifier) === VAULT_CHECK } catch { okay = false }
    if (!okay) throw new Error('Frasa sandi salah.')
    setVaultKey(uid, k); setKey(k); setModal(null)
  })
  const lock = () => { lockVault(); setKey(null) }
  const add = () => run(async () => {
    if (!key) return
    if (!judul.trim() && !isi.trim()) throw new Error('Isi judul atau catatan terlebih dahulu.')
    await privasiService.tambahCatatan(encryptText(key, JSON.stringify({ judul: judul.trim() || 'Tanpa judul', isi: isi.trim() })))
    setJudul(''); setIsi(''); await refresh(); toast('Catatan dienkripsi dan disimpan.')
  })
  const del = (id: string) => run(async () => { await privasiService.hapusCatatan(id); await refresh() })
  const reset = () => run(async () => { await privasiService.resetBrankas(); lock(); setModal(null); await refresh(); toast('Brankas dihapus permanen.') })

  const status = !data?.aktif ? 'Belum aktif' : key ? 'Terbuka' : 'Terkunci'
  return (
    <Card title="Brankas Pribadi (Enkripsi End-to-End)" sub="Simpan catatan sensitif, misalnya hitungan harta untuk zakat maal, yang tidak dapat dibaca siapa pun selain Anda."
      right={<Badge tone={status === 'Terbuka' ? 'ok' : status === 'Terkunci' ? 'warn' : 'gray'}>{status}</Badge>}>
      <Note blue icon={Lock}>Dienkripsi di perangkat Anda dengan AES-256-GCM. Frasa sandi dan kunci tidak pernah dikirim ke server, sehingga server, Amil, dan Admin hanya melihat data acak. Jika frasa sandi terlupa, isi brankas tidak dapat dipulihkan.</Note>
      {v.error ? <View style={{ marginTop: 12 }}><ErrorBox>{v.error}</ErrorBox></View> : null}
      {v.loading || !data ? <Loading /> : (
        <View style={{ marginTop: 14, gap: 14 }}>
          {!data.aktif ? <View style={{ alignSelf: 'flex-start' }}><Btn icon={Lock} onPress={() => open('aktif')}>Aktifkan Brankas</Btn></View> : null}
          {data.aktif && !key ? (
            <Row style={{ justifyContent: 'flex-start', flexWrap: 'wrap', gap: 14 }}>
              <Btn icon={Lock} onPress={() => open('buka')}>Buka Brankas</Btn>
              <Pressable onPress={() => open('reset')}><T size={12.5} color={C.red} style={{ textDecorationLine: 'underline' }}>Lupa frasa sandi? Hapus brankas</T></Pressable>
            </Row>) : null}
          {data.aktif && key ? (<>
            <View style={{ gap: 10, borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 14 }}>
              <T b size={13.5}>Tambah catatan terenkripsi</T>
              <Field placeholder="Judul (mis. Hitungan harta Desember)" value={judul} onChangeText={setJudul} />
              <Field placeholder="Isi catatan…" multiline value={isi} onChangeText={setIsi} boxStyle={{ minHeight: 80, alignItems: 'flex-start' }} />
              {err ? <ErrorBox>{err}</ErrorBox> : null}
              <Row style={{ justifyContent: 'flex-start', flexWrap: 'wrap', gap: 10 }}><Btn disabled={busy} onPress={add}>{busy ? 'Mengenkripsi…' : 'Enkripsi & Simpan'}</Btn><Btn kind="line" onPress={lock}>Kunci Brankas</Btn></Row>
            </View>
            {notes.length === 0 ? <T mut size={13}>Belum ada catatan di brankas.</T> : notes.map(({ n, judul: j, isi: s }) => (
              <View key={n.id} style={{ borderWidth: 1, borderColor: C.line, borderRadius: 10, padding: 14, gap: 6 }}>
                <Row style={{ alignItems: 'flex-start' }}><View style={{ flex: 1 }}><T b>{j}</T><T mut size={11.5}>{fmtDateTime(n.dibuat)}</T></View>
                  <Pressable onPress={() => del(n.id)} accessibilityLabel="Hapus catatan" hitSlop={8}><Trash2 size={17} color={C.red} /></Pressable></Row>
                {s ? <T size={13.5} style={{ lineHeight: 20 }}>{s}</T> : null}
                <View style={{ backgroundColor: '#f1f3f8', borderRadius: 6, padding: 8 }}>
                  <T size={10.5} mut>Yang tersimpan di server (hanya data acak):</T>
                  <T size={10.5} mut style={{ fontFamily: mono }} numberOfLines={2}>iv {n.iv} · ct {n.ct.slice(0, 64)}{n.ct.length > 64 ? '…' : ''}</T>
                </View>
              </View>))}
          </>) : null}
        </View>)}

      <AppModal visible={modal === 'aktif'} onClose={() => setModal(null)} title="Aktifkan Brankas Pribadi" width={460}>
        <Field label="Frasa sandi brankas" secure hint="Minimal 8 karakter. Berbeda dari kata sandi login." value={pass} onChangeText={setPass} />
        <Field label="Ulangi frasa sandi" secure value={pass2} onChangeText={setPass2} />
        <Note>Frasa ini tidak disimpan di server. Catat di tempat aman: jika hilang, isi brankas tidak dapat dipulihkan oleh siapa pun.</Note>
        {err ? <ErrorBox>{err}</ErrorBox> : null}
        <Btn disabled={busy} onPress={activate}>{busy ? 'Memproses…' : 'Aktifkan'}</Btn>
      </AppModal>
      <AppModal visible={modal === 'buka'} onClose={() => setModal(null)} title="Buka Brankas" width={420}>
        <Field label="Frasa sandi brankas" secure value={pass} onChangeText={setPass} onSubmitEditing={unlock} />
        {err ? <ErrorBox>{err}</ErrorBox> : null}
        <Btn disabled={busy || !pass} onPress={unlock}>{busy ? 'Memproses…' : 'Buka'}</Btn>
      </AppModal>
      <AppModal visible={modal === 'reset'} onClose={() => setModal(null)} title="Hapus Brankas" width={440}>
        <Note>Semua catatan terenkripsi akan dihapus permanen dan tidak dapat dipulihkan. Setelah itu Anda dapat membuat brankas baru dengan frasa sandi baru.</Note>
        {err ? <ErrorBox>{err}</ErrorBox> : null}
        <Btn kind="danger" disabled={busy} onPress={reset}>Hapus Brankas Permanen</Btn>
      </AppModal>
    </Card>
  )
}
