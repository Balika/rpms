import { apiClient } from './client'
import { z } from 'zod'
import { authEndpoints } from './endpoints'

// Auth schemas
export const LoginRequestSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
})

export type LoginRequest = z.infer<typeof LoginRequestSchema>

export const LoginResponseSchema = z.object({
  access_token: z.string(),
  refresh_token: z.string(),
  token_type: z.string(),
  user: z.object({
    id: z.string().uuid(),
    email: z.string().email(),
    first_name: z.string(),
    last_name: z.string(),
    role: z.string(),
    agency_id: z.string().uuid(),
  }),
})

export type LoginResponse = z.infer<typeof LoginResponseSchema>

// Auth API functions
export async function login(data: LoginRequest): Promise<LoginResponse> {
  const response = await apiClient.post(authEndpoints.login, data)
  return LoginResponseSchema.parse(response.data)
}

export async function register(data: {
  email: string
  password: string
  first_name: string
  last_name: string
  agency_id: string
  role: string
}): Promise<LoginResponse> {
  const response = await apiClient.post(authEndpoints.register, data)
  return LoginResponseSchema.parse(response.data)
}

export async function refreshToken(refreshToken: string): Promise<LoginResponse> {
  const response = await apiClient.post(authEndpoints.refresh, { refresh_token: refreshToken })
  return LoginResponseSchema.parse(response.data)
}

export async function logout(): Promise<void> {
  const refreshToken = sessionStorage.getItem('refresh_token')
  if (refreshToken) {
    try {
      await apiClient.post(authEndpoints.logout, { refresh_token: refreshToken })
    } catch (error) {
      // Continue with logout even if API call fails
      console.error('Logout API call failed:', error)
    }
  }
  sessionStorage.removeItem('access_token')
  sessionStorage.removeItem('refresh_token')
  sessionStorage.removeItem('user')
  sessionStorage.removeItem('token_expiry')
}

