'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { clsx } from 'clsx'

interface NavigationProps {
  links: Array<{ href: string; label: string }>
}

export function Navigation({ links }: NavigationProps) {
  const pathname = usePathname()
  const isDashboard = pathname?.startsWith('/dashboard')

  return (
    <nav
      className={clsx('fixed w-full z-40 bg-white py-4', {
        'top-[73px] shadow-[0_2px_10px_rgba(0,0,0,0.15)]': isDashboard,
        'top-[73px] shadow-[0_2px_5px_rgba(0,0,0,0.1)]': !isDashboard,
      })}
    >
      <div className={isDashboard ? 'container-dashboard' : 'container-rpms'}>
        <ul className="flex gap-8 list-none flex-wrap">
          {links.map((link) => {
            const isActive = pathname === link.href || pathname?.startsWith(link.href)
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className={clsx(
                    'text-text-secondary font-medium px-4 py-2 rounded-md transition-all duration-300',
                    {
                      'bg-primary text-white': isActive,
                      'hover:bg-primary hover:text-white': !isActive,
                    }
                  )}
                >
                  {link.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}

