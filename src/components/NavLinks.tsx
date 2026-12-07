'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useRef } from 'react'

export type NavItem = { label: string; href: string }

/** Page navigation with the active page highlighted; scrolls horizontally on small screens. */
export function NavLinks({ items }: { items: NavItem[] }) {
  const pathname = usePathname()
  const activeRef = useRef<HTMLAnchorElement>(null)

  // Keep the active item in view on narrow screens
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [pathname])

  return (
    <nav aria-label="Hoofdmenu" className="no-scrollbar flex min-w-0 flex-1 gap-0.5 overflow-x-auto [mask-image:linear-gradient(to_right,black_85%,transparent)] lg:[mask-image:none]">
      {items.map((item) => {
        const active = item.href === '/' ? pathname === '/' : pathname === item.href || pathname.startsWith(`${item.href}/`)
        return (
          <Link
            key={item.href}
            ref={active ? activeRef : undefined}
            href={item.href}
            aria-current={active ? 'page' : undefined}
            onClick={() => {
              // The current page again: Next.js does not navigate, so scroll up ourselves
              if (window.location.pathname === item.href) window.scrollTo({ top: 0, behavior: 'smooth' })
            }}
            className={`relative shrink-0 whitespace-nowrap px-3 py-2.5 text-sm transition-colors after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-t-sm after:transition-colors ${
              active
                ? 'font-semibold text-foreground after:bg-accent'
                : 'font-medium text-muted hover:text-foreground hover:after:bg-border'
            }`}
          >
            {item.label}
          </Link>
        )
      })}
    </nav>
  )
}
