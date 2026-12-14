import { useCallback, useEffect, useRef, useState } from 'react'

/** Memuat data; `loading` hanya true saat pemuatan pertama, jadi tabel tidak berkedip saat filter berubah. */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = []) {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const seq = useRef(0)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const reload = useCallback(async () => {
    const n = ++seq.current
    try { const d = await fn(); if (n === seq.current) { setData(d); setError(null) } }
    catch (e) { if (n === seq.current) setError(e instanceof Error ? e.message : 'Gagal memuat data.') }
    finally { if (n === seq.current) setLoading(false) }
  }, deps)
  useEffect(() => { reload() }, [reload])
  return { data, loading, error, reload }
}
export function useDebounce<T>(value: T, ms = 350): T {
  const [v, setV] = useState(value)
  useEffect(() => { const t = setTimeout(() => setV(value), ms); return () => clearTimeout(t) }, [value, ms])
  return v
}
