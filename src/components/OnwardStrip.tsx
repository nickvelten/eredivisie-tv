import Image from 'next/image'
import Link from 'next/link'
import { Club, EredivisieData, Match } from '@/data/types'
import { formatShortDate, formatTime } from '@/lib/utils'
import { onwardMatches } from './MatchOnward'

/**
 * A swipeable row of the next matches, right under the top of a match or duel
 * page on phones. Visitors from Google land on one match and leave; this puts
 * the next click within reach before they scroll. The full cards stay lower on
 * the page (MatchOnward).
 */
export function OnwardStrip({ clubs, data, round, excludeIds = [], title = 'Hierna' }: { clubs: Club[]; data: EredivisieData; round?: number; excludeIds?: string[]; title?: string }) {
  const { next, sameRound } = onwardMatches({ clubs, data, round, excludeIds })
  const matches = [...next, ...sameRound].slice(0, 8)
  if (matches.length === 0) return null
  return (
    <nav aria-label={title} className="w-full pt-5 lg:hidden">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <h2 className="text-sm font-bold text-foreground">{title}</h2>
        {round && (
          <Link href={`/speelronde/${round}`} className="text-xs font-semibold text-accent hover:underline" data-event="onward_click" data-event-label="speelronde">
            Speelronde {round}
          </Link>
        )}
      </div>
      <ul className="-mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
        {matches.map((m) => (
          <li key={m.id} className="snap-start">
            <StripCard match={m} />
          </li>
        ))}
      </ul>
    </nav>
  )
}

function StripCard({ match }: { match: Match }) {
  const live = match.status === 'live'
  return (
    <Link
      href={`/wedstrijd/${match.slug}`}
      data-event="onward_click"
      data-event-label="strip"
      className="flex w-36 flex-col gap-1.5 rounded-xl bg-card px-3 py-2.5 shadow-sm ring-1 ring-border hover:ring-accent/40"
    >
      <span className={`text-[11px] font-semibold ${live ? 'text-accent' : 'text-muted'}`}>
        {live ? `Live · ${match.clock ?? ''}` : `${formatShortDate(match.date)} · ${formatTime(match.date)}`}
      </span>
      {[match.homeTeam, match.awayTeam].map((club, i) => (
        <span key={club.id} className="flex items-center gap-2">
          <Image src={club.logo} alt="" width={18} height={18} className="h-[18px] w-[18px] shrink-0 object-contain" />
          <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">{club.shortName}</span>
          {live && match.score && <span className="font-display text-base font-bold tabular-nums text-foreground">{i === 0 ? match.score.home : match.score.away}</span>}
        </span>
      ))}
    </Link>
  )
}
