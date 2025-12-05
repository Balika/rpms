'use client'

import { PageLayout } from '@/components/layout/page-layout'
import { KPICard } from '@/components/dashboard/kpi-card'
import { ChartCard } from '@/components/dashboard/chart-card'
import { AgencyCard } from '@/components/dashboard/agency-card'
import { ActivityItem } from '@/components/dashboard/activity-item'
import { ProgressChart } from '@/components/dashboard/progress-chart'
import { BudgetChart } from '@/components/dashboard/budget-chart'
import {
  FolderKanban,
  CheckCircle,
  Wrench,
  DollarSign,
  RefreshCw,
  Check,
  AlertTriangle,
  FileText,
} from 'lucide-react'

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/dashboard', label: 'Dashboard' },
  { href: '/projects', label: 'Projects' },
  { href: '/financial', label: 'Financial' },
  { href: '/reports', label: 'Reports' },
  { href: '/users', label: 'Users' },
]

export default function DashboardPage() {
  return (
    <PageLayout
      userInfo={{
        name: 'Hon. Minister',
        role: 'Ministry of Roads & Highways',
        initials: 'MD',
      }}
      navLinks={navLinks}
      title="Executive Dashboard"
      description="Strategic overview of Ghana's road infrastructure development across all agencies"
    >
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KPICard
          title="Total Projects"
          value="1,247"
          change="+12% from last quarter"
          changeType="positive"
          icon={<FolderKanban className="w-5 h-5" />}
          variant="success"
        />
        <KPICard
          title="Completed Projects"
          value="342"
          change="+8% completion rate"
          changeType="positive"
          icon={<CheckCircle className="w-5 h-5" />}
          variant="success"
        />
        <KPICard
          title="In Progress"
          value="756"
          change="65% on schedule"
          changeType="positive"
          icon={<Wrench className="w-5 h-5" />}
          variant="warning"
        />
        <KPICard
          title="Budget Utilization"
          value="₵2.4B"
          change="78% of allocated budget"
          changeType="positive"
          icon={<DollarSign className="w-5 h-5" />}
          variant="info"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        <div className="lg:col-span-2">
          <ChartCard
            title="Project Progress Overview"
            actions={[
              { label: 'Monthly', value: 'monthly' },
              { label: 'Quarterly', value: 'quarterly' },
              { label: 'Yearly', value: 'yearly' },
            ]}
          >
            <ProgressChart />
          </ChartCard>
        </div>
        <div>
          <ChartCard title="Budget Distribution">
            <BudgetChart />
          </ChartCard>
        </div>
      </div>

      {/* Agency Performance */}
      <div className="bg-white p-6 rounded-[10px] shadow-[0_2px_10px_rgba(0,0,0,0.1)] mb-8">
        <h2 className="text-2xl font-semibold text-dark mb-6">Agency Performance Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <AgencyCard
            code="GHA"
            name="Ghana Highway Authority"
            stats={{
              projects: 487,
              onSchedule: '89%',
              budgetUsed: '₵1.2B',
              completed: 156,
            }}
          />
          <AgencyCard
            code="DUR"
            name="Department of Urban Roads"
            stats={{
              projects: 423,
              onSchedule: '76%',
              budgetUsed: '₵890M',
              completed: 134,
            }}
          />
          <AgencyCard
            code="DFR"
            name="Department of Feeder Roads"
            stats={{
              projects: 337,
              onSchedule: '82%',
              budgetUsed: '₵310M',
              completed: 52,
            }}
          />
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white p-6 rounded-[10px] shadow-[0_2px_10px_rgba(0,0,0,0.1)]">
        <h2 className="text-2xl font-semibold text-dark mb-6">Recent Activity & Alerts</h2>
        <div>
          <ActivityItem
            type="update"
            title="Accra-Tema Highway Progress Update"
            description="Project GHA-2024-001 reached 65% completion ahead of schedule"
            time="2 hours ago"
            icon={<RefreshCw className="w-5 h-5" />}
          />
          <ActivityItem
            type="complete"
            title="Kumasi Ring Road Phase 1 Completed"
            description="DUR project DUR-2024-045 successfully completed 2 weeks early"
            time="4 hours ago"
            icon={<Check className="w-5 h-5" />}
          />
          <ActivityItem
            type="alert"
            title="Budget Alert - Northern Region"
            description="DFR project DFR-2024-089 approaching 90% budget utilization"
            time="6 hours ago"
            icon={<AlertTriangle className="w-5 h-5" />}
          />
          <ActivityItem
            type="update"
            title="IPC Approval Required"
            description="5 Interim Payment Certificates pending approval across agencies"
            time="8 hours ago"
            icon={<FileText className="w-5 h-5" />}
          />
        </div>
      </div>
    </PageLayout>
  )
}

