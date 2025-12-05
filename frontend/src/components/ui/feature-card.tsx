'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { useIntersectionObserver } from '@/hooks/use-intersection-observer'
import { clsx } from 'clsx'

interface FeatureCardProps {
  title: string
  description: string
  icon: React.ReactNode
  href: string
  onClick?: () => void
}

export function FeatureCard({ title, description, icon, href, onClick }: FeatureCardProps) {
  const { elementRef, hasIntersected } = useIntersectionObserver()

  return (
    <div
      ref={elementRef as React.RefObject<HTMLDivElement>}
      className={clsx(
        'bg-white p-8 rounded-2xl shadow-lg transition-all duration-[600ms] cursor-pointer border border-gray-100 hover:-translate-y-1 hover:shadow-xl',
        {
          'opacity-0 translate-y-5': !hasIntersected,
          'opacity-100 translate-y-0': hasIntersected,
        }
      )}
      onClick={onClick}
    >
      <div className="w-20 h-20 bg-gradient-primary rounded-full flex items-center justify-center mb-6 text-white">
        <div className="w-10 h-10">{icon}</div>
      </div>
      <h3 className="text-2xl mb-4 text-dark">{title}</h3>
      <p className="text-text-secondary mb-6">{description}</p>
      <Link
        href={href}
        className="text-primary font-semibold flex items-center gap-2 hover:text-primary-hover transition-colors"
      >
        Explore Module <ArrowRight className="w-4 h-4" />
      </Link>
    </div>
  )
}

