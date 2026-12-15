import Link from 'next/link'
import { Club, EredivisieData, Match } from '@/data/types'
import { MatchCard, MatchGrid } from './MatchCard'
import { isUpcoming } from '@/lib/utils'

const plays = (club: Club) => (m: Match) => m.homeTeam.id === club.id || m.awayTeam.id === club.id
const byDate = (a: Match, b: Match) => a.date.localeCompare(b.date)

/** The next match of each club (once when they meet) and the rest of the round. */
export function onwardMatches({ clubs, data, round, excludeIds = [] }: { clubs: Club[]; data: EredivisieData; round?: number; excludeIds?: string[] }) {
  const skip = new Set(excludeIds)
  const upcoming = data.allMatches.filter((m) => isUpcoming(m) && !skip.has(m.id)).sort(byDate)

  // One next match per club; when both clubs meet next, that match shows once
  const next: Match[] = []
  for (const club of clubs) {
    const m = upcoming.find(plays(club))
    if (m && !next.some((n) => n.id === m.id)) next.push(m)
  }

  const shown = new Set([...skip, ...next.map((m) => m.id)])
  const sameRound = round ? data.allMatches.filter((m) => m.round === round && !shown.has(m.id)).sort(byDate) : []
  return { next, sameRound }
}

/**
 * "Where next" below a match or duel page: the next match of each club and the
 * rest of the round, so a visitor from Google has somewhere to go after the
 * one match they searched for.
 */
export function MatchOnward({ clubs, data, round, excludeIds = [] }: { clubs: Club[]; data: EredivisieData; round?: number; excludeIds?: string[] }) {
  const { next, sameRound } = onwardMatches({ clubs, data, round, excludeIds })

  if (next.length === 0 && sameRound.length === 0) return null
  return (
    <>
      {next.length > 0 && (
        <section className="w-full py-8">
          <h2 className="mb-4 text-3xl font-extrabold leading-tight text-foreground">
            {clubs.length === 1 ? `Volgende wedstrijd van ${clubs[0].shortName}` : 'Volgende wedstrijden'}
          </h2>
          <MatchGrid>
            {next.map((m) => (
              <MatchCard key={m.id} match={m} showDate />
            ))}
          </MatchGrid>
        </section>
      )}
      {sameRound.length > 0 && (
        <section className="w-full py-8">
          <div className="mb-4 flex items-baseline justify-between gap-4">
            <h2 className="text-3xl font-extrabold leading-tight text-foreground">Ook in speelronde {round}</h2>
            <Link href={`/speelronde/${round}`} className="shrink-0 text-sm font-semibold text-accent hover:underline">
              Hele speelronde
            </Link>
          </div>
          <MatchGrid>
            {sameRound.map((m) => (
              <MatchCard key={m.id} match={m} showDate />
            ))}
          </MatchGrid>
          <p className="mt-4 text-sm text-muted">
            Bekijk ook de{' '}
            <Link href="/stand" className="font-semibold text-accent hover:underline">stand</Link>, de{' '}
            <Link href="/topscorers" className="font-semibold text-accent hover:underline">topscorers</Link> en het{' '}
            <Link href="/programma" className="font-semibold text-accent hover:underline">volledige programma</Link>.
          </p>
        </section>
      )}
    </>
  )
}
