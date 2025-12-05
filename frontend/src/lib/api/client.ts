import axios, { AxiosInstance, AxiosError, InternalAxiosRequestConfig } from 'axios'
import { authEndpoints } from './endpoints'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

let isRefreshing = false
let failedQueue: Array<{
  resolve: (value?: any) => void
  reject: (error?: any) => void
}> = []

const processQueue = (error: any, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error)
    } else {
      prom.resolve(token)
    }
  })
  failedQueue = []
}

// Request interceptor for adding auth token
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = sessionStorage.getItem('access_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor for handling errors and token refresh
apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean }

    // If error is 401 and we haven't tried to refresh yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        // If already refreshing, queue this request
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject })
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`
            }
            return apiClient(originalRequest)
          })
          .catch((err) => {
            return Promise.reject(err)
          })
      }

      originalRequest._retry = true
      isRefreshing = true

      const refreshToken = sessionStorage.getItem('refresh_token')
      const tokenExpiry = sessionStorage.getItem('token_expiry')

      // Check if token is still valid (not expired)
      if (refreshToken && tokenExpiry && parseInt(tokenExpiry, 10) > Date.now()) {
        try {
          // Try to refresh the token
          const response = await axios.post(
            `${API_URL}${authEndpoints.refresh}`,
            { refresh_token: refreshToken },
            {
              headers: {
                'Content-Type': 'application/json',
              },
            }
          )

          const { access_token, refresh_token } = response.data

          // Update sessionStorage
          sessionStorage.setItem('access_token', access_token)
          sessionStorage.setItem('refresh_token', refresh_token)
          sessionStorage.setItem('token_expiry', (Date.now() + 24 * 60 * 60 * 1000).toString())

          // Update auth store
          const { useAuthStore } = await import('@/store/auth-store')
          useAuthStore.getState().updateTokens(access_token, refresh_token)

          // Update the original request with new token
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${access_token}`
          }

          processQueue(null, access_token)
          isRefreshing = false

          return apiClient(originalRequest)
        } catch (refreshError) {
          processQueue(refreshError, null)
          isRefreshing = false

          // Refresh failed, clear session and redirect to login
          sessionStorage.removeItem('access_token')
          sessionStorage.removeItem('refresh_token')
          sessionStorage.removeItem('user')
          sessionStorage.removeItem('token_expiry')

          const { useAuthStore } = await import('@/store/auth-store')
          useAuthStore.getState().clearAuth()

          if (typeof window !== 'undefined') {
            window.location.href = '/login'
          }

          return Promise.reject(refreshError)
        }
      } else {
        // Token expired, clear session and redirect to login
        sessionStorage.removeItem('access_token')
        sessionStorage.removeItem('refresh_token')
        sessionStorage.removeItem('user')
        sessionStorage.removeItem('token_expiry')

        const { useAuthStore } = await import('@/store/auth-store')
        useAuthStore.getState().clearAuth()

        if (typeof window !== 'undefined') {
          window.location.href = '/login'
        }

        isRefreshing = false
        return Promise.reject(error)
      }
    }

    return Promise.reject(error)
  }
)

