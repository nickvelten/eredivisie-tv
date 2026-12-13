import Image from 'next/image'
import Link from 'next/link'
import { Match } from '@/data/types'
import { amsterdamDate, amsterdamDayFromToday, formatDutchDate, formatTime, weekendDays } from '@/lib/utils'
import { relativeDay, tvOf } from '@/lib/seo'

/**
 * The rest of the weekend (or speelronde) at a glance, right under the top of
 * the home page. Today's matches get the big cards below; this row makes sure
 * tomorrow's and Sunday's are visible without scrolling or clicking through.
 * Compact rows per day, so the whole weekend fits on one phone screen.
 */
export function WeekendStrip({ matches }: { matches: Match[] }) {
  const today = amsterdamDayFromToday(0)
  const sorted = [...matches].sort((a, b) => a.date.localeCompare(b.date))
  // The day the big block shows: today if there is play, otherwise the next match day
  const shown = sorted.find((m) => amsterdamDate(m.date) >= today && (amsterdamDate(m.date) === today || m.status === 'scheduled'))
  if (!shown) return null
  const shownDay = amsterdamDate(shown.date)
  const anchor = sorted.find((m) => amsterdamDate(m.date) >= today && m.status !== 'finished') ?? shown
  const later = sorted.filter((m) => amsterdamDate(m.date) > shownDay && m.status !== 'finished')
  // Same speelronde as the matches on top; without a round number, the next three days
  const lastDay = amsterdamDayFromToday(3)
  const rest = anchor.round ? later.filter((m) => m.round === anchor.round) : later.filter((m) => amsterdamDate(m.date) <= lastDay)
  if (rest.length === 0) return null

  const weekend = weekendDays()
  const inWeekend = rest.every((m) => weekend.includes(amsterdamDate(m.date)))
  const title = inWeekend ? 'Verder dit weekend' : anchor.round ? `Verder in speelronde ${anchor.round}` : 'Hierna'
  const href = inWeekend ? '/eredivisie-dit-weekend' : anchor.round ? `/speelronde/${anchor.round}` : '/programma'

  const days = [...new Set(rest.map((m) => amsterdamDate(m.date)))].map((day) => rest.filter((m) => amsterdamDate(m.date) === day))

  return (
    <nav aria-label={title} className="w-full pt-5 sm:pt-6">
      <div className="mb-2 flex items-baseline justify-between gap-3">
        <h2 className="text-xl font-extrabold leading-tight text-foreground">{title}</h2>
        <Link href={href} className="text-sm font-semibold text-accent hover:underline" data-event="weekend_click" data-event-label="alles">
          {inWeekend ? 'Hele weekend' : 'Hele ronde'}
        </Link>
      </div>
      <div className="overflow-hidden rounded-xl bg-card shadow-sm ring-1 ring-border">
        {days.map((list) => (
          <div key={list[0].id} className="border-b border-border last:border-b-0">
            <h3 className="px-4 pb-1 pt-2.5 text-sm font-bold text-foreground">
              <span className="inline-block first-letter:uppercase">{relativeDay(list[0].date)}</span>
              {relativeDay(list[0].date) === 'morgen' && <span className="font-normal text-muted"> · {formatDutchDate(list[0].date)}</span>}
            </h3>
            <ul className="pb-1.5 sm:grid sm:grid-cols-2 sm:gap-x-6">
              {list.map((m) => (
                <li key={m.id}>
                  <WeekendRow match={m} />
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </nav>
  )
}

function WeekendRow({ match }: { match: Match }) {
  return (
    <Link
      href={`/wedstrijd/${match.slug}`}
      data-event="weekend_click"
      data-event-label="wedstrijd"
      className="flex items-center gap-3 px-4 py-1.5 text-sm hover:bg-background"
    >
      <span className="w-10 shrink-0 font-semibold tabular-nums text-muted">{formatTime(match.date)}</span>
      <span className="flex min-w-0 flex-1 items-center gap-1.5 font-semibold text-foreground">
        <Image src={match.homeTeam.logo} alt="" width={16} height={16} className="hidden h-4 w-4 shrink-0 object-contain sm:block" />
        <span className="truncate">{match.homeTeam.shortName}</span>
        <span className="shrink-0 text-muted">–</span>
        <Image src={match.awayTeam.logo} alt="" width={16} height={16} className="hidden h-4 w-4 shrink-0 object-contain sm:block" />
        <span className="truncate">{match.awayTeam.shortName}</span>
      </span>
      <span className="shrink-0 text-xs text-muted">{tvOf(match)}</span>
    </Link>
  )
}
