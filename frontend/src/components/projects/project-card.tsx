'use client'

import { Eye, Edit, Trash2, ChartLine, FileText, Download, Play } from 'lucide-react'
import type { Project } from '@/lib/api/projects'

interface ProjectCardProps {
  project: Project
  onView?: (project: Project) => void
  onEdit?: (project: Project) => void
  onDelete?: (project: Project) => void
  onProgress?: (project: Project) => void
  progressPercentage?: number
  agencyName?: string
  regionName?: string
  contractorName?: string
}

function getStatusConfig(status: string) {
  const configs: Record<string, { label: string; className: string }> = {
    planning: {
      label: 'Planning',
      className: 'bg-blue-100 text-blue-700',
    },
    construction: {
      label: 'Construction',
      className: 'bg-orange-100 text-orange-700',
    },
    completed: {
      label: 'Completed',
      className: 'bg-green-100 text-green-700',
    },
    suspended: {
      label: 'Suspended',
      className: 'bg-red-100 text-red-700',
    },
    tender: {
      label: 'Tender',
      className: 'bg-purple-100 text-purple-700',
    },
    abandoned: {
      label: 'Abandoned',
      className: 'bg-gray-100 text-gray-700',
    },
  }
  return configs[status.toLowerCase()] || { label: status, className: 'bg-gray-100 text-gray-700' }
}

function getPriorityConfig(priority: string) {
  const configs: Record<string, { label: string; className: string }> = {
    critical: {
      label: 'Critical',
      className: 'bg-red-100 text-red-700',
    },
    high: {
      label: 'High',
      className: 'bg-orange-100 text-orange-700',
    },
    medium: {
      label: 'Medium',
      className: 'bg-blue-100 text-blue-700',
    },
    low: {
      label: 'Low',
      className: 'bg-purple-100 text-purple-700',
    },
  }
  return configs[priority.toLowerCase()] || { label: priority, className: 'bg-gray-100 text-gray-700' }
}

function formatCurrency(amount: number | null | undefined): string {
  if (!amount) return 'N/A'
  return new Intl.NumberFormat('en-GH', {
    style: 'currency',
    currency: 'GHS',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatDuration(days: number | null | undefined): string {
  if (!days) return 'N/A'
  if (days < 30) return `${days} days`
  if (days < 365) return `${Math.round(days / 30)} months`
  return `${Math.round(days / 365)} years`
}

export function ProjectCard({
  project,
  onView,
  onEdit,
  onDelete,
  onProgress,
  progressPercentage = 0,
  agencyName = 'Unknown',
  regionName = 'Unknown',
  contractorName,
}: ProjectCardProps) {
  const statusConfig = getStatusConfig(project.status)
  const priorityConfig = getPriorityConfig(project.priority)

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden transition-all hover:shadow-lg hover:-translate-y-1">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">{project.name}</h3>
        <div className="text-sm text-gray-600 font-mono bg-gray-50 px-2 py-1 rounded inline-block mb-4">
          {project.project_code}
        </div>
        <div className="flex justify-between items-center">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase ${statusConfig.className}`}>
            {statusConfig.label}
          </span>
          <span className={`px-2 py-1 rounded text-xs font-semibold ${priorityConfig.className}`}>
            {priorityConfig.label}
          </span>
        </div>
      </div>

      {/* Body */}
      <div className="p-6">
        <p className="text-gray-600 mb-4 leading-relaxed">
          {project.description || 'No description available'}
        </p>

        {/* Details Grid */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="flex flex-col">
            <span className="text-xs text-gray-500 uppercase font-semibold mb-1">Agency</span>
            <span className="text-sm font-semibold text-gray-900">{agencyName}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-gray-500 uppercase font-semibold mb-1">Region</span>
            <span className="text-sm font-semibold text-gray-900">{regionName}</span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-gray-500 uppercase font-semibold mb-1">Budget</span>
            <span className="text-sm font-semibold text-gray-900">
              {formatCurrency(project.estimated_budget)}
            </span>
          </div>
          <div className="flex flex-col">
            <span className="text-xs text-gray-500 uppercase font-semibold mb-1">Duration</span>
            <span className="text-sm font-semibold text-gray-900">
              {formatDuration(project.estimated_duration_days)}
            </span>
          </div>
        </div>

        {/* Progress */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm text-gray-600">Progress</span>
            <span className="text-sm font-semibold text-gray-900">{Math.round(progressPercentage)}%</span>
          </div>
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-red-500 to-orange-500 rounded-full transition-all"
              style={{ width: `${Math.min(100, Math.max(0, progressPercentage))}%` }}
            />
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 p-4 bg-gray-50 border-t border-gray-200">
        {onView && (
          <button
            onClick={() => onView(project)}
            className="flex-1 px-4 py-2 border border-gray-300 bg-white rounded-lg text-sm font-medium text-gray-700 hover:bg-red-500 hover:text-white hover:border-red-500 transition-colors flex items-center justify-center gap-2"
          >
            <Eye className="w-4 h-4" />
            View
          </button>
        )}
        {onEdit && (
          <button
            onClick={() => onEdit(project)}
            className="flex-1 px-4 py-2 border border-gray-300 bg-white rounded-lg text-sm font-medium text-gray-700 hover:bg-red-500 hover:text-white hover:border-red-500 transition-colors flex items-center justify-center gap-2"
          >
            <Edit className="w-4 h-4" />
            Edit
          </button>
        )}
        {project.status === 'planning' && onProgress && (
          <button
            onClick={() => onProgress(project)}
            className="flex-1 px-4 py-2 border border-gray-300 bg-white rounded-lg text-sm font-medium text-gray-700 hover:bg-red-500 hover:text-white hover:border-red-500 transition-colors flex items-center justify-center gap-2"
          >
            <Play className="w-4 h-4" />
            Start
          </button>
        )}
        {project.status === 'construction' && onProgress && (
          <button
            onClick={() => onProgress(project)}
            className="flex-1 px-4 py-2 border border-gray-300 bg-white rounded-lg text-sm font-medium text-gray-700 hover:bg-red-500 hover:text-white hover:border-red-500 transition-colors flex items-center justify-center gap-2"
          >
            <ChartLine className="w-4 h-4" />
            Progress
          </button>
        )}
        {project.status === 'completed' && (
          <button
            className="flex-1 px-4 py-2 border border-gray-300 bg-white rounded-lg text-sm font-medium text-gray-700 hover:bg-red-500 hover:text-white hover:border-red-500 transition-colors flex items-center justify-center gap-2"
          >
            <FileText className="w-4 h-4" />
            Report
          </button>
        )}
      </div>
    </div>
  )
}

