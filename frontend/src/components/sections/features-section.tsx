'use client'

import { FeatureCard } from '@/components/ui/feature-card'
import {
  FolderKanban,
  TrendingUp,
  DollarSign,
  BarChart3,
  UserCog,
  Gauge,
} from 'lucide-react'

const features = [
  {
    title: 'Project Monitoring',
    description: 'Create, track, and manage road infrastructure projects with comprehensive project lifecycle management.',
    icon: <FolderKanban />,
    href: '/projects',
  },
  {
    title: 'Progress Tracking',
    description: 'Real-time progress monitoring with GPS-tagged media uploads and milestone tracking.',
    icon: <TrendingUp />,
    href: '/progress',
  },
  {
    title: 'Financial Monitoring',
    description: 'Comprehensive budget tracking, IPC Monitoring, and financial reporting with real-time insights.',
    icon: <DollarSign />,
    href: '/financial',
  },
  {
    title: 'Reporting & Analytics',
    description: 'Advanced reporting capabilities with interactive dashboards and strategic insights for decision makers.',
    icon: <BarChart3 />,
    href: '/reports',
  },
  {
    title: 'User Management',
    description: 'Hierarchical access control system for Field Staff, Regional Managers, Agency Admins, and Ministry Officials.',
    icon: <UserCog />,
    href: '/users',
  },
  {
    title: 'Executive Dashboard',
    description: 'Strategic oversight dashboard for Ministers and Chief Directors with key performance indicators and insights.',
    icon: <Gauge />,
    href: '/dashboard',
  },
]

export function FeaturesSection() {
  return (
    <section id="features" className="py-20 bg-white">
      <div className="container-rpms">
        <h2 className="text-4xl text-center mb-12 text-dark">System Features & Modules</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature) => (
            <FeatureCard
              key={feature.title}
              title={feature.title}
              description={feature.description}
              icon={feature.icon}
              href={feature.href}
            />
          ))}
        </div>
      </div>
    </section>
  )
}

