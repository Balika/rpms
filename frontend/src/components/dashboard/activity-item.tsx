'use client'

import { ReactNode } from 'react'
import { clsx } from 'clsx'

interface ActivityItemProps {
  type: 'update' | 'complete' | 'alert'
  title: string
  description: string
  time: string
  icon: ReactNode
}

export function ActivityItem({ type, title, description, time, icon }: ActivityItemProps) {
  const bgColors = {
    update: 'bg-[#3498db]',
    complete: 'bg-[#27ae60]',
    alert: 'bg-[#f39c12]',
  }

  return (
    <div className="flex items-center gap-4 py-4 border-b border-gray-200 last:border-b-0">
      <div
        className={clsx(
          'w-10 h-10 rounded-full flex items-center justify-center text-white',
          bgColors[type]
        )}
      >
        {icon}
      </div>
      <div className="flex-1">
        <div className="font-semibold text-dark mb-1">{title}</div>
        <div className="text-sm text-gray-600 mb-1">{description}</div>
        <div className="text-xs text-gray-400">{time}</div>
      </div>
    </div>
  )
}

