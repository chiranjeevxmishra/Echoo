import { createContext, useContext, useEffect, useState } from 'react'
import { authApi } from '../api/auth'
const AuthContext = createContext(null)
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null), [checking, setChecking] = useState(true)
  useEffect(() => { authApi.me().then(setUser).catch(() => setUser(null)).finally(() => setChecking(false)) }, [])
  const signIn = async (username, password) => { await authApi.login(username, password); setUser(await authApi.me()) }
  const signOut = async () => { await authApi.logout().catch(() => {}); setUser(null) }
  return <AuthContext.Provider value={{ user, checking, signIn, signOut }}>{children}</AuthContext.Provider>
}
export const useAuth = () => useContext(AuthContext)
