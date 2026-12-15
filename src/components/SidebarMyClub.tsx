'use client'

import Image from 'next/image'
import Link from 'next/link'
import { useFavoriteClub } from '@/lib/favorite-club'
import { formatShortDate, formatTime, formLetter } from '@/lib/utils'
import type { FormResult } from '@/data/types'

export type MyClubRow = { clubId: string; position: number; points: number; form?: FormResult[] }
export type MyClubMatch = {
  slug: string
  date: string
  homeId: string
  awayId: string
  home: { shortName: string; logo: string }
  away: { shortName: string; logo: string }
  tv?: string
}

/** Top of the sidebar once a favourite club is chosen: position, form and the next match, on every page. */
export function SidebarMyClub({ rows, matches }: { rows: MyClubRow[]; matches: MyClubMatch[] }) {
  const { favorite } = useFavoriteClub()
  if (!favorite) return null
  const row = rows.find((r) => r.clubId === favorite.id)
  const next = matches.find((m) => m.homeId === favorite.id || m.awayId === favorite.id)
  const home = next?.homeId === favorite.id
  const opp = next ? (home ? next.away : next.home) : undefined

  return (
    <section aria-label={`Mijn club: ${favorite.name}`} className="overflow-hidden rounded-xl bg-card shadow-sm ring-1 ring-border">
      <Link href={`/club/${favorite.slug}`} className="club-band flex items-center gap-3 px-4 py-3 transition-opacity hover:opacity-90">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white">
          <Image src={favorite.logo} alt="" width={28} height={28} className="h-6 w-6 object-contain" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-lg font-extrabold leading-tight">{favorite.name}</span>
          {row && (
            <span className="text-xs font-semibold opacity-80">
              {row.position}e · {row.points} punten
            </span>
          )}
        </span>
        {row?.form && row.form.length > 0 && (
          <span className="flex gap-0.5" aria-label="Vorm">
            {row.form.slice(-5).map((r, i) => (
              <span key={i} className="form-dot" data-r={r}>{formLetter(r)}</span>
            ))}
          </span>
        )}
      </Link>
      {next && opp && (
        <Link href={`/wedstrijd/${next.slug}`} className="flex items-center gap-3 px-4 py-3 text-xs transition-colors hover:bg-background">
          <span className="w-14 shrink-0 leading-tight text-muted">
            {formatShortDate(next.date)}
            <span className="block font-display text-base font-bold text-foreground">{formatTime(next.date)}</span>
          </span>
          <span className="flex min-w-0 flex-1 items-center gap-2 font-semibold text-foreground">
            <span className="text-muted">{home ? 'Thuis' : 'Uit'} tegen</span>
            <Image src={opp.logo} alt="" width={16} height={16} className="h-4 w-4 shrink-0" />
            <span className="truncate">{opp.shortName}</span>
          </span>
          {next.tv && <span className="shrink-0 font-bold text-foreground">{next.tv}</span>}
        </Link>
      )}
    </section>
  )
}
