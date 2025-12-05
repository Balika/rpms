'use client'

import { useEffect, useRef } from 'react'

export function BudgetChart() {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!canvasRef.current) return

    // Dynamically import Chart.js only on client side
    import('chart.js/auto').then((Chart) => {
      const ctx = canvasRef.current?.getContext('2d')
      if (!ctx) return

      new Chart.Chart(ctx, {
        type: 'doughnut',
        data: {
          labels: ['GHA', 'DUR', 'DFR'],
          datasets: [
            {
              data: [1200000000, 890000000, 310000000],
              backgroundColor: ['#e74c3c', '#3498db', '#27ae60'],
              borderWidth: 0,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom',
            },
          },
        },
      })
    })
  }, [])

  return <canvas ref={canvasRef} />
}

