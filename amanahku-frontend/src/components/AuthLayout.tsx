import React, { ReactNode } from 'react'
import { Image, ScrollView, View } from 'react-native'
import { BgImage } from './BgImage'
import { BookOpen, Sparkles } from 'lucide-react-native'
import { IMG } from '../constants/images'
import { COLORS as C } from '../constants/theme'
import { useBreakpoint } from '../hooks/useBreakpoint'
import { T } from './ui'

function Hero({ wide }: { wide: boolean }) {
  const fs = wide ? 48 : 32
  return (
    <View style={{ width: wide ? '50%' : '100%' }}><BgImage source={IMG.hero} position="center bottom" style={{ flex: wide ? 1 : undefined, backgroundColor: C.navy2, padding: wide ? 48 : 24, paddingTop: wide ? 40 : 44, justifyContent: 'space-between', gap: 28 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Image source={IMG.logo} style={{ width: 42, height: 42 }} />
        <View><T h size={18} color={C.gold}>AmanahKu</T><T size={11.5} color="#c9d3e6">Berbagi Kebaikan, Menebar Keberkahan</T></View>
      </View>
      <View style={{ gap: 16 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', borderWidth: 1, borderColor: '#6e5a1e', backgroundColor: '#1b2440cc', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 99 }}>
          <Sparkles size={13} color={C.gold} /><T size={12} color={C.gold}>Platform Zakat & Donasi Terpercaya</T>
        </View>
        <T h size={fs} color="#fff" style={{ lineHeight: fs * 1.15 }}>Setiap <T h size={fs} color={C.gold}>Kebaikan</T>{'\n'}Membawa <T h size={fs} color={C.gold}>Keberkahan</T></T>
        <T size={14.5} color="#d5ddee" style={{ lineHeight: 23, maxWidth: 470 }}>Kelola zakat, infak, dan sedekah Anda melalui sistem keuangan syariah yang aman, transparan, dan teraudit secara berkala.</T>
        <View style={{ flexDirection: 'row', gap: 24, maxWidth: 520, borderTopWidth: 1, borderColor: '#ffffff26', paddingTop: 18, marginTop: 6 }}>
          {[['100%', 'Tercatat & Teraudit'], ['8 Asnaf', 'Penyaluran Tepat Sasaran'], ['24/7', 'Akses Laporan Real-time']].map(([a, b]) => (
            <View key={a} style={{ flex: 1 }}><T h size={18} color={C.gold}>{a}</T><T size={11.5} color="#c9d3e6" style={{ marginTop: 2 }}>{b}</T></View>))}
        </View>
      </View>
      {wide ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderColor: '#ffffff26', paddingTop: 16 }}>
          <T size={12} color="#c9d3e6">© 2026 AmanahKu Islamic Fintech</T>
          <View style={{ flexDirection: 'row', gap: 6, alignItems: 'center' }}><BookOpen size={14} color={C.gold} /><T size={12} color={C.gold}>Landasan Syariah</T></View>
        </View>
      ) : null}
    </BgImage></View>
  )
}

export function AuthLayout({ children }: { children: ReactNode }) {
  const { isWide } = useBreakpoint()
  const form = <View style={{ width: '100%', maxWidth: 400, gap: 14, alignSelf: 'center' }}>{children}</View>
  if (isWide) {
    return (
      <View style={{ flex: 1, flexDirection: 'row', backgroundColor: '#fff' }}>
        <Hero wide />
        <ScrollView style={{ width: '50%' }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: 48 }} keyboardShouldPersistTaps="handled">{form}</ScrollView>
      </View>
    )
  }
  return <ScrollView style={{ flex: 1, backgroundColor: '#fff' }} keyboardShouldPersistTaps="handled"><Hero wide={false} /><View style={{ padding: 24 }}>{form}</View></ScrollView>
}
