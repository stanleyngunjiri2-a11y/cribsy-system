import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react'
import { authAPI, clearToken, getToken, setToken } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(getToken()))

  const refreshUser = useCallback(async () => {
    if (!getToken()) return null

    try {
      const response = await authAPI.me()
      const authenticatedUser = response.user || response
      setUser(authenticatedUser)
      return authenticatedUser
    } catch (error) {
      // Preserve the session during temporary network/server failures.
      if (error.status === 401 || error.status === 422) {
        clearToken()
        setUser(null)
      }
      throw error
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!getToken()) return
    let active = true

    authAPI.me()
      .then(response => {
        if (active) setUser(response.user || response)
      })
      .catch(error => {
        // Only invalid/expired credentials should end the saved session.
        if (error.status === 401 || error.status === 422) {
          clearToken()
          if (active) setUser(null)
        }
        console.error('Unable to restore the saved session.', error)
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  const register = async payload => authAPI.register(payload)

  const login = async (email, password) =>
    authAPI.login({ email, password })

  const googleLogin = async payload =>
    authAPI.googleLogin(payload)

  const verifyLogin = async (email, code) => {
    const response = await authAPI.verify({ email, code })

    if (!response.access_token) {
      throw new Error('The server did not return an authentication token.')
    }

    setToken(response.access_token)

    const authenticatedUser = response.user || await refreshUser()

    if (response.user) setUser(response.user)

    if (!authenticatedUser?.role) {
      clearToken()
      setUser(null)
      throw new Error('Unable to determine your account role. Please sign in again.')
    }

    return { ...response, user: authenticatedUser }
  }

  const logout = () => {
    clearToken()
    setUser(null)
  }

  const updateProfile = async payload => {
    const response = await authAPI.updateMe(payload)
    const updatedUser = response.user || response
    setUser(updatedUser)
    return updatedUser
  }

  const value = {
    user,
    loading,
    isAuthenticated: Boolean(user && getToken()),
    register,
    login,
    googleLogin,
    verifyLogin,
    logout,
    refreshUser,
    updateProfile,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.')
  }

  return context
}
