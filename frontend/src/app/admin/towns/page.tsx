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
  getTowns,
  createTown,
  updateTown,
  deleteTown,
  type TownCreate,
  type TownUpdate,
  type Town,
} from '@/lib/api/towns'
import { getRegions } from '@/lib/api/regions'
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

function CreateTownModal({
  isOpen,
  onClose,
  onSuccess,
}: {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}) {
  const [formData, setFormData] = useState<TownCreate>({
    name: '',
    region_id: '',
    code: '',
  })

  const { data: regions = [] } = useQuery({
    queryKey: ['regions'],
    queryFn: () => getRegions(),
  })

  const createMutation = useMutation({
    mutationFn: createTown,
    onSuccess: () => {
      toast.success('Town created successfully')
      onSuccess()
      onClose()
      setFormData({ name: '', region_id: '', code: '' })
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to create town')
    },
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!formData.name || !formData.region_id || !formData.code) {
      toast.error('Please fill in all required fields')
      return
    }
    createMutation.mutate(formData)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New Town" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Name *
          </label>
          <Input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter town name"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Region *
          </label>
          <select
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            value={formData.region_id}
            onChange={(e) => setFormData({ ...formData, region_id: e.target.value })}
            required
          >
            <option value="">Select Region</option>
            {regions.map((region: { id: string; name: string }) => (
              <option key={region.id} value={region.id}>
                {region.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Code *
          </label>
          <Input
            type="text"
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
            placeholder="Enter town code"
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
            {createMutation.isPending ? 'Creating...' : 'Create Town'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

function EditTownModal({
  isOpen,
  onClose,
  town,
  onSuccess,
}: {
  isOpen: boolean
  onClose: () => void
  town: Town | null
  onSuccess: () => void
}) {
  const [formData, setFormData] = useState<TownUpdate>({
    name: '',
    region_id: '',
    code: '',
  })

  useEffect(() => {
    if (isOpen && town) {
      setFormData({
        name: town.name || '',
        region_id: town.region_id || '',
        code: town.code || '',
      })
    } else if (!isOpen) {
      setFormData({
        name: '',
        region_id: '',
        code: '',
      })
    }
  }, [isOpen, town])

  const { data: regions = [] } = useQuery({
    queryKey: ['regions'],
    queryFn: () => getRegions(),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: TownUpdate }) => updateTown(id, data),
    onSuccess: () => {
      toast.success('Town updated successfully')
      onSuccess()
      onClose()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to update town')
    },
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!town) return
    updateMutation.mutate({ id: town.id, data: formData })
  }

  if (!town) return null

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit Town" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Name *
          </label>
          <Input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter town name"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Region *
          </label>
          <select
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            value={formData.region_id}
            onChange={(e) => setFormData({ ...formData, region_id: e.target.value })}
            required
          >
            <option value="">Select Region</option>
            {regions.map((region: { id: string; name: string }) => (
              <option key={region.id} value={region.id}>
                {region.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Code *
          </label>
          <Input
            type="text"
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
            placeholder="Enter town code"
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
            {updateMutation.isPending ? 'Updating...' : 'Update Town'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default function AdminTownsPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedTown, setSelectedTown] = useState<Town | null>(null)
  const [selectedRegionId, setSelectedRegionId] = useState<string>('')
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  const queryClient = useQueryClient()

  const { data: towns = [], isLoading, error } = useQuery({
    queryKey: ['towns', selectedRegionId],
    queryFn: () => getTowns({ region_id: selectedRegionId || undefined }),
  })

  useEffect(() => {
    if (error) {
      console.error('Failed to fetch towns:', error)
      const errorMessage = (error as any)?.response?.data?.detail || (error as any)?.message || 'Failed to load towns'
      toast.error(errorMessage)
    }
  }, [error])

  const { data: regions = [] } = useQuery({
    queryKey: ['regions'],
    queryFn: () => getRegions(),
  })

  function getRegionName(regionId: string) {
    return regions.find((r: { id: string; name: string }) => r.id === regionId)?.name || 'Unknown'
  }

  // Filter and paginate towns
  const filteredTowns = (towns as Town[]).filter((town: Town) => {
    if (!searchQuery) return true
    const query = searchQuery.toLowerCase()
    return (
      town.name.toLowerCase().includes(query) ||
      town.code.toLowerCase().includes(query) ||
      getRegionName(town.region_id).toLowerCase().includes(query)
    )
  })

  const totalPages = Math.ceil(filteredTowns.length / itemsPerPage)
  const paginatedTowns = filteredTowns.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  // Reset to page 1 when search or filter changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, selectedRegionId])

  const deleteMutation = useMutation({
    mutationFn: deleteTown,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['towns'] })
      toast.success('Town deleted successfully')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to delete town')
    },
  })

  function handleEdit(town: Town) {
    setSelectedTown(town)
    setIsEditModalOpen(true)
  }

  function handleDelete(town: Town) {
    if (confirm(`Are you sure you want to delete ${town.name}? This action cannot be undone.`)) {
      deleteMutation.mutate(town.id)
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
      title="Town Management"
      description="Manage towns for the Road Project Management System"
    >
      <div className="flex justify-end mb-8">
        <Button
          variant="primary"
          onClick={() => setIsCreateModalOpen(true)}
          icon={<Plus className="w-5 h-5" />}
        >
          Add New Town
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
          <div className="flex items-center justify-center w-16 h-16 bg-blue-500 rounded-full mb-4 mx-auto">
            <MapPin className="w-8 h-8 text-white" />
          </div>
          <div className="text-3xl font-bold text-gray-900 text-center mb-2">
            {filteredTowns.length}
          </div>
          <div className="text-sm text-gray-600 text-center">Total Towns</div>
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
                placeholder="Search by name, code, or region..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
          <div className="flex gap-4 items-center">
            <label className="text-sm font-semibold text-gray-700">Filter by Region:</label>
            <select
              className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={selectedRegionId}
              onChange={(e) => setSelectedRegionId(e.target.value)}
            >
              <option value="">All Regions</option>
              {regions.map((region: { id: string; name: string }) => (
                <option key={region.id} value={region.id}>
                  {region.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Towns Table */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-xl font-semibold text-gray-900">Towns Directory</h3>
          <Button
            variant="primary"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => setIsCreateModalOpen(true)}
          >
            Add Town
          </Button>
        </div>
        {isLoading ? (
          <div className="p-12 text-center text-gray-500">Loading towns...</div>
        ) : error ? (
          <div className="p-12 text-center">
            <p className="text-red-600 mb-2">Failed to load towns</p>
            <p className="text-sm text-gray-500">
              {(error as any)?.response?.data?.detail || (error as any)?.message || 'Unknown error'}
            </p>
          </div>
        ) : filteredTowns.length === 0 ? (
          <div className="p-12 text-center text-gray-500">No towns found</div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Name</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Code</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Region</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Created</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {paginatedTowns.map((town: Town) => (
                  <tr key={town.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-semibold text-gray-900">{town.name}</td>
                    <td className="px-6 py-4 text-gray-700">
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                        {town.code}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-700">{getRegionName(town.region_id)}</td>
                    <td className="px-6 py-4 text-gray-700">
                      {new Date(town.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          onClick={() => handleEdit(town)}
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                          onClick={() => handleDelete(town)}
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
                totalItems={filteredTowns.length}
              />
            )}
          </>
        )}
      </div>

      <CreateTownModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['towns'] })}
      />

      <EditTownModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false)
          setSelectedTown(null)
        }}
        town={selectedTown}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['towns'] })}
      />
    </PageLayout>
  )
}

