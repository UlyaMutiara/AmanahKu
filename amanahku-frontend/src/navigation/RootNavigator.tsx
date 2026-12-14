import React, { ComponentType } from 'react'
import { ActivityIndicator, View } from 'react-native'
import { LinkingOptions, NavigationContainer } from '@react-navigation/native'
import { createNativeStackNavigator } from '@react-navigation/native-stack'
import { AppShell } from '../components/AppShell'
import { ROLE_NAV } from '../constants/roles'
import { COLORS as C } from '../constants/theme'
import { useAuth } from '../hooks/useAuth'
import { AuthStackParams, Role } from '../types'
import { BeriDonasiScreen } from '../screens/BeriDonasiScreen'
import { DaftarDonasiScreen } from '../screens/DaftarDonasiScreen'
import { DaftarScreen } from '../screens/DaftarScreen'
import { DataSayaScreen } from '../screens/DataSayaScreen'
import { LandasanScreen } from '../screens/LandasanScreen'
import { LaporanAgregatScreen } from '../screens/LaporanAgregatScreen'
import { LoginScreen } from '../screens/LoginScreen'
import { LogAuditScreen } from '../screens/LogAuditScreen'
import { PenggunaScreen } from '../screens/PenggunaScreen'
import { PenyaluranScreen } from '../screens/PenyaluranScreen'
import { RiwayatDonasiScreen } from '../screens/RiwayatDonasiScreen'
import { PrivasiScreen } from '../screens/PrivasiScreen'

const AuthStack = createNativeStackNavigator<AuthStackParams>()
const MainStack = createNativeStackNavigator()

const BODY: Record<string, ComponentType> = {
  Donasi: BeriDonasiScreen, DataSaya: DataSayaScreen, RiwayatDonasi: RiwayatDonasiScreen, Privasi: PrivasiScreen, DaftarDonasi: DaftarDonasiScreen, Penyaluran: PenyaluranScreen,
  Laporan: LaporanAgregatScreen, LogAudit: LogAuditScreen, Pengguna: PenggunaScreen, Landasan: LandasanScreen,
}
/** Setiap layar dibungkus AppShell (sidebar + topbar). Dibuat sekali agar tidak remount. */
const SCREENS: Record<string, ComponentType> = {}
;(Object.keys(ROLE_NAV) as Role[]).forEach((r) => ROLE_NAV[r].forEach((d) => {
  if (SCREENS[d.name]) return
  const Body = BODY[d.name]
  SCREENS[d.name] = function Wrapped() { return <AppShell title={d.title} crumb={d.name === 'Landasan' ? 'Amanah' : undefined}><Body /></AppShell> }
}))

const paths: Record<string, string> = { Login: 'login', Daftar: 'daftar' }
Object.values(ROLE_NAV).flat().forEach((d) => { paths[d.name] = d.path })
const linking: LinkingOptions<ReactNavigation.RootParamList> = { prefixes: [], config: { screens: paths } }

export function RootNavigator() {
  const { user, ready } = useAuth()
  if (!ready) return <View style={{ flex: 1, justifyContent: 'center', backgroundColor: C.bg }}><ActivityIndicator color={C.navy} /></View>
  return (
    <NavigationContainer linking={linking}>
      {user ? (
        <MainStack.Navigator key={user.id} initialRouteName={ROLE_NAV[user.role][0].name} screenOptions={{ headerShown: false, animation: 'none' }}>
          {ROLE_NAV[user.role].map((d) => <MainStack.Screen key={d.name} name={d.name} component={SCREENS[d.name]} />)}
        </MainStack.Navigator>
      ) : (
        <AuthStack.Navigator screenOptions={{ headerShown: false, animation: 'none' }}>
          <AuthStack.Screen name="Login" component={LoginScreen} /><AuthStack.Screen name="Daftar" component={DaftarScreen} />
        </AuthStack.Navigator>
      )}
    </NavigationContainer>
  )
}
