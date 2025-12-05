'use client'

import { useState, useEffect } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { PageLayout } from '@/components/layout/page-layout'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Plus, Edit, Trash2, MapPin, Search } from 'lucide-react'
import { Pagination } from '@/components/ui/pagination'
import {
  getRegions,
  createRegion,
  updateRegion,
  deleteRegion,
  type RegionCreate,
  type RegionUpdate,
  type Region,
} from '@/lib/api/regions'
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

function CreateRegionModal({
  isOpen,
  onClose,
  onSuccess,
}: {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}) {
  const [formData, setFormData] = useState<RegionCreate>({
    name: '',
    code: '',
  })

  const createMutation = useMutation({
    mutationFn: createRegion,
    onSuccess: () => {
      toast.success('Region created successfully')
      onSuccess()
      onClose()
      setFormData({ name: '', code: '' })
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to create region')
    },
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!formData.name || !formData.code) {
      toast.error('Please fill in all required fields')
      return
    }
    createMutation.mutate(formData)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Region" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Name *
          </label>
          <Input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter region name"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Code *
          </label>
          <Input
            type="text"
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
            placeholder="Enter region code"
            required
          />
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
            {createMutation.isPending ? 'Creating...' : 'Create Region'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

function EditRegionModal({
  isOpen,
  onClose,
  region,
  onSuccess,
}: {
  isOpen: boolean
  onClose: () => void
  region: Region | null
  onSuccess: () => void
}) {
  const [formData, setFormData] = useState<RegionUpdate>({
    name: '',
    code: '',
  })

  useEffect(() => {
    if (isOpen && region) {
      setFormData({
        name: region.name || '',
        code: region.code || '',
      })
    } else if (!isOpen) {
      setFormData({
        name: '',
        code: '',
      })
    }
  }, [isOpen, region])

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: RegionUpdate }) => updateRegion(id, data),
    onSuccess: () => {
      toast.success('Region updated successfully')
      onSuccess()
      onClose()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to update region')
    },
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!region) return
    updateMutation.mutate({ id: region.id, data: formData })
  }

  if (!region) return null

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Region" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Name *
          </label>
          <Input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter region name"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Code *
          </label>
          <Input
            type="text"
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
            placeholder="Enter region code"
            required
          />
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
            {updateMutation.isPending ? 'Updating...' : 'Update Region'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default function AdminRegionsPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedRegion, setSelectedRegion] = useState<Region | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  const queryClient = useQueryClient()

  const { data: regions = [], isLoading, error } = useQuery({
    queryKey: ['regions'],
    queryFn: () => getRegions(),
    onError: (error: any) => {
      console.error('Failed to fetch regions:', error)
      toast.error(error.response?.data?.detail || error.message || 'Failed to load regions')
    },
  })

  // Filter and paginate regions
  const filteredRegions = regions.filter((region) => {
    if (!searchQuery) return true
    const query = searchQuery.toLowerCase()
    return (
      region.name.toLowerCase().includes(query) ||
      region.code.toLowerCase().includes(query)
    )
  })

  const totalPages = Math.ceil(filteredRegions.length / itemsPerPage)
  const paginatedRegions = filteredRegions.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  // Reset to page 1 when search changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery])

  const deleteMutation = useMutation({
    mutationFn: deleteRegion,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['regions'] })
      toast.success('Region deleted successfully')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to delete region')
    },
  })

  function handleEdit(region: Region) {
    setSelectedRegion(region)
    setIsEditModalOpen(true)
  }

  function handleDelete(region: Region) {
    if (confirm(`Are you sure you want to delete ${region.name}? This action cannot be undone.`)) {
      deleteMutation.mutate(region.id)
    }
  }

  return (
    <PageLayout
      userInfo={{
        name: 'Admin User',
        role: 'Super Admin',
        initials: 'AU',
      }}
      navLinks={navLinks}
      title="Region Management"
      description="Manage regions for the Road Project Management System"
    >
      <div className="flex justify-end mb-8">
        <Button
          variant="primary"
          onClick={() => setIsCreateModalOpen(true)}
          icon={<Plus className="w-5 h-5" />}
        >
          Add New Region
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
          <div className="flex items-center justify-center w-16 h-16 bg-blue-500 rounded-full mb-4 mx-auto">
            <MapPin className="w-8 h-8 text-white" />
          </div>
          <div className="text-3xl font-bold text-gray-900 text-center mb-2">
            {filteredRegions.length}
          </div>
          <div className="text-sm text-gray-600 text-center">Total Regions</div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-lg shadow-md mb-8 p-6">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <Input
            type="text"
            placeholder="Search by name or code..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </div>

      {/* Regions Table */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-xl font-semibold text-gray-900">Regions Directory</h3>
          <Button
            variant="primary"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => setIsCreateModalOpen(true)}
          >
            Add Region
          </Button>
        </div>
        {isLoading ? (
          <div className="p-12 text-center text-gray-500">Loading regions...</div>
        ) : error ? (
          <div className="p-12 text-center">
            <p className="text-red-600 mb-2">Failed to load regions</p>
            <p className="text-sm text-gray-500">
              {(error as any)?.response?.data?.detail || (error as any)?.message || 'Unknown error'}
            </p>
          </div>
        ) : filteredRegions.length === 0 ? (
          <div className="p-12 text-center text-gray-500">No regions found</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Name</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Code</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Created</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {paginatedRegions.map((region) => (
                  <tr key={region.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-semibold text-gray-900">{region.name}</td>
                    <td className="px-6 py-4 text-gray-700">
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                        {region.code}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-700">
                      {new Date(region.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          onClick={() => handleEdit(region)}
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                          onClick={() => handleDelete(region)}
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
                totalItems={filteredRegions.length}
              />
            )}
          </>
        )}
      </div>

      <CreateRegionModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['regions'] })}
      />

      <EditRegionModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false)
          setSelectedRegion(null)
        }}
        region={selectedRegion}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['regions'] })}
      />
    </PageLayout>
  )
}

