import Link from 'next/link'
import { Club } from '@/data/types'
import { ThemeToggle } from './ThemeToggle'
import { ClubMenu } from './ClubMenu'
import { NavLinks, NavItem } from './NavLinks'
import { FavoriteClubLink } from './FavoriteClubLink'
import { HeaderOffset } from './HeaderOffset'
import { SearchBox } from './SearchBox'
import { LanguageSwitch } from './LanguageSwitch'

export const NAV_ITEMS: NavItem[] = [
  { label: 'Overzicht', href: '/' },
  { label: 'Op TV vandaag', href: '/eredivisie-op-tv-vandaag' },
  { label: 'Programma', href: '/programma' },
  { label: 'Uitslagen', href: '/uitslagen' },
  { label: 'Stand', href: '/stand' },
  { label: 'Topscorers', href: '/topscorers' },
  { label: 'Statistieken', href: '/statistieken' },
  { label: 'Clubs', href: '/clubs' },
  { label: 'Eerste divisie', href: '/eerste-divisie' },
  { label: 'Vrouwen', href: '/vrouwen-eredivisie' },
  { label: 'Beker', href: '/knvb-beker' },
]

/**
 * Two-row header: a coloured bar with brand and utilities (search, club
 * picker, theme) on top, page navigation below. The bar is brand red, or the
 * favourite club's colour once one is chosen (see --bar in globals.css).
 */
export function Header({ clubs = [] }: { clubs?: Club[] }) {
  return (
    <header className="site-header sticky top-0 z-50 border-b border-border shadow-sm">
      <div className="topbar">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2.5 sm:px-5 sm:py-3.5">
          <Link href="/" className="flex shrink-0 items-center gap-2.5 sm:gap-3" aria-label="Eredivisie.tv, naar de homepage">
            <span aria-hidden="true" className="brand-mark h-8 w-8 shrink-0 sm:h-11 sm:w-11" />
            <span className="whitespace-nowrap text-lg font-extrabold tracking-tight sm:text-2xl">
              eredivisie<span className="font-bold opacity-70">.tv</span>
            </span>
          </Link>
          <div className="flex min-w-0 items-center justify-end gap-0.5 sm:gap-1">
            <SearchBox />
            <ClubMenu clubs={clubs} />
            <ThemeToggle />
            <div className="ml-1 hidden sm:block">
              <LanguageSwitch />
            </div>
          </div>
        </div>
      </div>
      <div className="bg-card/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center gap-1 px-2 sm:px-3">
          <FavoriteClubLink />
          <NavLinks items={NAV_ITEMS} />
          {/* No room next to the brand on phones: the switch sits at the end of the menu row */}
          <div className="shrink-0 py-1.5 pl-1 sm:hidden">
            <LanguageSwitch />
          </div>
        </div>
      </div>
      <HeaderOffset />
    </header>
  )
}
