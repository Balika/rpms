'use client'

import { Header } from './header'
import { Navigation } from './navigation'
import { Footer } from './footer'

interface NavLink {
  href: string
  label: string
}

interface UserInfo {
  name: string
  role: string
  initials: string
}

interface PageLayoutProps {
  children: React.ReactNode
  userInfo: UserInfo
  navLinks: NavLink[]
  title?: string
  description?: string
}

export function PageLayout({
  children,
  userInfo,
  navLinks,
  title,
  description,
}: PageLayoutProps) {
  return (
    <>
      <Header variant="dashboard" userInfo={userInfo} />
      <Navigation links={navLinks} />
      <main className="bg-gray-50 py-8 pt-[145px] min-h-screen">
        <div className="container-dashboard">
          {title && (
            <div className="mb-8">
              <h1 className="text-4xl font-bold text-dark mb-2">{title}</h1>
              {description && <p className="text-lg text-gray-600">{description}</p>}
            </div>
          )}
          {children}
        </div>
      </main>
      <Footer />
    </>
  )
}

