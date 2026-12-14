import React, { ReactNode, useState } from 'react'
import { Image, Modal, Pressable, View } from 'react-native'
import { useNavigation, useRoute } from '@react-navigation/native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
import { Award, ChevronDown, LogOut, PanelLeft, ShieldCheck } from 'lucide-react-native'
import { IMG } from '../constants/images'
import { ROLE_LABEL, ROLE_NAV } from '../constants/roles'
import { COLORS as C } from '../constants/theme'
import { useAuth } from '../hooks/useAuth'
import { useBreakpoint } from '../hooks/useBreakpoint'
import { SessionUser } from '../types'
import { T } from './ui'

export function Avatar({ user, size = 36, onDark }: { user: SessionUser; size?: number; onDark?: boolean }) {
  const img = user.role === 'muzakki' ? IMG.avatarMuzakki : user.role === 'amil' ? IMG.avatarAmil : null
  if (img) return <Image source={img} style={{ width: size, height: size, borderRadius: size / 2 }} />
  const ini = user.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
  return <View style={{ width: size, height: size, borderRadius: size / 2, backgroundColor: onDark ? '#14305e' : C.navy, borderWidth: onDark ? 1 : 0, borderColor: C.gold, alignItems: 'center', justifyContent: 'center' }}><T b size={size * 0.34} color={onDark ? C.gold : '#fff'}>{ini}</T></View>
}
const subtitle = (u: SessionUser) => (u.role === 'muzakki' ? 'Akun Terverifikasi' : u.title ?? ROLE_LABEL[u.role])

function Sidebar({ collapsed, toggle }: { collapsed: boolean; toggle: () => void }) {
  const { user, logout } = useAuth(); const nav = useNavigation<any>(); const route = useRoute()
  if (!user) return null
  const items = ROLE_NAV[user.role]
  return (
    <View style={{ width: collapsed ? 76 : 244, backgroundColor: C.navy2, paddingVertical: 18, justifyContent: 'space-between' }}>
      <View>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between', paddingHorizontal: collapsed ? 0 : 16, paddingBottom: 18, borderBottomWidth: 1, borderColor: '#ffffff14' }}>
          {collapsed ? <Pressable onPress={toggle} accessibilityLabel="Perbesar menu"><Image source={IMG.logo} style={{ width: 38, height: 38 }} /></Pressable> : (<>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
              <Image source={IMG.logo} style={{ width: 38, height: 38 }} />
              <View><T h size={15} color={C.gold}>AmanahKu</T><T size={11} color="#9fb0cf">Portal {ROLE_LABEL[user.role]}</T></View>
            </View>
            <Pressable onPress={toggle} accessibilityLabel="Ciutkan menu" hitSlop={8}><PanelLeft size={18} color="#9fb0cf" /></Pressable></>)}
        </View>
        <View style={{ padding: 12, gap: 4, marginTop: 8 }}>
          {items.map((it, i) => {
            const on = route.name === it.name, I = it.icon
            return (
              <React.Fragment key={it.name}>
                {i === items.length - 1 ? <View style={{ height: 1, backgroundColor: '#ffffff14', marginVertical: 8 }} /> : null}
                <Pressable onPress={() => nav.navigate(it.name)} accessibilityRole="button" accessibilityLabel={it.title}
                  style={({ hovered }: any) => ({ flexDirection: 'row', alignItems: 'center', justifyContent: collapsed ? 'center' : 'flex-start', gap: 12, height: 44, paddingHorizontal: collapsed ? 0 : 14, borderRadius: 8,
                    backgroundColor: on ? C.navy3 : hovered ? '#0c1f3d' : 'transparent', borderLeftWidth: 3, borderLeftColor: on ? C.gold : 'transparent' })}>
                  <I size={19} color={on ? C.gold : '#c9d3e6'} />{collapsed ? null : <T b={on} size={14} color={on ? '#fff' : '#c9d3e6'}>{it.title}</T>}
                </Pressable>
              </React.Fragment>
            )
          })}
        </View>
      </View>
      <View style={{ paddingHorizontal: collapsed ? 0 : 16, borderTopWidth: 1, borderColor: '#ffffff14', paddingTop: 16, gap: 14, alignItems: collapsed ? 'center' : 'stretch' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Avatar user={user} size={34} onDark />
          {collapsed ? null : <View style={{ flex: 1 }}><T b size={13} color="#fff" numberOfLines={1}>{user.name}</T><T size={11} color="#9fb0cf" numberOfLines={1}>{user.email}</T></View>}
        </View>
        <Pressable onPress={logout} accessibilityRole="button" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><LogOut size={17} color="#c9d3e6" />{collapsed ? null : <T size={13.5} color="#c9d3e6">Keluar</T>}</Pressable>
      </View>
    </View>
  )
}

function UserMenu({ visible, onClose }: { visible: boolean; onClose: () => void }) {
  const { user, logout } = useAuth()
  if (!user) return null
  return (
    <Modal transparent visible={visible} animationType="fade" onRequestClose={onClose}>
      <Pressable onPress={onClose} style={{ flex: 1, alignItems: 'flex-end', paddingTop: 64, paddingRight: 16 }}>
        <Pressable onPress={() => {}} style={{ width: 260, backgroundColor: '#fff', borderRadius: 12, borderWidth: 1, borderColor: C.line, padding: 14, gap: 12, shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 18, elevation: 8 }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><Avatar user={user} size={40} /><View style={{ flex: 1 }}><T b numberOfLines={1}>{user.name}</T><T mut size={11.5} numberOfLines={1}>{user.email}</T></View></View>
          <Pressable onPress={() => { onClose(); logout() }} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10, borderTopWidth: 1, borderColor: C.line }}><LogOut size={17} color={C.red} /><T b color={C.red}>Keluar</T></Pressable>
        </Pressable>
      </Pressable>
    </Modal>
  )
}

function Topbar({ title, crumb, wide }: { title: string; crumb: string; wide: boolean }) {
  const { user } = useAuth(); const ins = useSafeAreaInsets(); const [menu, setMenu] = useState(false)
  if (!user) return null
  const RoleIcon = user.role === 'admin' ? ShieldCheck : Award
  return (
    <View style={{ backgroundColor: '#fff', borderBottomWidth: 1, borderColor: C.line, paddingTop: wide ? 0 : ins.top, paddingHorizontal: wide ? 28 : 16, minHeight: wide ? 68 : 56 + ins.top, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
      <View>{wide ? <T mut size={12}>{crumb} <T mut size={12}>›</T> <T b size={12}>{title}</T></T> : null}<T h size={wide ? 18 : 17}>{title}</T></View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
        {wide ? <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: user.role === 'admin' ? C.blueSoft : C.goldSoft, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99 }}>
          <RoleIcon size={13} color={user.role === 'admin' ? C.blue : C.goldInk} /><T b size={12} color={user.role === 'admin' ? C.blue : C.goldInk}>{ROLE_LABEL[user.role]}</T></View> : null}
        {wide ? <View style={{ width: 1, height: 30, backgroundColor: C.line }} /> : null}
        <Pressable onPress={() => setMenu(true)} accessibilityRole="button" accessibilityLabel="Menu akun" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Avatar user={user} size={36} />
          {wide ? <View><T b size={13}>{user.name}</T><T mut size={11.5}>{subtitle(user)}</T></View> : null}
          {wide ? <ChevronDown size={16} color={C.mut} /> : null}
        </Pressable>
      </View>
      <UserMenu visible={menu} onClose={() => setMenu(false)} />
    </View>
  )
}

function BottomNav() {
  const { user } = useAuth(); const nav = useNavigation<any>(); const route = useRoute(); const ins = useSafeAreaInsets()
  if (!user) return null
  return (
    <View style={{ flexDirection: 'row', backgroundColor: '#fff', borderTopWidth: 1, borderColor: C.line, paddingBottom: Math.max(ins.bottom, 6), paddingTop: 6 }}>
      {ROLE_NAV[user.role].map((it) => { const on = route.name === it.name, I = it.icon
        return <Pressable key={it.name} onPress={() => nav.navigate(it.name)} accessibilityRole="button" accessibilityLabel={it.title} style={{ flex: 1, alignItems: 'center', gap: 3, paddingVertical: 4 }}>
          <I size={21} color={on ? C.navy : C.mut} strokeWidth={on ? 2.4 : 1.8} /><T size={10.5} b={on} color={on ? C.navy : C.mut} numberOfLines={1}>{it.short}</T></Pressable> })}
    </View>
  )
}

export function AppShell({ title, crumb, children }: { title: string; crumb?: string; children: ReactNode }) {
  const { isWide } = useBreakpoint(); const { user } = useAuth(); const [collapsed, setCollapsed] = useState(false)
  if (!user) return null
  return (
    <View style={{ flex: 1, flexDirection: isWide ? 'row' : 'column', backgroundColor: C.bg }}>
      {isWide ? <Sidebar collapsed={collapsed} toggle={() => setCollapsed(!collapsed)} /> : null}
      <View style={{ flex: 1, minWidth: 0 }}>
        <Topbar title={title} crumb={crumb ?? ROLE_LABEL[user.role]} wide={isWide} />
        <View style={{ flex: 1 }}>{children}</View>
        {isWide ? null : <BottomNav />}
      </View>
    </View>
  )
}
