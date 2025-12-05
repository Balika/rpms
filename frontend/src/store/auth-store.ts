import { create } from 'zustand'

interface User {
  id: string
  email: string
  first_name: string
  last_name: string
  role: string
  agency_id: string
}

interface AuthState {
  user: User | null
  accessToken: string | null
  refreshToken: string | null
  isAuthenticated: boolean
  tokenExpiry: number | null
  setAuth: (user: User, accessToken: string, refreshToken: string) => void
  updateTokens: (accessToken: string, refreshToken: string) => void
  clearAuth: () => void
}

// Helper functions for sessionStorage
const getSessionItem = (key: string): string | null => {
  if (typeof window === 'undefined') return null
  return sessionStorage.getItem(key)
}

const setSessionItem = (key: string, value: string): void => {
  if (typeof window === 'undefined') return
  sessionStorage.setItem(key, value)
}

const removeSessionItem = (key: string): void => {
  if (typeof window === 'undefined') return
  sessionStorage.removeItem(key)
}

// Load initial state from sessionStorage
const loadInitialState = (): Partial<AuthState> => {
  const accessToken = getSessionItem('access_token')
  const refreshToken = getSessionItem('refresh_token')
  const userStr = getSessionItem('user')
  const tokenExpiryStr = getSessionItem('token_expiry')

  let user: User | null = null
  if (userStr) {
    try {
      user = JSON.parse(userStr)
    } catch {
      user = null
    }
  }

  const tokenExpiry = tokenExpiryStr ? parseInt(tokenExpiryStr, 10) : null

  return {
    user,
    accessToken,
    refreshToken,
    isAuthenticated: !!(accessToken && user),
    tokenExpiry,
  }
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  ...loadInitialState(),
  setAuth: (user, accessToken, refreshToken) => {
    // Calculate token expiry (24 hours from now)
    const tokenExpiry = Date.now() + 24 * 60 * 60 * 1000

    // Store in sessionStorage
    setSessionItem('access_token', accessToken)
    setSessionItem('refresh_token', refreshToken)
    setSessionItem('user', JSON.stringify(user))
    setSessionItem('token_expiry', tokenExpiry.toString())

    set({
      user,
      accessToken,
      refreshToken,
      isAuthenticated: true,
      tokenExpiry,
    })
  },
  updateTokens: (accessToken, refreshToken) => {
    // Update token expiry (24 hours from now)
    const tokenExpiry = Date.now() + 24 * 60 * 60 * 1000

    // Update sessionStorage
    setSessionItem('access_token', accessToken)
    setSessionItem('refresh_token', refreshToken)
    setSessionItem('token_expiry', tokenExpiry.toString())

    set({
      accessToken,
      refreshToken,
      tokenExpiry,
    })
  },
  clearAuth: () => {
    // Clear sessionStorage
    removeSessionItem('access_token')
    removeSessionItem('refresh_token')
    removeSessionItem('user')
    removeSessionItem('token_expiry')

    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      tokenExpiry: null,
    })
  },
}))

