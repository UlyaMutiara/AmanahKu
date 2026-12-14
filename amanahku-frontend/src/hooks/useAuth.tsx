import React, { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState } from 'react'
import { setToken, setUnauthorizedHandler } from '../api/client'
import { authService } from '../services'
import { SessionUser } from '../types'
import { lockVault } from '../utils/e2ee'
import { sessionStore } from '../utils/sessionStore'

interface AuthCtx {
  user: SessionUser | null
  ready: boolean
  login: (email: string, password: string, remember?: boolean) => Promise<void>
  register: (name: string, email: string, password: string, consent: boolean) => Promise<void>
  updateUser: (patch: Partial<SessionUser>) => void
  logout: () => void
}
const Ctx = createContext<AuthCtx | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null)
  const [ready, setReady] = useState(false)
  const [tok, setTok] = useState<string | null>(null)

  const remember = useRef(false)

  const apply = useCallback((u: SessionUser | null, t: string | null, rem: boolean) => {
    setToken(t); setUser(u); setTok(t); remember.current = rem
    if (u && t) sessionStore.save({ user: u, token: t, remember: rem }); else { sessionStore.clear(); lockVault() }
  }, [])
  const logout = useCallback(() => apply(null, null, false), [apply])

  useEffect(() => {
    setUnauthorizedHandler(logout)
    sessionStore.load().then((s) => { if (s) apply(s.user, s.token, s.remember) }).finally(() => setReady(true))
  }, [apply, logout])

  const value: AuthCtx = {
    user, ready, logout,
    login: async (e, p, rem = false) => { const r = await authService.login(e, p); apply(r.user, r.token, rem) },
    register: async (n, e, p, c) => { const r = await authService.register(n, e, p, c); apply(r.user, r.token, false) },
    updateUser: (patch) => { if (user) apply({ ...user, ...patch }, tok, remember.current) },
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}
export function useAuth(): AuthCtx {
  const c = useContext(Ctx)
  if (!c) throw new Error('useAuth harus dipakai di dalam AuthProvider')
  return c
}
