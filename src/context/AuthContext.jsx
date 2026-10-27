import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { authService } from '../services/authService.js'
const AuthContext = createContext(null)
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const refreshUser = async () => {
    try {
      const { data } = await authService.me()
      setUser(data.user)
      return data.user
    } catch {
      setUser(null)
      return null
    }
  }

  useEffect(() => {
    refreshUser().finally(() => setLoading(false))
  }, [])

  const updateUser = (updatedData) => {
    setUser((prev) => (prev ? { ...prev, ...updatedData } : updatedData))
  }

  const value = useMemo(
    () => ({
      user,
      setUser,
      loading,
      updateUser,
      refreshUser,
      async login(payload) {
        const { data } = await authService.login(payload)
        setUser(data.user)
        return data.user
      },
      async logout() {
        await authService.logout()
        setUser(null)
      },
    }),
    [user, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within AuthProvider')
  return context
}

