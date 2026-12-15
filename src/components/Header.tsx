import Link from 'next/link'
import { Club } from '@/data/types'
import { ThemeToggle } from './ThemeToggle'
import { ClubMenu } from './ClubMenu'
import { NavLinks, NavItem } from './NavLinks'
import { HeaderOffset } from './HeaderOffset'
import { SearchBox } from './SearchBox'
import { CompetitionBar } from './CompetitionBar'

export const NAV_ITEMS: NavItem[] = [
  { label: 'Overzicht', href: '/' },
  { label: 'Op TV vandaag', href: '/eredivisie-op-tv-vandaag' },
  { label: 'Programma', href: '/programma' },
  { label: 'Uitslagen', href: '/uitslagen' },
  { label: 'Stand', href: '/stand' },
  { label: 'Topscorers', href: '/topscorers' },
  { label: 'Statistieken', href: '/statistieken' },
  { label: 'Clubs', href: '/clubs' },
]

/**
 * Competition strip on top (scrolls away), then the sticky header: a coloured
 * bar with brand + your club on the left and search/theme on the right, and
 * the Eredivisie page navigation below. The bar is brand red, or the
 * favourite club's colour once one is chosen (see --bar in globals.css).
 */
export function Header({ clubs = [], nav = NAV_ITEMS }: { clubs?: Club[]; nav?: NavItem[] }) {
  return (
    <>
      <CompetitionBar />
      <header className="site-header sticky top-0 z-50 border-b border-border shadow-sm">
        <div className="topbar">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-2.5 sm:px-5 sm:py-3.5">
            <div className="flex min-w-0 items-center gap-2 sm:gap-4">
              <Link href="/" className="flex shrink-0 items-center gap-2.5 sm:gap-3" aria-label="Eredivisie.tv, naar de homepage">
                <span aria-hidden="true" className="brand-mark h-8 w-8 shrink-0 sm:h-11 sm:w-11" />
                <span className="whitespace-nowrap text-lg font-extrabold tracking-tight sm:text-2xl">
                  eredivisie<span className="font-bold opacity-70">.tv</span>
                </span>
              </Link>
              <ClubMenu clubs={clubs} />
            </div>
            <div className="flex shrink-0 items-center justify-end gap-1 sm:gap-2">
              <SearchBox />
              <ThemeToggle />
            </div>
          </div>
        </div>
        <div className="bg-card/95 backdrop-blur-md">
          <div className="mx-auto flex max-w-7xl items-center px-2 sm:px-3">
            <NavLinks items={nav} />
          </div>
        </div>
        <HeaderOffset />
      </header>
    </>
  )
}
