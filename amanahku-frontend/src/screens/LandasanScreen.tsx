import React, { useRef, useState } from 'react'
import { Pressable, ScrollView, Text, View } from 'react-native'
import { ChevronDown, ChevronUp } from 'lucide-react-native'
import { useBreakpoint } from '../hooks/useBreakpoint'
import { Banner } from '../components/Banner'
import { Badge, Card, Row, T } from '../components/ui'
import { ASNAF, AYAT, FAQ, HADIS, SYARIAH_TABS } from '../constants/syariah'
import { COLORS as C, FONT } from '../constants/theme'

export function LandasanScreen() {
  const { isWide } = useBreakpoint()
  const scroll = useRef<ScrollView>(null); const ys = useRef<number[]>([0, 0, 0, 0]); const [tab, setTab] = useState(0); const [open, setOpen] = useState(0)
  const go = (i: number) => { setTab(i); scroll.current?.scrollTo({ y: Math.max(0, ys.current[i] - 12), animated: true }) }
  const sec = (i: number) => ({ onLayout: (e: { nativeEvent: { layout: { y: number } } }) => { ys.current[i] = e.nativeEvent.layout.y } })
  return (
    <ScrollView ref={scroll} style={{ flex: 1, backgroundColor: C.bg }} contentContainerStyle={{ padding: isWide ? 28 : 16, gap: 22, width: '100%', maxWidth: 1100, alignSelf: 'center', paddingBottom: 56 }}>
      <Banner icon={false} eyebrow="Pedoman Pengelolaan Zakat & Donasi" title="Landasan Syariah" text="Seluruh penghimpunan, pengelolaan, dan penyaluran dana pada platform AmanahKu berpedoman pada Al-Qur’an, Hadis sahih, serta ketentuan fikih zakat yang terverifikasi." />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {SYARIAH_TABS.map((t, i) => (
          <Pressable key={t} onPress={() => go(i)} style={{ paddingHorizontal: 16, height: 36, borderRadius: 99, justifyContent: 'center', backgroundColor: i === tab ? C.navy : '#fff', borderWidth: 1, borderColor: i === tab ? C.navy : C.line }}>
            <T b size={13} color={i === tab ? '#fff' : C.ink}>{t}</T></Pressable>))}
      </ScrollView>

      <View style={{ gap: 14 }} {...sec(0)}>
        <T h size={19}>Dalil Al-Qur’an</T>
        {AYAT.map((a) => (
          <Card key={a.ref} style={{ gap: 14 }}>
            <Row><Badge tone="blue">{a.ref}</Badge><T mut size={11.5} style={{ flexShrink: 1, textAlign: 'right' }}>{a.tag}</T></Row>
            <Text style={{ fontFamily: FONT.arab, fontSize: isWide ? 30 : 26, lineHeight: isWide ? 58 : 50, textAlign: 'right', writingDirection: 'rtl', color: C.ink }}>{a.arab}</Text>
            <T style={{ lineHeight: 23 }}>“{a.arti}”</T>
          </Card>))}
      </View>
      <View style={{ gap: 14 }} {...sec(1)}>
        <T h size={19}>Hadis Nabi Muhammad SAW</T>
        <Card style={{ gap: 12 }}><Badge tone="blue">{HADIS.rawi}</Badge><T style={{ lineHeight: 23 }}>“{HADIS.teks}”</T><T mut size={12}>{HADIS.sumber}</T></Card>
      </View>
      <View style={{ gap: 14 }} {...sec(2)}>
        <View><T h size={19}>Delapan Golongan Asnaf</T><T mut size={13}>Penerima hak zakat sebagaimana ditetapkan dalam QS. At-Taubah ayat 60.</T></View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
          {ASNAF.map(([n, d], i) => <Card key={n} style={{ flexGrow: 1, flexBasis: isWide ? '22%' : '45%', gap: 6 }}><T h size={14}>{i + 1}. {n}</T><T mut size={12.5} style={{ lineHeight: 18 }}>{d}</T></Card>)}
        </View>
      </View>
      <View style={{ gap: 14 }} {...sec(3)}>
        <T h size={19}>Ketentuan Zakat & Materi Tambahan</T>
        {FAQ.map(([q, a], i) => (
          <Pressable key={q} onPress={() => setOpen(open === i ? -1 : i)}>
            <Card><Row><T b style={{ flex: 1 }}>{q}</T>{open === i ? <ChevronUp size={18} color={C.mut} /> : <ChevronDown size={18} color={C.mut} />}</Row>{open === i ? <T mut style={{ marginTop: 10, lineHeight: 22 }}>{a}</T> : null}</Card>
          </Pressable>))}
      </View>
    </ScrollView>
  )
}
