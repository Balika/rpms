import { apiClient } from './client'
import { agencyEndpoints } from './endpoints'

export interface Agency {
  id: string
  name: string
  code: string
  type: string
  description?: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface AgencyCreate {
  name: string
  code: string
  type: string
  description?: string
  is_active?: boolean
}

export interface AgencyUpdate {
  name?: string
  code?: string
  type?: string
  description?: string
  is_active?: boolean
}

export interface GetAgenciesParams {
  skip?: number
  limit?: number
  is_active?: boolean
}

export async function getAgencies(params?: GetAgenciesParams) {
  const response = await apiClient.get<Agency[]>(agencyEndpoints.list, { params })
  // Handle both direct array response and wrapped response
  const data = response.data
  if (Array.isArray(data)) {
    return data
  }
  // If wrapped, try to extract
  if (data && typeof data === 'object' && 'data' in data && Array.isArray(data.data)) {
    return data.data
  }
  // If it's an object but not an array, return empty array
  return []
}

export async function getAgency(id: string) {
  const response = await apiClient.get<Agency>(agencyEndpoints.detail(id))
  return response.data
}

export async function createAgency(data: AgencyCreate) {
  const response = await apiClient.post<Agency>(agencyEndpoints.create, data)
  return response.data
}

export async function updateAgency(id: string, data: AgencyUpdate) {
  const response = await apiClient.put<Agency>(agencyEndpoints.update(id), data)
  return response.data
}

export async function deleteAgency(id: string) {
  await apiClient.delete(agencyEndpoints.delete(id))
}

