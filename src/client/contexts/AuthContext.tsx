import React, { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { api, ApiError } from '../lib/api'

export interface CurrentUser {
  id: string
  name: string
  email: string
  avatarUrl?: string | null
  plan: 'free' | 'pro' | 'business'
  onboardingCompleted: boolean
}

interface AuthContextValue {
  user: CurrentUser | null
  loading: boolean
  login: (email: string, password: string) => Promise<void>
  signup: (name: string, email: string, password: string) => Promise<void>
  logout: () => Promise<void>
  refreshUser: () => Promise<void>
  setUser: React.Dispatch<React.SetStateAction<CurrentUser | null>>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<CurrentUser | null>(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = useCallback(async () => {
    try {
      const data = await api.get<CurrentUser>('/auth/me')
      setUser(data)
    } catch {
      setUser(null)
    }
  }, [])

  useEffect(() => {
    refreshUser().finally(() => setLoading(false))
  }, [refreshUser])

  const login = useCallback(async (email: string, password: string) => {
    const data = await api.post<CurrentUser>('/auth/login', { email, password })
    setUser(data)
  }, [])

  const signup = useCallback(async (name: string, email: string, password: string) => {
    const data = await api.post<CurrentUser>('/auth/signup', { name, email, password })
    setUser(data)
  }, [])

  const logout = useCallback(async () => {
    await api.post('/auth/logout')
    setUser(null)
  }, [])

  return (
    <AuthContext.Provider value={{ user, loading, login, signup, logout, refreshUser, setUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return ctx
}

export { ApiError }
