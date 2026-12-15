'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LanguageSwitch } from './LanguageSwitch'
import { EnglishHint } from './EnglishHint'

// Each competition has its own marker colour, so you see at a glance where you are
const COMPETITIONS = [
  { label: 'Eredivisie', href: '/', color: '#ff2a3c' },
  { label: 'Eerste divisie', href: '/eerste-divisie', color: '#ff8a1f' },
  { label: 'Vrouwen', href: '/vrouwen-eredivisie', color: '#c77dff' },
  { label: 'KNVB Beker', href: '/knvb-beker', color: '#f2c94c' },
  { label: 'Europa', href: '/europees-voetbal', color: '#4c8dff' },
]

/**
 * Thin strip above the header to switch competition, so the main nav stays
 * about the Eredivisie itself. It scrolls away with the page; only the header
 * below it is sticky. Eredivisie is active on every page outside the others.
 */
export function CompetitionBar() {
  const pathname = usePathname() ?? '/'
  const other = COMPETITIONS.slice(1).find((c) => pathname === c.href || pathname.startsWith(`${c.href}/`))

  return (
    <div className="topbar comp-bar">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-2 sm:px-3">
        <nav aria-label="Competities" className="no-scrollbar flex min-w-0 flex-1 overflow-x-auto [mask-image:linear-gradient(to_right,black_85%,transparent)] sm:[mask-image:none]">
          {COMPETITIONS.map((c) => {
            const active = c.href === '/' ? !other : other?.href === c.href
            return (
              <Link
                key={c.href}
                href={c.href}
                aria-current={active ? 'page' : undefined}
                className={`relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-2.5 py-1.5 text-xs transition-colors ${
                  active ? 'font-bold text-foreground' : 'font-medium text-muted-light hover:text-foreground'
                }`}
              >
                <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full transition-opacity ${active ? '' : 'opacity-50'}`} style={{ background: c.color }} />
                {c.label}
                {active && <span aria-hidden="true" className="absolute inset-x-2.5 bottom-0 h-0.5 rounded-t-sm" style={{ background: c.color }} />}
              </Link>
            )
          })}
        </nav>
        <div className="shrink-0 py-1">
          <LanguageSwitch size="sm" />
        </div>
      </div>
      <EnglishHint />
    </div>
  )
}
