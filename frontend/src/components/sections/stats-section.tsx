const stats = [
  { value: '3', label: 'Road Agencies' },
  { value: '10,000+', label: 'Concurrent Users' },
  { value: '99.9%', label: 'System Uptime' },
  { value: '50%', label: 'Reduction in Reporting Time' },
]

export function StatsSection() {
  return (
    <section className="py-20 bg-gradient-dark text-white">
      <div className="container-rpms">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map((stat) => (
            <div key={stat.label} className="stat-item">
              <h3 className="text-5xl font-bold mb-2 text-primary">{stat.value}</h3>
              <p className="text-lg opacity-90">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

