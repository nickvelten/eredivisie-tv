import { isToday, formatDutchDate, isSameDay } from '@/lib/utils'
import { MatchCard } from './MatchCard'
import { Countdown } from './Countdown'
import { Match } from '@/data/types'

export function TodayHighlight({ matches }: { matches: Match[] }) {
  const todayMatches = matches.filter((m) => isToday(m.date))

  let displayMatches: Match[]
  let title: string
  let subtitle: string | null = null
  let countdownDate: string | null = null

  if (todayMatches.length > 0) {
    displayMatches = todayMatches
    title = 'Vandaag op TV'
    subtitle = `${todayMatches.length} wedstrijd${todayMatches.length > 1 ? 'en' : ''} vandaag`
    const nextLive = todayMatches.find((m) => m.status === 'scheduled')
    if (nextLive) countdownDate = nextLive.date
  } else {
    const upcoming = matches
      .filter((m) => m.status === 'scheduled')
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    if (upcoming.length > 0) {
      const nextDay = upcoming[0].date
      displayMatches = upcoming.filter((m) => isSameDay(m.date, nextDay))
      countdownDate = upcoming[0].date
    } else {
      displayMatches = []
    }
    title = displayMatches.length > 0 ? 'Eerstvolgende wedstrijden' : 'Geen wedstrijden gepland'
    if (displayMatches.length > 0) {
      subtitle = formatDutchDate(displayMatches[0].date)
    }
  }

  if (displayMatches.length === 0) return null

  return (
    <section className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="mb-5 flex items-center gap-3 flex-wrap">
        <h2 className="text-2xl font-extrabold text-foreground">{title}</h2>
        {subtitle && (
          <span className="rounded-full bg-accent-light px-3 py-0.5 text-xs font-semibold text-accent">
            {subtitle}
          </span>
        )}
        {countdownDate && <Countdown targetDate={countdownDate} />}
      </div>
      <div className="flex flex-col gap-3">
        {displayMatches.map((match) => (
          <MatchCard key={match.id} match={match} />
        ))}
      </div>
    </section>
  )
}
