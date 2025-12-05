'use client'

import { useState, useEffect, useMemo } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { PageLayout } from '@/components/layout/page-layout'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Pagination } from '@/components/ui/pagination'
import { ProjectCard } from '@/components/projects/project-card'
import { Plus, Filter, Download, Search } from 'lucide-react'
import {
  getProjects,
  createProject,
  updateProject,
  deleteProject,
  type Project,
  type CreateProject,
} from '@/lib/api/projects'
import { getAgencies } from '@/lib/api/agencies'
import { getRegions } from '@/lib/api/regions'
import { getProgressUpdates } from '@/lib/api/progress'
import toast from 'react-hot-toast'

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/projects', label: 'Projects' },
  { href: '/progress', label: 'Progress' },
  { href: '/financial', label: 'Financial' },
  { href: '/reports', label: 'Reports' },
  { href: '/users', label: 'Users' },
]

function CreateProjectModal({
  isOpen,
  onClose,
  onSuccess,
}: {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}) {
  const [formData, setFormData] = useState<Partial<CreateProject>>({
    name: '',
    project_code: '',
    description: '',
    agency_id: '',
    region_id: '',
    district_id: '',
    project_type: '',
    road_classification: '',
    priority: '',
    status: 'planning',
    start_date: '',
    end_date: '',
    estimated_duration_days: null,
    estimated_budget: null,
    location: { coordinates: [] },
    contractor_info: null,
    specifications: null,
  })

  const { data: agencies = [] } = useQuery({
    queryKey: ['agencies'],
    queryFn: () => getAgencies(),
  })

  const { data: regions = [] } = useQuery({
    queryKey: ['regions'],
    queryFn: () => getRegions(),
  })

  const createMutation = useMutation({
    mutationFn: createProject,
    onSuccess: () => {
      toast.success('Project created successfully')
      onSuccess()
      onClose()
      setFormData({
        name: '',
        project_code: '',
        description: '',
        agency_id: '',
        region_id: '',
        district_id: '',
        project_type: '',
        road_classification: '',
        priority: '',
        status: 'planning',
        start_date: '',
        end_date: '',
        estimated_duration_days: null,
        estimated_budget: null,
        location: {},
        contractor_info: null,
        specifications: null,
      })
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to create project')
    },
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (
      !formData.name ||
      !formData.project_code ||
      !formData.agency_id ||
      !formData.region_id ||
      !formData.project_type ||
      !formData.road_classification ||
      !formData.priority
    ) {
      toast.error('Please fill in all required fields')
      return
    }
    createMutation.mutate(formData as CreateProject)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create New Project" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Project Name *
            </label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter project name"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Project Code *
            </label>
            <Input
              type="text"
              value={formData.project_code}
              onChange={(e) => setFormData({ ...formData, project_code: e.target.value.toUpperCase() })}
              placeholder="e.g., GHA-2024-001"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
          <textarea
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary resize-vertical min-h-[100px]"
            value={formData.description || ''}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Enter project description"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Agency *</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={formData.agency_id}
              onChange={(e) => setFormData({ ...formData, agency_id: e.target.value })}
              required
            >
              <option value="">Select Agency</option>
              {agencies.map((agency: { id: string; name: string; code: string }) => (
                <option key={agency.id} value={agency.id}>
                  {agency.name} ({agency.code})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Region *</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={formData.region_id}
              onChange={(e) => setFormData({ ...formData, region_id: e.target.value })}
              required
            >
              <option value="">Select Region</option>
              {regions.map((region: { id: string; name: string; code: string }) => (
                <option key={region.id} value={region.id}>
                  {region.name} ({region.code})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Project Type *</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={formData.project_type}
              onChange={(e) => setFormData({ ...formData, project_type: e.target.value })}
              required
            >
              <option value="">Select Type</option>
              <option value="new_construction">New Construction</option>
              <option value="rehabilitation">Rehabilitation</option>
              <option value="maintenance">Maintenance</option>
              <option value="upgrade">Upgrade</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Priority *</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              required
            >
              <option value="">Select Priority</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Road Classification *</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={formData.road_classification}
              onChange={(e) => setFormData({ ...formData, road_classification: e.target.value })}
              required
            >
              <option value="">Select Classification</option>
              <option value="trunk">Trunk</option>
              <option value="urban">Urban</option>
              <option value="feeder">Feeder</option>
              <option value="highway">Highway</option>
              <option value="inter_regional">Inter Regional</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Status</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="planning">Planning</option>
              <option value="tender">Tender</option>
              <option value="construction">Construction</option>
              <option value="suspended">Suspended</option>
              <option value="completed">Completed</option>
              <option value="abandoned">Abandoned</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Start Date</label>
            <Input
              type="date"
              value={formData.start_date || ''}
              onChange={(e) => setFormData({ ...formData, start_date: e.target.value || null })}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">End Date</label>
            <Input
              type="date"
              value={formData.end_date || ''}
              onChange={(e) => setFormData({ ...formData, end_date: e.target.value || null })}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Estimated Budget (₵)
            </label>
            <Input
              type="number"
              value={formData.estimated_budget || ''}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  estimated_budget: e.target.value ? parseFloat(e.target.value) : null,
                })
              }
              placeholder="Enter budget amount"
              min="0"
              step="0.01"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Estimated Duration (days)
            </label>
            <Input
              type="number"
              value={formData.estimated_duration_days || ''}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  estimated_duration_days: e.target.value ? parseInt(e.target.value, 10) : null,
                })
              }
              placeholder="Enter duration in days"
              min="1"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Contractor</label>
          <Input
            type="text"
            value={(formData.contractor_info as { name?: string })?.name || ''}
            onChange={(e) =>
              setFormData({
                ...formData,
                contractor_info: e.target.value ? { name: e.target.value } : null,
              })
            }
            placeholder="Enter contractor name"
          />
        </div>

        <div className="flex gap-4 justify-end pt-4">
          <Button type="button" variant="secondary" onClick={onClose} className="px-6">
            Cancel
          </Button>
          <Button type="submit" variant="primary" className="px-6" disabled={createMutation.isPending}>
            {createMutation.isPending ? 'Creating...' : 'Create Project'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

function EditProjectModal({
  isOpen,
  onClose,
  project,
  onSuccess,
}: {
  isOpen: boolean
  onClose: () => void
  project: Project | null
  onSuccess: () => void
}) {
  const [formData, setFormData] = useState<Partial<CreateProject>>({
    name: '',
    project_code: '',
    description: '',
    agency_id: '',
    region_id: '',
    district_id: '',
    project_type: '',
    road_classification: '',
    priority: '',
    status: 'planning',
    start_date: '',
    end_date: '',
    estimated_duration_days: null,
    estimated_budget: null,
    location: { coordinates: [] },
    contractor_info: null,
    specifications: null,
  })

  useEffect(() => {
    if (isOpen && project) {
      setFormData({
        name: project.name || '',
        project_code: project.project_code || '',
        description: project.description || '',
        agency_id: project.agency_id || '',
        region_id: project.region_id || '',
        district_id: project.district_id || '',
        project_type: project.project_type || '',
        road_classification: project.road_classification || '',
        priority: project.priority || '',
        status: project.status || 'planning',
        start_date: project.start_date || '',
        end_date: project.end_date || '',
        estimated_duration_days: project.estimated_duration_days || null,
        estimated_budget: project.estimated_budget || null,
        location: project.location || {},
        contractor_info: project.contractor_info || null,
        specifications: project.specifications || null,
      })
    } else if (!isOpen) {
      setFormData({
        name: '',
        project_code: '',
        description: '',
        agency_id: '',
        region_id: '',
        district_id: '',
        project_type: '',
        road_classification: '',
        priority: '',
        status: 'planning',
        start_date: '',
        end_date: '',
        estimated_duration_days: null,
        estimated_budget: null,
        location: {},
        contractor_info: null,
        specifications: null,
      })
    }
  }, [isOpen, project])

  const { data: agencies = [] } = useQuery({
    queryKey: ['agencies'],
    queryFn: () => getAgencies(),
  })

  const { data: regions = [] } = useQuery({
    queryKey: ['regions'],
    queryFn: () => getRegions(),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<CreateProject> }) => updateProject(id, data),
    onSuccess: () => {
      toast.success('Project updated successfully')
      onSuccess()
      onClose()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to update project')
    },
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!project) return
    updateMutation.mutate({ id: project.id, data: formData })
  }

  if (!project) return null

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Project" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Project Name *
            </label>
            <Input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="Enter project name"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Project Code *
            </label>
            <Input
              type="text"
              value={formData.project_code}
              onChange={(e) => setFormData({ ...formData, project_code: e.target.value.toUpperCase() })}
              placeholder="e.g., GHA-2024-001"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Description</label>
          <textarea
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary resize-vertical min-h-[100px]"
            value={formData.description || ''}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Enter project description"
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Agency *</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={formData.agency_id}
              onChange={(e) => setFormData({ ...formData, agency_id: e.target.value })}
              required
            >
              <option value="">Select Agency</option>
              {agencies.map((agency: { id: string; name: string; code: string }) => (
                <option key={agency.id} value={agency.id}>
                  {agency.name} ({agency.code})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Region *</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={formData.region_id}
              onChange={(e) => setFormData({ ...formData, region_id: e.target.value })}
              required
            >
              <option value="">Select Region</option>
              {regions.map((region: { id: string; name: string; code: string }) => (
                <option key={region.id} value={region.id}>
                  {region.name} ({region.code})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Project Type *</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={formData.project_type}
              onChange={(e) => setFormData({ ...formData, project_type: e.target.value })}
              required
            >
              <option value="">Select Type</option>
              <option value="new_construction">New Construction</option>
              <option value="rehabilitation">Rehabilitation</option>
              <option value="maintenance">Maintenance</option>
              <option value="upgrade">Upgrade</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Priority *</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              required
            >
              <option value="">Select Priority</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Road Classification *</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={formData.road_classification}
              onChange={(e) => setFormData({ ...formData, road_classification: e.target.value })}
              required
            >
              <option value="">Select Classification</option>
              <option value="trunk">Trunk</option>
              <option value="urban">Urban</option>
              <option value="feeder">Feeder</option>
              <option value="highway">Highway</option>
              <option value="inter_regional">Inter Regional</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Status</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="planning">Planning</option>
              <option value="tender">Tender</option>
              <option value="construction">Construction</option>
              <option value="suspended">Suspended</option>
              <option value="completed">Completed</option>
              <option value="abandoned">Abandoned</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Start Date</label>
            <Input
              type="date"
              value={formData.start_date || ''}
              onChange={(e) => setFormData({ ...formData, start_date: e.target.value || null })}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">End Date</label>
            <Input
              type="date"
              value={formData.end_date || ''}
              onChange={(e) => setFormData({ ...formData, end_date: e.target.value || null })}
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Estimated Budget (₵)
            </label>
            <Input
              type="number"
              value={formData.estimated_budget || ''}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  estimated_budget: e.target.value ? parseFloat(e.target.value) : null,
                })
              }
              placeholder="Enter budget amount"
              min="0"
              step="0.01"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Estimated Duration (days)
            </label>
            <Input
              type="number"
              value={formData.estimated_duration_days || ''}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  estimated_duration_days: e.target.value ? parseInt(e.target.value, 10) : null,
                })
              }
              placeholder="Enter duration in days"
              min="1"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Contractor</label>
          <Input
            type="text"
            value={(formData.contractor_info as { name?: string })?.name || ''}
            onChange={(e) =>
              setFormData({
                ...formData,
                contractor_info: e.target.value ? { name: e.target.value } : null,
              })
            }
            placeholder="Enter contractor name"
          />
        </div>

        <div className="flex gap-4 justify-end pt-4">
          <Button type="button" variant="secondary" onClick={onClose} className="px-6">
            Cancel
          </Button>
          <Button type="submit" variant="primary" className="px-6" disabled={updateMutation.isPending}>
            {updateMutation.isPending ? 'Updating...' : 'Update Project'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default function ProjectsPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [filters, setFilters] = useState({
    agency: '',
    status: '',
    priority: '',
    region: '',
  })
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(9)

  const queryClient = useQueryClient()

  const { data: projects = [], isLoading, error } = useQuery({
    queryKey: ['projects', filters],
    queryFn: () =>
      getProjects({
        agency_id: filters.agency || undefined,
        region_id: filters.region || undefined,
        status: filters.status || undefined,
      }),
  })

  const { data: agencies = [] } = useQuery({
    queryKey: ['agencies'],
    queryFn: () => getAgencies(),
  })

  const { data: regions = [] } = useQuery({
    queryKey: ['regions'],
    queryFn: () => getRegions(),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      toast.success('Project deleted successfully')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to delete project')
    },
  })

  // Filter and search projects
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase()
        const matchesSearch =
          project.name.toLowerCase().includes(query) ||
          project.project_code.toLowerCase().includes(query) ||
          (project.description || '').toLowerCase().includes(query)
        if (!matchesSearch) return false
      }

      // Priority filter
      if (filters.priority && project.priority !== filters.priority) {
        return false
      }

      return true
    })
  }, [projects, searchQuery, filters.priority])

  // Pagination
  const totalPages = Math.ceil(filteredProjects.length / itemsPerPage)
  const paginatedProjects = useMemo(
    () =>
      filteredProjects.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage),
    [filteredProjects, currentPage, itemsPerPage]
  )

  // Fetch progress for paginated projects only
  const projectIds = useMemo(() => paginatedProjects.map((p) => p.id), [paginatedProjects])
  const { data: allProgress = [] } = useQuery({
    queryKey: ['progress', projectIds],
    queryFn: async () => {
      const progressPromises = paginatedProjects.map((project) =>
        getProgressUpdates({ project_id: project.id, limit: 1 }).catch(() => [])
      )
      const results = await Promise.all(progressPromises)
      return results.flat()
    },
    enabled: paginatedProjects.length > 0,
  })

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, filters])

  function getAgencyName(agencyId: string) {
    return agencies.find((a: { id: string }) => a.id === agencyId)?.name || 'Unknown'
  }

  function getRegionName(regionId: string) {
    return regions.find((r: { id: string }) => r.id === regionId)?.name || 'Unknown'
  }

  function getProjectProgress(projectId: string): number {
    const projectProgress = allProgress.filter((p) => p.project_id === projectId)
    if (projectProgress.length === 0) return 0
    const latest = projectProgress[0]
    // Use physical progress if available, otherwise financial progress
    return latest.physical_progress ?? latest.financial_progress ?? 0
  }

  function handleEdit(project: Project) {
    setSelectedProject(project)
    setIsEditModalOpen(true)
  }

  function handleDelete(project: Project) {
    if (confirm(`Are you sure you want to delete ${project.name}? This action cannot be undone.`)) {
      deleteMutation.mutate(project.id)
    }
  }

  function handleView(project: Project) {
    // Navigate to project detail page
    window.location.href = `/projects/${project.id}`
  }

  function handleProgress(project: Project) {
    // Navigate to progress page
    window.location.href = `/projects/${project.id}/progress`
  }

  return (
    <PageLayout
      userInfo={{
        name: 'Admin User',
        role: 'Super Admin',
        initials: 'AU',
      }}
      navLinks={navLinks}
      title="Project Management"
      description="Manage and track road infrastructure projects across all agencies"
    >
      <div className="flex justify-end mb-8">
        <Button
          variant="primary"
          onClick={() => setIsCreateModalOpen(true)}
          icon={<Plus className="w-5 h-5" />}
        >
          Create New Project
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md mb-8 p-6">
        <div className="flex flex-col sm:flex-row gap-4 items-center mb-4">
          <div className="flex-1 w-full sm:w-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Search by name, code, or description..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Agency</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={filters.agency}
              onChange={(e) => setFilters({ ...filters, agency: e.target.value })}
            >
              <option value="">All Agencies</option>
              {agencies.map((agency: { id: string; name: string; code: string }) => (
                <option key={agency.id} value={agency.id}>
                  {agency.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Status</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={filters.status}
              onChange={(e) => setFilters({ ...filters, status: e.target.value })}
            >
              <option value="">All Status</option>
              <option value="planning">Planning</option>
              <option value="construction">Construction</option>
              <option value="completed">Completed</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Priority</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={filters.priority}
              onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
            >
              <option value="">All Priorities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Region</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={filters.region}
              onChange={(e) => setFilters({ ...filters, region: e.target.value })}
            >
              <option value="">All Regions</option>
              {regions.map((region: { id: string; name: string; code: string }) => (
                <option key={region.id} value={region.id}>
                  {region.name}
                </option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex gap-4 justify-end">
          <Button variant="secondary" icon={<Filter className="w-4 h-4" />}>
            Apply Filters
          </Button>
          <Button variant="secondary" icon={<Download className="w-4 h-4" />}>
            Export
          </Button>
        </div>
      </div>

      {/* Projects Grid */}
      {isLoading ? (
        <div className="p-12 text-center text-gray-500">Loading projects...</div>
      ) : error ? (
        <div className="p-12 text-center">
          <p className="text-red-600 mb-2">Failed to load projects</p>
          <p className="text-sm text-gray-500">
            {(error as any)?.response?.data?.detail || (error as any)?.message || 'Unknown error'}
          </p>
        </div>
      ) : filteredProjects.length === 0 ? (
        <div className="p-12 text-center text-gray-500">No projects found</div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            {paginatedProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onView={handleView}
                onEdit={handleEdit}
                onDelete={handleDelete}
                onProgress={handleProgress}
                progressPercentage={getProjectProgress(project.id)}
                agencyName={getAgencyName(project.agency_id)}
                regionName={getRegionName(project.region_id)}
              />
            ))}
          </div>
          {totalPages > 0 && (
            <div className="bg-white rounded-lg shadow-md">
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                itemsPerPage={itemsPerPage}
                onItemsPerPageChange={setItemsPerPage}
                totalItems={filteredProjects.length}
                itemsPerPageOptions={[9, 12, 15, 18, 21, 24]}
              />
            </div>
          )}
        </>
      )}

      <CreateProjectModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['projects'] })}
      />

      <EditProjectModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false)
          setSelectedProject(null)
        }}
        project={selectedProject}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['projects'] })}
      />
    </PageLayout>
  )
}

