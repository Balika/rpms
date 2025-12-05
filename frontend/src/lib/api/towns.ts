import { apiClient } from './client'
import { townEndpoints } from './endpoints'

export interface Town {
  id: string
  name: string
  region_id: string
  code: string
  created_at: string
  updated_at: string
}

export interface TownCreate {
  name: string
  region_id: string
  code: string
}

export interface TownUpdate {
  name?: string
  region_id?: string
  code?: string
}

export interface GetTownsParams {
  skip?: number
  limit?: number
  region_id?: string
}

export async function getTowns(params?: GetTownsParams) {
  const response = await apiClient.get<Town[]>(townEndpoints.list, { params })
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

export async function getTown(id: string) {
  const response = await apiClient.get<Town>(townEndpoints.detail(id))
  return response.data
}

export async function createTown(data: TownCreate) {
  const response = await apiClient.post<Town>(townEndpoints.create, data)
  return response.data
}

export async function updateTown(id: string, data: TownUpdate) {
  const response = await apiClient.put<Town>(townEndpoints.update(id), data)
  return response.data
}

export async function deleteTown(id: string) {
  await apiClient.delete(townEndpoints.delete(id))
}

