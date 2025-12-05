import { apiClient } from './client'
import { progressEndpoints } from './endpoints'

export interface ProgressUpdate {
  id: string
  project_id: string
  physical_progress: number | null
  financial_progress: number | null
  description: string
  work_completed?: string | null
  challenges?: string | null
  next_phase?: string | null
  weather_conditions?: string | null
  updated_by: string
  created_at: string
}

export interface GetProgressParams {
  project_id?: string
  skip?: number
  limit?: number
}

export async function getProgressUpdates(params?: GetProgressParams): Promise<ProgressUpdate[]> {
  const response = await apiClient.get(progressEndpoints.list, { params })
  // Handle both direct array response and wrapped response
  const data = response.data
  if (Array.isArray(data)) {
    return data
  }
  if (data?.data && Array.isArray(data.data)) {
    return data.data
  }
  return []
}

export async function getProjectProgress(projectId: string): Promise<ProgressUpdate[]> {
  return getProgressUpdates({ project_id: projectId, limit: 1 })
}

