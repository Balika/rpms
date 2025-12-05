'use client'

import { Button } from '@/components/ui/button'
import { Gauge, Info } from 'lucide-react'

export function HeroSection() {
  return (
    <section className="pt-[120px] pb-20 text-center text-white bg-gradient-primary">
      <div className="container-rpms">
        <h1 className="text-5xl md:text-6xl font-bold mb-4 drop-shadow-lg">
          Road Projects (<span className="text-orange-400">Big Push</span>) Monitoring System
        </h1>
        <p className="text-xl md:text-2xl mb-8 opacity-90 max-w-3xl mx-auto">
          Comprehensive digital platform for managing Ghana&apos;s road infrastructure projects across GHA, DUR, and DFR
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Button href="/dashboard" variant="primary" icon={<Gauge className="w-5 h-5" />}>
            Executive Dashboard
          </Button>
          <Button href="#features" variant="secondary" icon={<Info className="w-5 h-5" />}>
            Learn More
          </Button>
        </div>
      </div>
    </section>
  )
}

