'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/auth-store'
import { PageLayout } from '@/components/layout/page-layout'
import { KPICard } from '@/components/dashboard/kpi-card'
import { ChartCard } from '@/components/dashboard/chart-card'
import { ActivityItem } from '@/components/dashboard/activity-item'
import {
  Users,
  Building2,
  MapPin,
  Shield,
  UserPlus,
  Settings,
  FileText,
  AlertCircle,
  CheckCircle,
  RefreshCw,
  Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import Link from 'next/link'

const navLinks = [
  { href: '/admin/dashboard', label: 'Dashboard' },
  { href: '/admin/users', label: 'User Management' },
  { href: '/admin/agencies', label: 'Agencies' },
  { href: '/admin/regions', label: 'Regions' },
  { href: '/admin/settings', label: 'Settings' },
]

export default function SuperAdminDashboardPage() {
  const router = useRouter()
  const { user, isAuthenticated } = useAuthStore()

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/login')
      return
    }

    if (user && user.role !== 'super_admin') {
      // Redirect non-super-admin users to regular dashboard
      router.push('/dashboard')
    }
  }, [isAuthenticated, user, router])

  if (!isAuthenticated || !user || user.role !== 'super_admin') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4 text-primary" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  const userInfo = {
    name: `${user.first_name} ${user.last_name}`,
    role: 'Super Administrator',
    initials: `${user.first_name[0]}${user.last_name[0]}`,
  }

  return (
    <PageLayout
      userInfo={userInfo}
      navLinks={navLinks}
      title="Super Admin Dashboard"
      description="System administration and user management for Road Project Management System"
    >
      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Link href="/admin/users">
          <div className="bg-white p-6 rounded-[10px] shadow-[0_2px_10px_rgba(0,0,0,0.1)] hover:shadow-[0_4px_20px_rgba(0,0,0,0.15)] transition-all cursor-pointer">
            <div className="flex items-center justify-between mb-4">
              <Users className="w-8 h-8 text-primary" />
              <span className="text-2xl font-bold text-gray-900">0</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-700 mb-1">Users</h3>
            <p className="text-sm text-gray-500">Manage system users</p>
          </div>
        </Link>

        <Link href="/admin/agencies">
          <div className="bg-white p-6 rounded-[10px] shadow-[0_2px_10px_rgba(0,0,0,0.1)] hover:shadow-[0_4px_20px_rgba(0,0,0,0.15)] transition-all cursor-pointer">
            <div className="flex items-center justify-between mb-4">
              <Building2 className="w-8 h-8 text-primary" />
              <span className="text-2xl font-bold text-gray-900">6</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-700 mb-1">Agencies</h3>
            <p className="text-sm text-gray-500">Road agencies</p>
          </div>
        </Link>

        <Link href="/admin/regions">
          <div className="bg-white p-6 rounded-[10px] shadow-[0_2px_10px_rgba(0,0,0,0.1)] hover:shadow-[0_4px_20px_rgba(0,0,0,0.15)] transition-all cursor-pointer">
            <div className="flex items-center justify-between mb-4">
              <MapPin className="w-8 h-8 text-primary" />
              <span className="text-2xl font-bold text-gray-900">17</span>
            </div>
            <h3 className="text-lg font-semibold text-gray-700 mb-1">Regions</h3>
            <p className="text-sm text-gray-500">Geographic regions</p>
          </div>
        </Link>

        <div className="bg-white p-6 rounded-[10px] shadow-[0_2px_10px_rgba(0,0,0,0.1)]">
          <div className="flex items-center justify-between mb-4">
            <Shield className="w-8 h-8 text-primary" />
            <span className="text-2xl font-bold text-gray-900">1</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-700 mb-1">Super Admins</h3>
          <p className="text-sm text-gray-500">System administrators</p>
        </div>
      </div>

      {/* System Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-2">
          <ChartCard title="System Overview">
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <span className="text-gray-700 font-medium">Total Users</span>
                  <span className="text-2xl font-bold text-primary">0</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <span className="text-gray-700 font-medium">Active Agencies</span>
                  <span className="text-2xl font-bold text-primary">6</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <span className="text-gray-700 font-medium">Total Regions</span>
                  <span className="text-2xl font-bold text-primary">102</span>
                </div>
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <span className="text-gray-700 font-medium">System Status</span>
                  <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-semibold">
                    Operational
                  </span>
                </div>
              </div>
            </div>
          </ChartCard>
        </div>
        <div>
          <ChartCard title="Quick Actions">
            <div className="p-6 space-y-3">
              <Link href="/admin/users/create">
                <Button variant="primary" size="md" className="w-full" icon={<UserPlus className="w-4 h-4" />}>
                  Create User
                </Button>
              </Link>
              <Link href="/admin/agencies">
                <Button variant="secondary" size="md" className="w-full" icon={<Building2 className="w-4 h-4" />}>
                  Manage Agencies
                </Button>
              </Link>
              <Link href="/admin/settings">
                <Button variant="secondary" size="md" className="w-full" icon={<Settings className="w-4 h-4" />}>
                  System Settings
                </Button>
              </Link>
            </div>
          </ChartCard>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white p-6 rounded-[10px] shadow-[0_2px_10px_rgba(0,0,0,0.1)]">
        <h2 className="text-2xl font-semibold text-dark mb-6">Recent Activity</h2>
        <div>
          <ActivityItem
            type="complete"
            title="System Initialized"
            description="Sample data setup completed successfully"
            time="Just now"
            icon={<CheckCircle className="w-5 h-5" />}
          />
          <ActivityItem
            type="update"
            title="Super Admin Created"
            description="Super admin user account created for MRH"
            time="Just now"
            icon={<UserPlus className="w-5 h-5" />}
          />
          <ActivityItem
            type="update"
            title="Agencies Configured"
            description="6 road agencies have been set up in the system"
            time="Just now"
            icon={<Building2 className="w-5 h-5" />}
          />
        </div>
      </div>
    </PageLayout>
  )
}

