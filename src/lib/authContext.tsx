/* eslint-disable react-refresh/only-export-components -- context files conventionally export both the provider and its hook */
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { getMe } from '@/lib/api'
import { clearToken, getToken, setToken as saveToken } from '@/lib/auth'
import type { ClientMe } from '@/types/client'

type AuthStatus = 'checking' | 'authenticated' | 'unauthenticated'

interface AuthContextValue {
  status: AuthStatus
  client: ClientMe | null
  login: (apiKey: string, client: ClientMe) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  // Lazy initial state so the "no token" case resolves synchronously on
  // first render, rather than starting at 'checking' and flipping it from
  // inside the effect -- avoids a setState-in-effect for a case that isn't
  // actually waiting on anything external.
  const [status, setStatus] = useState<AuthStatus>(() => (getToken() ? 'checking' : 'unauthenticated'))
  const [client, setClient] = useState<ClientMe | null>(null)

  useEffect(() => {
    const token = getToken()
    if (!token) return
    getMe(token)
      .then((me) => {
        setClient(me)
        setStatus('authenticated')
      })
      .catch(() => {
        clearToken()
        setStatus('unauthenticated')
      })
  }, [])

  function login(apiKey: string, me: ClientMe) {
    saveToken(apiKey)
    setClient(me)
    setStatus('authenticated')
  }

  function logout() {
    clearToken()
    setClient(null)
    setStatus('unauthenticated')
  }

  return <AuthContext.Provider value={{ status, client, login, logout }}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
