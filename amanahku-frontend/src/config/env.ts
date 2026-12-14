import Constants from 'expo-constants'
import { Platform } from 'react-native'

/** Alamat API backend. Bisa dipaksa lewat EXPO_PUBLIC_API_URL, jika tidak: terdeteksi otomatis. */
export function apiUrl(): string {
  const fixed = process.env.EXPO_PUBLIC_API_URL
  if (fixed) return fixed.replace(/\/$/, '')
  if (Platform.OS === 'web') return `http://${typeof window !== 'undefined' ? window.location.hostname : 'localhost'}:4000/api`
  const host = Constants.expoConfig?.hostUri?.split(':')[0]
  return `http://${host ?? 'localhost'}:4000/api`
}
