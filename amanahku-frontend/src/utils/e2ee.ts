/**
 * Enkripsi end-to-end (E2EE) untuk Brankas Pribadi.
 * - Kunci = PBKDF2-HMAC-SHA256(frasa sandi, salt acak, 100.000 iterasi) -> 256 bit, dihitung DI PERANGKAT.
 * - Data dienkripsi dengan AES-256-GCM (nonce acak 12 byte per pesan, ada tag autentikasi).
 * - Frasa sandi dan kunci TIDAK PERNAH dikirim ke server; server hanya menyimpan salt, iv, dan ciphertext.
 * Pustaka: @noble/ciphers + @noble/hashes (JavaScript murni, jalan di web, Android, dan iOS).
 */
import { gcm } from '@noble/ciphers/aes'
import { pbkdf2 } from '@noble/hashes/pbkdf2'
import { sha256 } from '@noble/hashes/sha256'
import * as ExpoCrypto from 'expo-crypto'

export const KDF_ITER = 100_000
export const VAULT_CHECK = 'AMANAHKU-VAULT-OK'
const te = new TextEncoder(), td = new TextDecoder()

export function toB64(u: Uint8Array): string {
  let s = ''
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000))
  return btoa(s)
}
export function fromB64(s: string): Uint8Array {
  const bin = atob(s), u = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i)
  return u
}
export const randomBytes = (n: number): Uint8Array => ExpoCrypto.getRandomBytes(n)
export const deriveKey = (pass: string, saltB64: string, iter: number): Uint8Array =>
  pbkdf2(sha256, te.encode(pass.normalize('NFKC')), fromB64(saltB64), { c: iter, dkLen: 32 })
export function encryptText(key: Uint8Array, text: string): { iv: string; ct: string } {
  const iv = randomBytes(12)
  return { iv: toB64(iv), ct: toB64(gcm(key, iv).encrypt(te.encode(text))) }
}
/** Melempar error bila kunci salah atau data diubah (autentikasi GCM gagal). */
export function decryptText(key: Uint8Array, p: { iv: string; ct: string }): string {
  return td.decode(gcm(key, fromB64(p.iv)).decrypt(fromB64(p.ct)))
}

// Kunci hanya disimpan di memori (hilang saat refresh/keluar) dan terikat pada id pengguna.
let holder: { uid: string; key: Uint8Array } | null = null
export const setVaultKey = (uid: string, key: Uint8Array) => { holder = { uid, key } }
export const getVaultKey = (uid: string): Uint8Array | null => (holder && holder.uid === uid ? holder.key : null)
export const lockVault = () => { holder = null }
