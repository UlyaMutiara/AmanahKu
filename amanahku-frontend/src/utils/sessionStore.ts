import { Platform } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { SessionUser } from '../types'

export interface StoredSession { user: SessionUser; token: string; remember: boolean }

/**
 * Penyimpanan sesi login.
 * - WEB: sesi disimpan per-TAB (sessionStorage), jadi tiap tab bisa login sebagai peran yang berbeda
 *   dan tab baru selalu mulai dari halaman login. Hanya bila "Ingat saya" dicentang, sesi juga disalin
 *   ke localStorage (dipakai bersama semua tab) supaya tetap login setelah browser ditutup.
 * - HP (Android/iOS): sesi hanya disimpan permanen bila "Ingat saya" dicentang.
 * Nama kunci diberi versi (-v2) agar sesi lama dari versi sebelumnya otomatis diabaikan.
 */
const KEY = 'amanahku-session-v2'
const web = Platform.OS === 'web' && typeof window !== 'undefined'

export const sessionStore = {
  async load(): Promise<StoredSession | null> {
    try {
      const raw = web ? window.sessionStorage.getItem(KEY) ?? window.localStorage.getItem(KEY) : await AsyncStorage.getItem(KEY)
      return raw ? (JSON.parse(raw) as StoredSession) : null
    } catch { return null }
  },
  async save(s: StoredSession): Promise<void> {
    const raw = JSON.stringify(s)
    try {
      if (web) { window.sessionStorage.setItem(KEY, raw); if (s.remember) window.localStorage.setItem(KEY, raw) }
      else if (s.remember) await AsyncStorage.setItem(KEY, raw)
      else await AsyncStorage.removeItem(KEY)
    } catch { /* penyimpanan penuh / diblokir: abaikan */ }
  },
  async clear(): Promise<void> {
    try {
      if (web) { window.sessionStorage.removeItem(KEY); window.localStorage.removeItem(KEY) }
      else await AsyncStorage.removeItem(KEY)
    } catch { /* abaikan */ }
  },
}
