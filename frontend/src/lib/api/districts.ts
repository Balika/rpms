import { apiClient } from './client'
import { districtEndpoints } from './endpoints'

export interface District {
  id: string
  name: string
  region_id: string
  code: string
  created_at: string
  updated_at: string
}

export interface DistrictCreate {
  name: string
  region_id: string
  code: string
}

export interface DistrictUpdate {
  name?: string
  region_id?: string
  code?: string
}

export interface GetDistrictsParams {
  skip?: number
  limit?: number
  region_id?: string
}

export async function getDistricts(params?: GetDistrictsParams) {
  const response = await apiClient.get<District[]>(districtEndpoints.list, { params })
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

export async function getDistrict(id: string) {
  const response = await apiClient.get<District>(districtEndpoints.detail(id))
  return response.data
}

export async function createDistrict(data: DistrictCreate) {
  const response = await apiClient.post<District>(districtEndpoints.create, data)
  return response.data
}

export async function updateDistrict(id: string, data: DistrictUpdate) {
  const response = await apiClient.put<District>(districtEndpoints.update(id), data)
  return response.data
}

export async function deleteDistrict(id: string) {
  await apiClient.delete(districtEndpoints.delete(id))
}

