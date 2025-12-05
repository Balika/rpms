'use client'

import { ReactNode } from 'react'
import { clsx } from 'clsx'

interface KPICardProps {
  title: string
  value: string
  change: string
  changeType?: 'positive' | 'negative'
  icon: ReactNode
  variant?: 'default' | 'success' | 'warning' | 'info'
}

export function KPICard({
  title,
  value,
  change,
  changeType = 'positive',
  icon,
  variant = 'default',
}: KPICardProps) {
  const borderColors = {
    default: 'border-l-primary',
    success: 'border-l-[#27ae60]',
    warning: 'border-l-[#f39c12]',
    info: 'border-l-[#3498db]',
  }

  const iconBgColors = {
    default: 'bg-primary',
    success: 'bg-[#27ae60]',
    warning: 'bg-[#f39c12]',
    info: 'bg-[#3498db]',
  }

  return (
    <div
      className={clsx(
        'bg-white p-6 rounded-[10px] shadow-[0_2px_10px_rgba(0,0,0,0.1)] border-l-4',
        borderColors[variant]
      )}
    >
      <div className="flex justify-between items-center mb-4">
        <div className="text-sm text-gray-600 uppercase font-semibold">{title}</div>
        <div
          className={clsx(
            'w-10 h-10 rounded-full flex items-center justify-center text-white text-xl',
            iconBgColors[variant]
          )}
        >
          {icon}
        </div>
      </div>
      <div className="text-[2.5rem] font-bold text-dark mb-2">{value}</div>
      <div
        className={clsx(
          'text-sm flex items-center gap-2',
          changeType === 'positive' ? 'text-[#27ae60]' : 'text-primary'
        )}
      >
        <span>↑</span>
        {change}
      </div>
    </div>
  )
}

