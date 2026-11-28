'use client'

import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useFavoriteClub } from '@/lib/favorite-club'

/**
 * Shortcut to the favourite club's page at the start of the nav row. Desktop
 * only and kept quiet: on phones the club already has its own tab below.
 */
export function FavoriteClubLink() {
  const { favorite } = useFavoriteClub()
  const pathname = usePathname()
  if (!favorite) return null
  const href = `/club/${favorite.slug}`
  const active = pathname === href

  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      title={`Naar de clubpagina van ${favorite.name}`}
      className={`mr-1 hidden shrink-0 items-center gap-2 whitespace-nowrap rounded-lg py-1.5 pl-1.5 pr-3 text-sm font-semibold transition-colors sm:inline-flex ${
        active ? 'bg-accent-light text-accent' : 'text-muted hover:bg-accent-light hover:text-accent'
      }`}
    >
      <Image src={favorite.logo} alt="" width={20} height={20} className="h-5 w-5 object-contain" />
      {favorite.shortName}
    </Link>
  )
}
