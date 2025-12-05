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
  getDistricts,
  createDistrict,
  updateDistrict,
  deleteDistrict,
  type DistrictCreate,
  type DistrictUpdate,
  type District,
} from '@/lib/api/districts'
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

function CreateDistrictModal({
  isOpen,
  onClose,
  onSuccess,
}: {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}) {
  const [formData, setFormData] = useState<DistrictCreate>({
    name: '',
    region_id: '',
    code: '',
  })

  const { data: regions = [] } = useQuery({
    queryKey: ['regions'],
    queryFn: () => getRegions(),
  })

  const createMutation = useMutation({
    mutationFn: createDistrict,
    onSuccess: () => {
      toast.success('District created successfully')
      onSuccess()
      onClose()
      setFormData({ name: '', region_id: '', code: '' })
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to create district')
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
    <Modal isOpen={isOpen} onClose={onClose} title="Add New District" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Name *
          </label>
          <Input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter district name"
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
            {regions.map((region) => (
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
            placeholder="Enter district code"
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
            {createMutation.isPending ? 'Creating...' : 'Create District'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

function EditDistrictModal({
  isOpen,
  onClose,
  district,
  onSuccess,
}: {
  isOpen: boolean
  onClose: () => void
  district: District | null
  onSuccess: () => void
}) {
  const [formData, setFormData] = useState<DistrictUpdate>({
    name: '',
    region_id: '',
    code: '',
  })

  useEffect(() => {
    if (isOpen && district) {
      setFormData({
        name: district.name || '',
        region_id: district.region_id || '',
        code: district.code || '',
      })
    } else if (!isOpen) {
      setFormData({
        name: '',
        region_id: '',
        code: '',
      })
    }
  }, [isOpen, district])

  const { data: regions = [] } = useQuery({
    queryKey: ['regions'],
    queryFn: () => getRegions(),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: DistrictUpdate }) => updateDistrict(id, data),
    onSuccess: () => {
      toast.success('District updated successfully')
      onSuccess()
      onClose()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to update district')
    },
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!district) return
    updateMutation.mutate({ id: district.id, data: formData })
  }

  if (!district) return null

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit District" size="md">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Name *
          </label>
          <Input
            type="text"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter district name"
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
            {regions.map((region) => (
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
            placeholder="Enter district code"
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
            {updateMutation.isPending ? 'Updating...' : 'Update District'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default function AdminDistrictsPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedDistrict, setSelectedDistrict] = useState<District | null>(null)
  const [selectedRegionId, setSelectedRegionId] = useState<string>('')
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)

  const queryClient = useQueryClient()

  const { data: districts = [], isLoading, error } = useQuery({
    queryKey: ['districts', selectedRegionId],
    queryFn: () => getDistricts({ region_id: selectedRegionId || undefined }),
    onError: (error: any) => {
      console.error('Failed to fetch districts:', error)
      toast.error(error.response?.data?.detail || error.message || 'Failed to load districts')
    },
  })

  const { data: regions = [] } = useQuery({
    queryKey: ['regions'],
    queryFn: () => getRegions(),
  })

  function getRegionName(regionId: string) {
    return regions.find((r) => r.id === regionId)?.name || 'Unknown'
  }

  // Filter and paginate districts
  const filteredDistricts = districts.filter((district) => {
    if (!searchQuery) return true
    const query = searchQuery.toLowerCase()
    return (
      district.name.toLowerCase().includes(query) ||
      district.code.toLowerCase().includes(query) ||
      getRegionName(district.region_id).toLowerCase().includes(query)
    )
  })

  const totalPages = Math.ceil(filteredDistricts.length / itemsPerPage)
  const paginatedDistricts = filteredDistricts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  )

  // Reset to page 1 when search or filter changes
  useEffect(() => {
    setCurrentPage(1)
  }, [searchQuery, selectedRegionId])

  const deleteMutation = useMutation({
    mutationFn: deleteDistrict,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['districts'] })
      toast.success('District deleted successfully')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to delete district')
    },
  })

  function handleEdit(district: District) {
    setSelectedDistrict(district)
    setIsEditModalOpen(true)
  }

  function handleDelete(district: District) {
    if (confirm(`Are you sure you want to delete ${district.name}? This action cannot be undone.`)) {
      deleteMutation.mutate(district.id)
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
      title="District Management"
      description="Manage districts for the Road Project Management System"
    >
      <div className="flex justify-end mb-8">
        <Button
          variant="primary"
          onClick={() => setIsCreateModalOpen(true)}
          icon={<Plus className="w-5 h-5" />}
        >
          Add New District
        </Button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500">
          <div className="flex items-center justify-center w-16 h-16 bg-blue-500 rounded-full mb-4 mx-auto">
            <MapPin className="w-8 h-8 text-white" />
          </div>
          <div className="text-3xl font-bold text-gray-900 text-center mb-2">
            {filteredDistricts.length}
          </div>
          <div className="text-sm text-gray-600 text-center">Total Districts</div>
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
              {regions.map((region) => (
                <option key={region.id} value={region.id}>
                  {region.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Districts Table */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-xl font-semibold text-gray-900">Districts Directory</h3>
          <Button
            variant="primary"
            icon={<Plus className="w-4 h-4" />}
            onClick={() => setIsCreateModalOpen(true)}
          >
            Add District
          </Button>
        </div>
        {isLoading ? (
          <div className="p-12 text-center text-gray-500">Loading districts...</div>
        ) : error ? (
          <div className="p-12 text-center">
            <p className="text-red-600 mb-2">Failed to load districts</p>
            <p className="text-sm text-gray-500">
              {(error as any)?.response?.data?.detail || (error as any)?.message || 'Unknown error'}
            </p>
          </div>
        ) : filteredDistricts.length === 0 ? (
          <div className="p-12 text-center text-gray-500">No districts found</div>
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
                  {paginatedDistricts.map((district) => (
                  <tr key={district.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 font-semibold text-gray-900">{district.name}</td>
                    <td className="px-6 py-4 text-gray-700">
                      <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-xs font-semibold">
                        {district.code}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-gray-700">{getRegionName(district.region_id)}</td>
                    <td className="px-6 py-4 text-gray-700">
                      {new Date(district.created_at).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          onClick={() => handleEdit(district)}
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                          onClick={() => handleDelete(district)}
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
                totalItems={filteredDistricts.length}
              />
            )}
          </>
        )}
      </div>

      <CreateDistrictModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['districts'] })}
      />

      <EditDistrictModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false)
          setSelectedDistrict(null)
        }}
        district={selectedDistrict}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['districts'] })}
      />
    </PageLayout>
  )
}

