import { apiClient } from './client'
import { z } from 'zod'
import { projectEndpoints } from './endpoints'

// Project schemas
export const ProjectSchema = z.object({
  id: z.string().uuid(),
  name: z.string(),
  description: z.string().nullable(),
  project_code: z.string(),
  agency_id: z.string().uuid(),
  region_id: z.string().uuid(),
  district_id: z.string().uuid().nullable(),
  project_type: z.string(),
  road_classification: z.string(),
  priority: z.string(),
  status: z.string(),
  start_date: z.string().nullable(),
  end_date: z.string().nullable(),
  estimated_duration_days: z.number().nullable(),
  estimated_budget: z.number().nullable(),
  actual_budget: z.number().nullable(),
  location: z.record(z.string(), z.unknown()),
  contractor_info: z.record(z.string(), z.unknown()).nullable(),
  specifications: z.record(z.string(), z.unknown()).nullable(),
  created_by: z.string().uuid(),
  created_at: z.string(),
  updated_at: z.string(),
})

export type Project = z.infer<typeof ProjectSchema>

export const CreateProjectSchema = ProjectSchema.omit({
  id: true,
  created_by: true,
  created_at: true,
  updated_at: true,
})

export type CreateProject = z.infer<typeof CreateProjectSchema>

// Project API functions
export async function getProjects(params?: {
  skip?: number
  limit?: number
  agency_id?: string
  region_id?: string
  status?: string
}): Promise<Project[]> {
  const response = await apiClient.get(projectEndpoints.list, { params })
  return z.array(ProjectSchema).parse(response.data)
}

export async function getProject(id: string): Promise<Project> {
  const response = await apiClient.get(projectEndpoints.detail(id))
  return ProjectSchema.parse(response.data)
}

export async function createProject(data: CreateProject): Promise<Project> {
  const response = await apiClient.post(projectEndpoints.create, data)
  return ProjectSchema.parse(response.data)
}

export async function updateProject(
  id: string,
  data: Partial<CreateProject>
): Promise<Project> {
  const response = await apiClient.put(projectEndpoints.update(id), data)
  return ProjectSchema.parse(response.data)
}

export async function deleteProject(id: string): Promise<void> {
  await apiClient.delete(projectEndpoints.delete(id))
}

