import React, { ReactNode } from 'react'
import { Image, ImageSourcePropType, StyleProp, View, ViewStyle } from 'react-native'

/** Latar gambar yang ukurannya selalu mengikuti kontainer (pengganti ImageBackground yang ukurannya bisa meluber di web). */
export function BgImage({ source, position = 'center', style, children }: { source: ImageSourcePropType; position?: string; style?: StyleProp<ViewStyle>; children?: ReactNode }) {
  return (
    <View style={[{ overflow: 'hidden' }, style]}>
      <Image source={source} resizeMode="cover" style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', objectPosition: position } as object} />
      {children}
    </View>
  )
}
