import React from 'react'
import { View } from 'react-native'
import { BgImage } from './BgImage'
import { Sparkles } from 'lucide-react-native'
import { IMG } from '../constants/images'
import { COLORS as C } from '../constants/theme'
import { T } from './ui'

export function Banner({ eyebrow, title, text, icon = true }: { eyebrow: string; title: string; text: string; icon?: boolean }) {
  return (
    <View style={{ borderRadius: 14, overflow: 'hidden', backgroundColor: C.navy }}>
      <BgImage source={IMG.banner} position="right center" style={{ paddingVertical: 28, paddingHorizontal: 28, gap: 8, minHeight: 150, justifyContent: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start', borderWidth: 1, borderColor: '#6e5a1e', backgroundColor: '#1b2440cc', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 }}>
          {icon ? <Sparkles size={12} color={C.gold} /> : null}<T size={11.5} color={C.gold}>{eyebrow}</T>
        </View>
        <T h size={28} color="#fff">{title}</T>
        <T size={13.5} color="#d5ddee" style={{ maxWidth: 620, lineHeight: 21 }}>{text}</T>
      </BgImage>
    </View>
  )
}
