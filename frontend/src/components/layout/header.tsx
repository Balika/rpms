'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Menu, X, Route } from 'lucide-react'
import { clsx } from 'clsx'

interface HeaderProps {
  variant?: 'default' | 'dashboard'
  userInfo?: {
    name: string
    role: string
    initials?: string
  }
}

export function Header({ variant = 'default', userInfo }: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const navLinks = [
    { href: '#features', label: 'Features' },
    { href: '/dashboard', label: 'Dashboard' },
    { href: '#about', label: 'About' },
    { href: '#contact', label: 'Contact' },
  ]

  if (variant === 'dashboard') {
    return (
      <header className="fixed w-full top-0 z-50 bg-gradient-dark text-white shadow-[0_2px_10px_rgba(0,0,0,0.1)]">
        <div className="container-dashboard">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center text-2xl font-bold">
              <Route className="text-primary mr-2.5 w-6 h-6" />
              RPMS Executive Dashboard
            </div>
            {userInfo && (
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-semibold">
                  {userInfo.initials || userInfo.name.charAt(0)}
                </div>
                <div>
                  <div className="font-semibold">{userInfo.name}</div>
                  <div className="text-sm opacity-80">{userInfo.role}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>
    )
  }

  return (
    <header className="bg-white/95 backdrop-blur-md fixed w-full top-0 z-50 shadow-header">
      <nav className="container-rpms">
        <div className="flex justify-between items-center py-4">
          <Link href="/" className="flex items-center text-2xl font-bold text-dark">
            <Route className="text-primary mr-2.5 w-6 h-6" />
            RPMS Ghana
          </Link>
          <ul className="hidden md:flex gap-8 list-none">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-dark font-medium transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <button
            className="md:hidden flex flex-col gap-1.5 cursor-pointer"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle menu"
          >
            {isMobileMenuOpen ? (
              <X className="w-6 h-6 text-dark" />
            ) : (
              <Menu className="w-6 h-6 text-dark" />
            )}
          </button>
        </div>
        {isMobileMenuOpen && (
          <ul className="md:hidden flex flex-col gap-4 pb-4">
            {navLinks.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-dark font-medium transition-colors hover:text-primary"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </nav>
    </header>
  )
}

