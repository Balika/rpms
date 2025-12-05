'use client'

import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { PageLayout } from '@/components/layout/page-layout'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, Edit, Trash2, Building2, Search } from 'lucide-react'
import { Pagination } from '@/components/ui/pagination'
import {
  getAgencies,
  createAgency,
  updateAgency,
  deleteAgency,
  type AgencyCreate,
  type AgencyUpdate,
  type Agency,
} from '@/lib/api/agencies'
import toast from 'react-hot-toast'

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/admin/users', label: 'Users' },
  { href: '/admin/agencies', label: 'Agencies' },
  { href: '/admin/regions', label: 'Regions' },
  { href: '/admin/towns', label: 'Towns' },
  { href: '/admin/districts', label: 'Districts' },
]

function CreateAgencyModal({
  isOpen,
  onClose,
  onSuccess,
}: {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}) {
  const [formData, setFormData] = useState<AgencyCreate>({
    name: '',
    code: '',
    type: '',
    description: '',
    is_active: true,
  })

  const createMutation = useMutation({
    mutationFn: createAgency,
    onSuccess: () => {
      toast.success('Agency created successfully')
      onSuccess()
      onClose()
      setFormData({ name: '', code: '', type: '', description: '', is_active: true })
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to create agency')
    },
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!formData.name || !formData.code || !formData.type) {
      toast.error('Please fill in all required fields')
      return
    }
    createMutation.mutate(formData)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Agency" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Name *
          </label>
          <Input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter agency name"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Code *
            </label>
            <Input
              type="text"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              placeholder="Enter agency code"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Type *
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              required
            >
              <option value="">Select Type</option>
              <option value="GHA">GHA</option>
              <option value="DUR">DUR</option>
              <option value="DFR">DFR</option>
              <option value="MRH">MRH</option>
              <option value="GRFS">GRFS</option>
              <option value="RMTF">RMTF</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Description
          </label>
          <textarea
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Enter agency description"
            rows={3}
          />
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="is_active"
            checked={formData.is_active}
            onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
            className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
          />
          <label htmlFor="is_active" className="ml-2 text-sm text-gray-700">
            Active
          </label>
        </div>

        <div className="flex gap-4 justify-end pt-4">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            className="px-6"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            className="px-6"
            disabled={createMutation.isPending}
          >
            {createMutation.isPending ? 'Creating...' : 'Create Agency'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

function EditAgencyModal({
  isOpen,
  onClose,
  agency,
  onSuccess,
}: {
  isOpen: boolean
  onClose: () => void
  agency: Agency | null
  onSuccess: () => void
}) {
  const [formData, setFormData] = useState<AgencyUpdate>({
    name: '',
    code: '',
    type: '',
    description: '',
    is_active: true,
  })

  // Reset form when modal opens/closes or agency changes
  useEffect(() => {
    if (isOpen && agency) {
      setFormData({
        name: agency.name || '',
        code: agency.code || '',
        type: agency.type || '',
        description: agency.description || '',
        is_active: agency.is_active ?? true,
      })
    } else if (!isOpen) {
      setFormData({
        name: '',
        code: '',
        type: '',
        description: '',
        is_active: true,
      })
    }
  }, [isOpen, agency])

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: AgencyUpdate }) => updateAgency(id, data),
    onSuccess: () => {
      toast.success('Agency updated successfully')
      onSuccess()
      onClose()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to update agency')
    },
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!agency) return
    updateMutation.mutate({ id: agency.id, data: formData })
  }

  if (!agency) return null

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Agency" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Name *
          </label>
          <Input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter agency name"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Code *
            </label>
            <Input
              type="text"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
              placeholder="Enter agency code"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Type *
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={formData.type}
              onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              required
            >
              <option value="">Select Type</option>
              <option value="GHA">GHA</option>
              <option value="DUR">DUR</option>
              <option value="DFR">DFR</option>
              <option value="MRH">MRH</option>
              <option value="GRFS">GRFS</option>
              <option value="RMTF">RMTF</option>
            </select>
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Description
          </label>
          <textarea
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Enter agency description"
            rows={3}
          />
        </div>

        <div className="flex items-center">
          <input
            type="checkbox"
            id="is_active_edit"
            checked={formData.is_active ?? true}
            onChange={(e) => setFormData({ ...formData, is_active: e.target.checked })}
            className="w-4 h-4 text-primary border-gray-300 rounded focus:ring-primary"
          />
          <label htmlFor="is_active_edit" className="ml-2 text-sm text-gray-700">
            Active
          </label>
        </div>

        <div className="flex gap-4 justify-end pt-4">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            className="px-6"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            className="px-6"
            disabled={updateMutation.isPending}
          >
            {updateMutation.isPending ? 'Updating...' : 'Update Agency'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default function AdminAgenciesPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedAgency, setSelectedAgency] = useState<Agency | null>(null)
  const [filterActive, setFilterActive] = useState<boolean | undefined>(undefined)
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  const queryClient = useQueryClient()

  const { data: agencies = [], isLoading, error } = useQuery({
    queryKey: ['agencies', filterActive],
    queryFn: () => getAgencies({ is_active: filterActive }),
    onError: (error: any) => {
      console.error('Failed to fetch agencies:', error)
      toast.error(error.response?.data?.detail || error.message || 'Failed to load agencies')
    },
  })

  // Filter and paginate agencies
  const filteredAgencies = agencies.filter((agency) => {
    if (!searchQuery) return true
    const query = searchQuery.toLowerCase()
    return (
      agency.name.toLowerCase().includes(query) ||
      agency.code.toLowerCase().includes(query) ||
      agency.type.toLowerCase().includes(query)
    )
  })

  const totalPages = Math.ceil(filteredAgencies.length / itemsPerPage)
  const paginatedAgencies = filteredAgencies.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  // Reset to page 1 when search or filter changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, filterActive])

  const deleteMutation = useMutation({
    mutationFn: deleteAgency,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['agencies'] })
      toast.success('Agency deleted successfully')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to delete agency')
    },
  })

  function handleEdit(agency: Agency) {
    setSelectedAgency(agency)
    setIsEditModalOpen(true)
  }

  function handleDelete(agency: Agency) {
    if (confirm(`Are you sure you want to delete ${agency.name}? This action cannot be undone.`)) {
      deleteMutation.mutate(agency.id)
    }
  }

  const stats = {
    total: filteredAgencies.length,
    active: filteredAgencies.filter((a) => a.is_active).length,
    inactive: filteredAgencies.filter((a) => !a.is_active).length,
  }

  return (
    <PageLayout
      userInfo={{
        name: 'Admin User',
        role: 'Super Admin',
        initials: 'AU',
      }}
      navLinks={navLinks}
      title="Agency Management"
      description="Manage agencies for the Road Project Management System"
    >
      <div className="flex justify-end mb-8">
        <Button
          variant="primary"
          onClick={() => setIsCreateModalOpen(true)}
          icon={<Plus className="w-5 h-5" />}
        >
          Add New Agency
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
          <div className="flex items-center justify-center w-16 h-16 bg-blue-500 rounded-full mb-4 mx-auto">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <div className="text-3xl font-bold text-gray-900 text-center mb-2">
            {stats.total}
          </div>
          <div className="text-sm text-gray-600 text-center">Total Agencies</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
          <div className="flex items-center justify-center w-16 h-16 bg-green-500 rounded-full mb-4 mx-auto">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <div className="text-3xl font-bold text-gray-900 text-center mb-2">
            {stats.active}
          </div>
          <div className="text-sm text-gray-600 text-center">Active Agencies</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-red-500">
          <div className="flex items-center justify-center w-16 h-16 bg-red-500 rounded-full mb-4 mx-auto">
            <Building2 className="w-8 h-8 text-white" />
          </div>
          <div className="text-3xl font-bold text-gray-900 text-center mb-2">
            {stats.inactive}
          </div>
          <div className="text-sm text-gray-600 text-center">Inactive Agencies</div>
        </div>
      </div>

      {/* Filter and Search */}
      <div className="bg-white rounded-lg shadow-md mb-8 p-6">
        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <div className="flex-1 w-full sm:w-auto">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Search by name, code, or type..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div className="flex gap-4 items-center">
            <label className="text-sm font-semibold text-gray-700">Filter:</label>
            <select
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={filterActive === undefined ? '' : filterActive ? 'active' : 'inactive'}
              onChange={(e) => {
                if (e.target.value === '') setFilterActive(undefined)
                else setFilterActive(e.target.value === 'active')
              }}
            >
              <option value="">All Agencies</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
          </div>
        </div>
      </div>

      {/* Agencies Table */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-xl font-semibold text-gray-900">Agencies Directory</h3>
          <Button
            variant="primary"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => setIsCreateModalOpen(true)}
          >
            Add Agency
          </Button>
        </div>
        {isLoading ? (
          <div className="p-12 text-center text-gray-500">Loading agencies...</div>
        ) : error ? (
          <div className="p-12 text-center">
            <p className="text-red-600 mb-2">Failed to load agencies</p>
            <p className="text-sm text-gray-500">
              {(error as any)?.response?.data?.detail || (error as any)?.message || 'Unknown error'}
            </p>
          </div>
        ) : filteredAgencies.length === 0 ? (
          <div className="p-12 text-center text-gray-500">No agencies found</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Name</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Code</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Type</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Created</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {paginatedAgencies.map((agency) => (
                  <tr key={agency.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-semibold text-gray-900">{agency.name}</td>
                    <td className="px-6 py-4 text-gray-700">
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                        {agency.code}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-700">{agency.type}</td>
                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          agency.is_active
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {agency.is_active ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-700">
                      {new Date(agency.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          onClick={() => handleEdit(agency)}
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                          onClick={() => handleDelete(agency)}
                          title="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {totalPages > 0 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                itemsPerPage={itemsPerPage}
                onItemsPerPageChange={setItemsPerPage}
                totalItems={filteredAgencies.length}
              />
            )}
          </>
        )}
      </div>

      <CreateAgencyModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['agencies'] })}
      />

      <EditAgencyModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false)
          setSelectedAgency(null)
        }}
        agency={selectedAgency}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['agencies'] })}
      />
    </PageLayout>
  )
}

