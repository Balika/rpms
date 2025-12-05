interface StatItemProps {
  value: string
  label: string
}

export function StatItem({ value, label }: StatItemProps) {
  return (
    <div className="text-center">
      <h3 className="text-5xl font-bold mb-2 text-primary">{value}</h3>
      <p className="text-lg opacity-90">{label}</p>
    </div>
  )
}

