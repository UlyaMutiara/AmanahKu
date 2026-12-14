import React, { useEffect, useState } from 'react'
import { View } from 'react-native'
import { privasiService } from '../services'
import { KebijakanDoc } from '../types'
import { AppModal, Btn, ErrorBox, Loading, T } from './ui'

/** Kebijakan Privasi & Retensi Data (isinya diambil dari backend agar selalu sama dengan aturan yang berlaku). */
export function KebijakanModal({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const [doc, setDoc] = useState<KebijakanDoc | null>(null); const [err, setErr] = useState('')
  useEffect(() => { if (visible && !doc) privasiService.kebijakan().then(setDoc).catch((e: Error) => setErr(e.message)) }, [visible, doc])
  return (
    <AppModal visible={visible} onClose={onClose} title="Kebijakan Privasi & Retensi Data" width={580}>
      {doc ? (<>
        <T mut size={12}>Versi {doc.versi} · diperbarui {doc.diperbarui}</T>
        {doc.bagian.map((b) => (
          <View key={b.judul} style={{ gap: 6 }}>
            <T h size={14}>{b.judul}</T>
            {b.isi.map((t) => <View key={t} style={{ flexDirection: 'row', gap: 8 }}><T size={13}>•</T><T size={13} style={{ flex: 1, lineHeight: 20 }}>{t}</T></View>)}
          </View>))}
      </>) : err ? <ErrorBox>{err}</ErrorBox> : <Loading />}
      <Btn onPress={onClose}>Tutup</Btn>
    </AppModal>
  )
}
