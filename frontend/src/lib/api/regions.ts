import { apiClient } from './client'
import { regionEndpoints } from './endpoints'

export interface Region {
  id: string
  name: string
  code: string
  created_at: string
  updated_at: string
}

export interface RegionCreate {
  name: string
  code: string
}

export interface RegionUpdate {
  name?: string
  code?: string
}

export interface GetRegionsParams {
  skip?: number
  limit?: number
}

export async function getRegions(params?: GetRegionsParams) {
  const response = await apiClient.get<Region[]>(regionEndpoints.list, { params })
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

export async function getRegion(id: string) {
  const response = await apiClient.get<Region>(regionEndpoints.detail(id))
  return response.data
}

export async function createRegion(data: RegionCreate) {
  const response = await apiClient.post<Region>(regionEndpoints.create, data)
  return response.data
}

export async function updateRegion(id: string, data: RegionUpdate) {
  const response = await apiClient.put<Region>(regionEndpoints.update(id), data)
  return response.data
}

export async function deleteRegion(id: string) {
  await apiClient.delete(regionEndpoints.delete(id))
}

