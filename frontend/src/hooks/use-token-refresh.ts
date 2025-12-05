'use client'

import { useEffect, useRef } from 'react'
import { useAuthStore } from '@/store/auth-store'
import { refreshToken } from '@/lib/api/auth'

const REFRESH_INTERVAL = 23 * 60 * 60 * 1000 // Refresh 23 hours after login (1 hour before 24h expiry)
const CHECK_INTERVAL = 5 * 60 * 1000 // Check every 5 minutes

export function useTokenRefresh() {
  const { refreshToken: storedRefreshToken, updateTokens, isAuthenticated } = useAuthStore()
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const checkIntervalRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (!isAuthenticated || !storedRefreshToken) {
      return
    }

    // Function to refresh the token
    const performRefresh = async () => {
      try {
        const response = await refreshToken(storedRefreshToken)
        updateTokens(response.access_token, response.refresh_token)
      } catch (error) {
        console.error('Token refresh failed:', error)
        // If refresh fails, clear auth (will trigger redirect to login via AuthGuard)
        useAuthStore.getState().clearAuth()
      }
    }

    // Check token expiry periodically
    const checkTokenExpiry = () => {
      const tokenExpiry = sessionStorage.getItem('token_expiry')
      if (tokenExpiry) {
        const expiryTime = parseInt(tokenExpiry, 10)
        const now = Date.now()
        const timeUntilExpiry = expiryTime - now

        // If less than 1 hour remaining, refresh the token
        if (timeUntilExpiry < 60 * 60 * 1000 && timeUntilExpiry > 0) {
          performRefresh()
        } else if (timeUntilExpiry <= 0) {
          // Token expired, clear auth
          useAuthStore.getState().clearAuth()
        }
      }
    }

    // Initial check
    checkTokenExpiry()

    // Set up periodic check
    checkIntervalRef.current = setInterval(checkTokenExpiry, CHECK_INTERVAL)

    // Set up refresh interval (refresh 23 hours after login)
    intervalRef.current = setTimeout(() => {
      performRefresh()
      // After first refresh, set up recurring refresh every 23 hours
      intervalRef.current = setInterval(performRefresh, REFRESH_INTERVAL)
    }, REFRESH_INTERVAL)

    return () => {
      if (intervalRef.current) {
        clearTimeout(intervalRef.current)
        clearInterval(intervalRef.current)
      }
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current)
      }
    }
  }, [isAuthenticated, storedRefreshToken, updateTokens])
}

