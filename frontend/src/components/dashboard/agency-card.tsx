'use client'

import { clsx } from 'clsx'

interface AgencyCardProps {
  code: 'GHA' | 'DUR' | 'DFR'
  name: string
  stats: {
    projects: number
    onSchedule: string
    budgetUsed: string
    completed: number
  }
}

export function AgencyCard({ code, name, stats }: AgencyCardProps) {
  const bgColors = {
    GHA: 'bg-primary',
    DUR: 'bg-[#3498db]',
    DFR: 'bg-[#27ae60]',
  }

  return (
    <div className="border border-gray-200 rounded-lg p-6 transition-all hover:shadow-lg hover:-translate-y-0.5">
      <div className="flex items-center gap-4 mb-4">
        <div
          className={clsx(
            'w-12 h-12 rounded-full flex items-center justify-center text-white font-semibold text-xl',
            bgColors[code]
          )}
        >
          {code}
        </div>
        <div className="text-xl font-semibold text-dark">{name}</div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="text-center">
          <div className="text-2xl font-bold text-dark">{stats.projects}</div>
          <div className="text-sm text-gray-600">Projects</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-dark">{stats.onSchedule}</div>
          <div className="text-sm text-gray-600">On Schedule</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-dark">{stats.budgetUsed}</div>
          <div className="text-sm text-gray-600">Budget Used</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-dark">{stats.completed}</div>
          <div className="text-sm text-gray-600">Completed</div>
        </div>
      </div>
    </div>
  )
}

