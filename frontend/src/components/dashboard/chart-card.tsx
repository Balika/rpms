'use client'

import { ReactNode, useState } from 'react'
import { clsx } from 'clsx'

interface ChartCardProps {
  title: string
  children: ReactNode
  actions?: Array<{ label: string; value: string }>
  onActionChange?: (value: string) => void
}

export function ChartCard({ title, children, actions, onActionChange }: ChartCardProps) {
  const [activeAction, setActiveAction] = useState(actions?.[0]?.value)

  function handleActionClick(value: string) {
    setActiveAction(value)
    onActionChange?.(value)
  }

  return (
    <div className="bg-white p-6 rounded-[10px] shadow-[0_2px_10px_rgba(0,0,0,0.1)]">
      <div className="flex justify-between items-center mb-6">
        <div className="text-xl font-semibold text-dark">{title}</div>
        {actions && (
          <div className="flex gap-2">
            {actions.map((action) => (
              <button
                key={action.value}
                onClick={() => handleActionClick(action.value)}
                className={clsx(
                  'px-4 py-2 border rounded-[5px] text-sm transition-all',
                  activeAction === action.value
                    ? 'bg-primary text-white border-primary'
                    : 'bg-white border-gray-300 hover:bg-primary hover:text-white hover:border-primary'
                )}
              >
                {action.label}
              </button>
            ))}
          </div>
        )}
      </div>
      <div className="relative h-[300px]">{children}</div>
    </div>
  )
}

