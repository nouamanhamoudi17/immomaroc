import { createContext, useContext, useState, useCallback } from 'react'
import { authApi } from '../services/api'
import toast from 'react-hot-toast'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('immo_user')
      return stored ? JSON.parse(stored) : null
    } catch { return null }
  })
  const [loading, setLoading] = useState(false)

  const login = useCallback(async (credentials) => {
    setLoading(true)
    try {
      const { data } = await authApi.login(credentials)
      localStorage.setItem('immo_token', data.token)
      localStorage.setItem('immo_user', JSON.stringify(data.user))
      setUser(data.user)
      toast.success('Connexion réussie !')
      return { success: true, user: data.user }
    } catch (err) {
      const msg = err.response?.data?.message || 'Erreur de connexion'
      toast.error(msg)
      return { success: false, error: msg }
    } finally {
      setLoading(false)
    }
  }, [])

  const register = useCallback(async (formData) => {
    setLoading(true)
    try {
      const { data } = await authApi.register(formData)
      localStorage.setItem('immo_token', data.token)
      localStorage.setItem('immo_user', JSON.stringify(data.user))
      setUser(data.user)
      toast.success('Inscription réussie !')
      return { success: true, user: data.user }
    } catch (err) {
      const errors = err.response?.data?.errors
      const msg = errors
        ? Object.values(errors).flat().join(' ')
        : err.response?.data?.message || 'Erreur d\'inscription'
      toast.error(msg)
      return { success: false, error: msg }
    } finally {
      setLoading(false)
    }
  }, [])

  const logout = useCallback(async () => {
    try { await authApi.logout() } catch {}
    localStorage.removeItem('immo_token')
    localStorage.removeItem('immo_user')
    setUser(null)
    toast.success('Déconnexion réussie')
  }, [])

  const refreshUser = useCallback(async () => {
    try {
      const { data } = await authApi.me()
      localStorage.setItem('immo_user', JSON.stringify(data))
      setUser(data)
    } catch {}
  }, [])

  const isAdmin  = user?.role === 'admin'
  const isAgent  = user?.role === 'agent'
  const isOwner  = user?.role === 'owner'
  const isClient = user?.role === 'client'
  const canPublish = isAdmin || isAgent || isOwner

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser, isAdmin, isAgent, isOwner, isClient, canPublish }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
