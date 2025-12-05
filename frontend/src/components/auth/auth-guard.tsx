'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/auth-store'
import { Loader2 } from 'lucide-react'

interface AuthGuardProps {
  children: React.ReactNode
}

// Public routes that don't require authentication
const PUBLIC_ROUTES = ['/', '/login']

export function AuthGuard({ children }: AuthGuardProps) {
  const pathname = usePathname()
  const router = useRouter()
  const { isAuthenticated, accessToken } = useAuthStore()
  const [isChecking, setIsChecking] = useState(true)

  useEffect(() => {
    const isPublicRoute = PUBLIC_ROUTES.includes(pathname)
    
    // Allow public routes
    if (isPublicRoute) {
      setIsChecking(false)
      return
    }

    // Check authentication
    if (!isAuthenticated || !accessToken) {
      router.push('/login')
      return
    }

    setIsChecking(false)
  }, [pathname, isAuthenticated, accessToken, router])

  // Show loading state while checking
  if (isChecking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    )
  }

  return <>{children}</>
}

