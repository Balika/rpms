'use client'

import { useEffect, useRef } from 'react'
import type { Chart } from 'chart.js/auto'

export function ProgressChart() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const chartInstanceRef = useRef<Chart | null>(null)

  useEffect(() => {
    if (!canvasRef.current) return

    // Dynamically import Chart.js only on client side
    import('chart.js/auto').then((ChartModule) => {
      const ctx = canvasRef.current?.getContext('2d')
      if (!ctx) return

      // Destroy existing chart if it exists
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy()
        chartInstanceRef.current = null
      }

      chartInstanceRef.current = new ChartModule.Chart(ctx, {
        type: 'line',
        data: {
          labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
          datasets: [
            {
              label: 'Projects Started',
              data: [45, 52, 38, 67, 89, 95],
              borderColor: '#e74c3c',
              backgroundColor: 'rgba(231, 76, 60, 0.1)',
              tension: 0.4,
            },
            {
              label: 'Projects Completed',
              data: [32, 45, 28, 56, 78, 85],
              borderColor: '#27ae60',
              backgroundColor: 'rgba(39, 174, 96, 0.1)',
              tension: 0.4,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'top',
            },
          },
          scales: {
            y: {
              beginAtZero: true,
            },
          },
        },
      })
    })

    // Cleanup function to destroy chart on unmount
    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy()
        chartInstanceRef.current = null
      }
    }
  }, [])

  return <canvas ref={canvasRef} />
}

