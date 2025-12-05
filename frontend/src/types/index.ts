export interface User {
  id: string
  email: string
  first_name: string
  last_name: string
  phone?: string
  agency_id: string
  region_id?: string
  district_id?: string
  role: string
  employee_id?: string
  is_active: boolean
  last_login?: string
  created_at: string
  updated_at: string
}

export interface Project {
  id: string
  name: string
  description?: string
  project_code: string
  agency_id: string
  region_id: string
  district_id?: string
  project_type: string
  road_classification: string
  priority: string
  status: string
  start_date?: string
  end_date?: string
  estimated_duration_days?: number
  estimated_budget?: number
  actual_budget?: number
  location: Record<string, unknown>
  contractor_info?: Record<string, unknown>
  specifications?: Record<string, unknown>
  created_by: string
  created_at: string
  updated_at: string
}

