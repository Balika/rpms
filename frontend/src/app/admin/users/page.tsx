'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { PageLayout } from '@/components/layout/page-layout'
import { Modal } from '@/components/ui/modal'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Users,
  UserCheck,
  UserLock,
  UserX,
  Plus,
  Edit,
  Trash2,
  Filter,
  Download,
  Upload,
  HardHat,
  MapPin,
  Shield,
  Crown,
  Check,
} from 'lucide-react'
import {
  getUsers,
  createUser,
  updateUser,
  suspendUser,
  deleteUser,
  type UserCreate,
  type UserUpdate,
  type UserSuspendRequest,
} from '@/lib/api/users'
import { getAgencies } from '@/lib/api/agencies'
import { getRegions } from '@/lib/api/regions'
import type { User } from '@/types'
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

const ROLE_CONFIG = {
  field_staff: {
    label: 'Field Staff',
    icon: HardHat,
    color: 'bg-blue-500',
    badgeColor: 'bg-blue-100 text-blue-700',
    description: 'Create and update projects within their scope',
    permissions: [
      'Create projects',
      'Update progress',
      'Upload media',
      'Basic reporting',
    ],
  },
  regional_manager: {
    label: 'Regional Manager',
    icon: MapPin,
    color: 'bg-orange-500',
    badgeColor: 'bg-orange-100 text-orange-700',
    description: 'Oversee regional projects and staff',
    permissions: [
      'Regional oversight',
      'Staff management',
      'Regional reports',
      'Quality assurance',
    ],
  },
  agency_admin: {
    label: 'Agency Admin',
    icon: Shield,
    color: 'bg-red-500',
    badgeColor: 'bg-red-100 text-red-700',
    description: 'Manage agency-wide operations and users',
    permissions: [
      'User management',
      'Agency reports',
      'Policy implementation',
      'Cross-regional coordination',
    ],
  },
  ministry_official: {
    label: 'Ministry Official',
    icon: Crown,
    color: 'bg-purple-500',
    badgeColor: 'bg-purple-100 text-purple-700',
    description: 'Full system access for oversight and coordination',
    permissions: [
      'National monitoring',
      'Strategic decisions',
      'Cross-agency coordination',
      'Government reporting',
    ],
  },
  super_admin: {
    label: 'Super Admin',
    icon: Crown,
    color: 'bg-purple-600',
    badgeColor: 'bg-purple-200 text-purple-800',
    description: 'Full system access for oversight and coordination',
    permissions: [
      'National monitoring',
      'Strategic decisions',
      'Cross-agency coordination',
      'Government reporting',
    ],
  },
}

function getRoleConfig(role: string) {
  return ROLE_CONFIG[role as keyof typeof ROLE_CONFIG] || {
    label: role,
    icon: Users,
    color: 'bg-gray-500',
    badgeColor: 'bg-gray-100 text-gray-700',
  }
}

function UserAvatar({ user }: { user: User }) {
  const initials = `${user.first_name[0]}${user.last_name[0]}`.toUpperCase()
  const roleConfig = getRoleConfig(user.role)
  return (
    <div className={`w-10 h-10 rounded-full ${roleConfig.color} flex items-center justify-center text-white font-semibold text-sm`}>
      {initials}
    </div>
  )
}

function RoleBadge({ role }: { role: string }) {
  const config = getRoleConfig(role)
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${config.badgeColor}`}>
      {config.label}
    </span>
  )
}

function StatusBadge({ isActive }: { isActive: boolean }) {
  return (
    <span
      className={`px-3 py-1 rounded-full text-xs font-semibold ${
        isActive
          ? 'bg-green-100 text-green-700'
          : 'bg-red-100 text-red-700'
      }`}
    >
      {isActive ? 'Active' : 'Inactive'}
    </span>
  )
}

function CreateUserModal({
  isOpen,
  onClose,
  onSuccess,
}: {
  isOpen: boolean
  onClose: () => void
  onSuccess: () => void
}) {
  const [formData, setFormData] = useState<Partial<UserCreate>>({
    email: '',
    first_name: '',
    last_name: '',
    phone: '',
    agency_id: '',
    region_id: '',
    role: 'field_staff',
    password: '',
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
    mutationFn: createUser,
    onSuccess: () => {
      toast.success('User created successfully')
      onSuccess()
      onClose()
      setFormData({
        email: '',
        first_name: '',
        last_name: '',
        phone: '',
        agency_id: '',
        region_id: '',
        role: 'field_staff',
        password: '',
      })
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to create user')
    },
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!formData.email || !formData.first_name || !formData.last_name || !formData.agency_id || !formData.password) {
      toast.error('Please fill in all required fields')
      return
    }
    createMutation.mutate(formData as UserCreate)
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add New User" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              First Name *
            </label>
            <Input
              type="text"
              value={formData.first_name}
              onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
              placeholder="Enter first name"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Last Name *
            </label>
            <Input
              type="text"
              value={formData.last_name}
              onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
              placeholder="Enter last name"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Email Address *
          </label>
          <Input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="Enter email address"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Role *
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value })}
              required
            >
              <option value="field_staff">Field Staff</option>
              <option value="regional_manager">Regional Manager</option>
              <option value="agency_admin">Agency Admin</option>
              <option value="ministry_official">Ministry Official</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Agency *
            </label>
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
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Region
            </label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={formData.region_id}
              onChange={(e) => setFormData({ ...formData, region_id: e.target.value || undefined })}
            >
              <option value="">Select Region</option>
              {regions.map((region: { id: string; name: string; code: string }) => (
                <option key={region.id} value={region.id}>
                  {region.name} ({region.code})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Phone Number
            </label>
            <Input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value || undefined })}
              placeholder="Enter phone number"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Password *
          </label>
          <Input
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            placeholder="Enter password (min 8 characters)"
            required
            minLength={8}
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
            {createMutation.isPending ? 'Creating...' : 'Create User'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

function EditUserModal({
  isOpen,
  onClose,
  user,
  onSuccess,
}: {
  isOpen: boolean
  onClose: () => void
  user: User | null
  onSuccess: () => void
}) {
  const [formData, setFormData] = useState<Partial<UserUpdate>>({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    phone: user?.phone || '',
    region_id: user?.region_id || '',
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: UserUpdate }) => updateUser(id, data),
    onSuccess: () => {
      toast.success('User updated successfully')
      onSuccess()
      onClose()
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to update user')
    },
  })

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!user) return
    updateMutation.mutate({ id: user.id, data: formData as UserUpdate })
  }

  if (!user) return null

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Edit User" size="lg">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              First Name *
            </label>
            <Input
              type="text"
              value={formData.first_name}
              onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
              placeholder="Enter first name"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Last Name *
            </label>
            <Input
              type="text"
              value={formData.last_name}
              onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
              placeholder="Enter last name"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Region
            </label>
            <Input
              type="text"
              value={formData.region_id}
              onChange={(e) => setFormData({ ...formData, region_id: e.target.value || undefined })}
              placeholder="Enter region ID"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Phone Number
            </label>
            <Input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value || undefined })}
              placeholder="Enter phone number"
            />
          </div>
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
            {updateMutation.isPending ? 'Updating...' : 'Update User'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default function AdminUsersPage() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedUser, setSelectedUser] = useState<User | null>(null)
  const [filters, setFilters] = useState({
    role: '',
    agency: '',
    status: '',
    region: '',
  })

  const queryClient = useQueryClient()

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['users', filters],
    queryFn: () =>
      getUsers({
        role: filters.role || undefined,
        is_active: filters.status ? filters.status === 'active' : undefined,
      }),
  })

  const suspendMutation = useMutation({
    mutationFn: ({ id, isActive }: { id: string; isActive: boolean }) =>
      suspendUser(id, { is_active: isActive } as UserSuspendRequest),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      toast.success('User status updated')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to update user status')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['users'] })
      toast.success('User deleted successfully')
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.detail || 'Failed to delete user')
    },
  })

  const stats = {
    total: users.length,
    active: users.filter((u) => u.is_active).length,
    pending: 0,
    suspended: users.filter((u) => !u.is_active).length,
  }

  const roleCounts = {
    field_staff: users.filter((u) => u.role === 'field_staff').length,
    regional_manager: users.filter((u) => u.role === 'regional_manager').length,
    agency_admin: users.filter((u) => u.role === 'agency_admin').length,
    ministry_official: users.filter((u) => u.role === 'ministry_official').length,
  }

  function handleEdit(user: User) {
    setSelectedUser(user)
    setIsEditModalOpen(true)
  }

  function handleSuspend(user: User) {
    if (confirm(`Are you sure you want to ${user.is_active ? 'suspend' : 'activate'} this user?`)) {
      suspendMutation.mutate({ id: user.id, isActive: !user.is_active })
    }
  }

  function handleDelete(user: User) {
    if (confirm(`Are you sure you want to delete ${user.first_name} ${user.last_name}? This action cannot be undone.`)) {
      deleteMutation.mutate(user.id)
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
      title="User Management"
      description="Hierarchical access control system for Field Staff, Regional Managers, Agency Admins, and Ministry Officials"
    >
      <div className="flex justify-end mb-8">
        <Button
          variant="primary"
          onClick={() => setIsCreateModalOpen(true)}
          icon={<Plus className="w-5 h-5" />}
        >
          Add New User
        </Button>
      </div>

      {/* User Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-red-500">
          <div className="flex items-center justify-center w-16 h-16 bg-red-500 rounded-full mb-4 mx-auto">
            <Users className="w-8 h-8 text-white" />
          </div>
          <div className="text-3xl font-bold text-gray-900 text-center mb-2">
            {stats.total}
          </div>
          <div className="text-sm text-gray-600 text-center">Total Users</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-green-500">
          <div className="flex items-center justify-center w-16 h-16 bg-green-500 rounded-full mb-4 mx-auto">
            <UserCheck className="w-8 h-8 text-white" />
          </div>
          <div className="text-3xl font-bold text-gray-900 text-center mb-2">
            {stats.active}
          </div>
          <div className="text-sm text-gray-600 text-center">Active Users</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-orange-500">
          <div className="flex items-center justify-center w-16 h-16 bg-orange-500 rounded-full mb-4 mx-auto">
            <UserLock className="w-8 h-8 text-white" />
          </div>
          <div className="text-3xl font-bold text-gray-900 text-center mb-2">
            {stats.pending}
          </div>
          <div className="text-sm text-gray-600 text-center">Pending Approval</div>
        </div>
        <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-red-500">
          <div className="flex items-center justify-center w-16 h-16 bg-red-500 rounded-full mb-4 mx-auto">
            <UserX className="w-8 h-8 text-white" />
          </div>
          <div className="text-3xl font-bold text-gray-900 text-center mb-2">
            {stats.suspended}
          </div>
          <div className="text-sm text-gray-600 text-center">Suspended Users</div>
        </div>
      </div>

      {/* Role Hierarchy */}
      <div className="bg-white rounded-lg shadow-md mb-8">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-xl font-semibold text-gray-900">Role Hierarchy & Permissions</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 p-6">
          {Object.entries(ROLE_CONFIG).map(([role, config]) => {
            if (role === 'super_admin') return null
            const Icon = config.icon
            return (
              <div
                key={role}
                className="border border-gray-200 rounded-lg p-6 text-center hover:shadow-lg transition-shadow"
              >
                <div className={`w-16 h-16 ${config.color} rounded-full flex items-center justify-center mx-auto mb-4`}>
                  <Icon className="w-8 h-8 text-white" />
                </div>
                <div className="text-lg font-semibold text-gray-900 mb-2">{config.label}</div>
                <div className="text-sm text-gray-600 mb-4">{config.description}</div>
                <ul className="text-left mb-4 space-y-2">
                  {config.permissions.map((permission, index) => (
                    <li key={index} className="text-sm text-gray-600 flex items-center gap-2">
                      <Check className="w-4 h-4 text-green-600 flex-shrink-0" />
                      <span>{permission}</span>
                    </li>
                  ))}
                </ul>
                <div className="text-2xl font-bold text-gray-900">{roleCounts[role as keyof typeof roleCounts] || 0}</div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md mb-8 p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Role</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={filters.role}
              onChange={(e) => setFilters({ ...filters, role: e.target.value })}
            >
              <option value="">All Roles</option>
              <option value="field_staff">Field Staff</option>
              <option value="regional_manager">Regional Manager</option>
              <option value="agency_admin">Agency Admin</option>
              <option value="ministry_official">Ministry Official</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Agency</label>
            <select
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
              value={filters.agency}
              onChange={(e) => setFilters({ ...filters, agency: e.target.value })}
            >
              <option value="">All Agencies</option>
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
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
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
            </select>
          </div>
        </div>
        <div className="flex gap-4 justify-end">
          <Button variant="secondary" icon={<Filter className="w-4 h-4" />}>
            Apply Filters
          </Button>
          <Button variant="secondary" icon={<Download className="w-4 h-4" />}>
            Export Users
          </Button>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white rounded-lg shadow-md">
        <div className="p-6 border-b border-gray-200 flex justify-between items-center">
          <h3 className="text-xl font-semibold text-gray-900">User Directory</h3>
          <div className="flex gap-4">
            <Button variant="secondary" icon={<Upload className="w-4 h-4" />}>
              Import Users
            </Button>
            <Button
              variant="primary"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => setIsCreateModalOpen(true)}
            >
              Add User
            </Button>
          </div>
        </div>
        {isLoading ? (
          <div className="p-12 text-center text-gray-500">Loading users...</div>
        ) : users.length === 0 ? (
          <div className="p-12 text-center text-gray-500">No users found</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">User</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Role</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Agency</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Region</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Last Login</th>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {users.map((user) => (
                  <tr key={user.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <UserAvatar user={user} />
                        <div>
                          <div className="font-semibold text-gray-900">
                            {user.first_name} {user.last_name}
                          </div>
                          <div className="text-sm text-gray-500">{user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <RoleBadge role={user.role} />
                    </td>
                    <td className="px-6 py-4 text-gray-700">{user.agency_id.slice(0, 8)}...</td>
                    <td className="px-6 py-4 text-gray-700">
                      {user.region_id ? `${user.region_id.slice(0, 8)}...` : 'N/A'}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge isActive={user.is_active} />
                    </td>
                    <td className="px-6 py-4 text-gray-700">
                      {user.last_login ? new Date(user.last_login).toLocaleDateString() : 'Never'}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        <button
                          className="p-2 text-blue-600 hover:bg-blue-50 rounded transition-colors"
                          onClick={() => handleEdit(user)}
                          title="Edit"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          className="p-2 text-orange-600 hover:bg-orange-50 rounded transition-colors"
                          onClick={() => handleSuspend(user)}
                          title={user.is_active ? 'Suspend' : 'Activate'}
                        >
                          <UserX className="w-4 h-4" />
                        </button>
                        <button
                          className="p-2 text-red-600 hover:bg-red-50 rounded transition-colors"
                          onClick={() => handleDelete(user)}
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
        )}
      </div>

      <CreateUserModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['users'] })}
      />

      <EditUserModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false)
          setSelectedUser(null)
        }}
        user={selectedUser}
        onSuccess={() => queryClient.invalidateQueries({ queryKey: ['users'] })}
      />
    </PageLayout>
  )
}

