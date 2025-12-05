import { apiClient } from './client'
import type { User } from '@/types'
import { userEndpoints } from './endpoints'

export interface UserCreate {
  email: string
  first_name: string
  last_name: string
  phone?: string
  agency_id: string
  region_id?: string
  district_id?: string
  role: string
  employee_id?: string
  password: string
}

export interface UserUpdate {
  first_name?: string
  last_name?: string
  phone?: string
  is_active?: boolean
  region_id?: string
  district_id?: string
  employee_id?: string
}

export interface PasswordResetRequest {
  new_password: string
}

export interface UserRoleUpdate {
  role: string
}

export interface UserSuspendRequest {
  is_active: boolean
}

export interface GetUsersParams {
  skip?: number
  limit?: number
  agency_id?: string
  role?: string
  is_active?: boolean
  region_id?: string
}

export async function getUsers(params?: GetUsersParams) {
  const response = await apiClient.get<User[]>(userEndpoints.list, { params })
  return response.data
}

export async function getUser(id: string) {
  const response = await apiClient.get<User>(userEndpoints.detail(id))
  return response.data
}

export async function createUser(data: UserCreate) {
  const response = await apiClient.post<User>(userEndpoints.create, data)
  return response.data
}

export async function updateUser(id: string, data: UserUpdate) {
  const response = await apiClient.put<User>(userEndpoints.update(id), data)
  return response.data
}

export async function resetUserPassword(id: string, data: PasswordResetRequest) {
  const response = await apiClient.post<User>(userEndpoints.resetPassword(id), data)
  return response.data
}

export async function suspendUser(id: string, data: UserSuspendRequest) {
  const response = await apiClient.post<User>(userEndpoints.suspend(id), data)
  return response.data
}

export async function updateUserRole(id: string, data: UserRoleUpdate) {
  const response = await apiClient.put<User>(userEndpoints.updateRole(id), data)
  return response.data
}

export async function deleteUser(id: string) {
  await apiClient.delete(userEndpoints.delete(id))
}

