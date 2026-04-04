'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { FavoriteClubSelector } from './FavoriteClubSelector'

const navItems = [
  { label: 'Programma', href: '/programma' },
  { label: 'Uitslagen', href: '/uitslagen' },
  { label: 'Stand', href: '/stand' },
  { label: 'Topscorers', href: '/topscorers' },
  { label: 'Kijken', href: '/kijken' },
]

export function Header() {
  const pathname = usePathname()

  return (
    <header className="sticky top-0 z-50 bg-white shadow-sm">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4 sm:px-5 sm:py-5">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/eredivisie-logo.svg"
            alt="Eredivisie"
            width={52}
            height={52}
            className="h-10 w-10 sm:h-13 sm:w-13"
          />
          <span className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
            eredivisie<span className="text-accent">.tv</span>
          </span>
        </Link>
        <div className="hidden items-center gap-1 sm:flex">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`rounded-lg px-4 py-2.5 text-sm font-medium transition-colors ${
                pathname === item.href
                  ? 'bg-accent-light text-accent'
                  : 'text-muted hover:bg-accent-light hover:text-accent'
              }`}
            >
              {item.label}
            </Link>
          ))}
          <FavoriteClubSelector />
        </div>
      </div>
      {/* Mobile nav */}
      <nav className="flex border-t border-black/5 sm:hidden">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`flex-1 py-2.5 text-center text-xs font-medium transition-colors ${
              pathname === item.href ? 'text-accent' : 'text-muted hover:text-accent'
            }`}
          >
            {item.label}
          </Link>
        ))}
      </nav>
    </header>
  )
}
