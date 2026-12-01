import { Match } from '@/data/types'
import { amsterdamDate, amsterdamDayFromToday, formatTime } from '@/lib/utils'

// Helpers for titles and descriptions that carry the concrete answer
// (date, opponent, time, channel) right in the search result.

/** "zo 6 dec" */
export function shortDay(dateStr: string): string {
  const parts = new Intl.DateTimeFormat('nl-NL', { timeZone: 'Europe/Amsterdam', weekday: 'short', day: 'numeric', month: 'short' }).formatToParts(new Date(dateStr))
  const get = (t: string) => (parts.find((p) => p.type === t)?.value ?? '').replace('.', '')
  return `${get('weekday')} ${get('day')} ${get('month')}`
}

/** "vandaag", "morgen" or "zo 6 dec" */
export function relativeDay(dateStr: string): string {
  const key = amsterdamDate(dateStr)
  if (key === amsterdamDayFromToday(0)) return 'vandaag'
  if (key === amsterdamDayFromToday(1)) return 'morgen'
  return shortDay(dateStr)
}

export function tvOf(m: Match): string {
  return m.broadcasts.find((b) => b.type === 'tv')?.name ?? 'ESPN'
}

/** "Feyenoord – Ajax 14:30 (ESPN 1), PSV – AZ 16:45 (ESPN 2)" for at most `max` matches */
export function matchSummary(matches: Match[], max = 3): string {
  const list = matches.slice(0, max).map((m) => `${m.homeTeam.shortName} – ${m.awayTeam.shortName} ${formatTime(m.date)} (${tvOf(m)})`)
  const rest = matches.length - max
  return list.join(', ') + (rest > 0 ? ` en ${rest} meer` : '')
}

export function countLabel(n: number): string {
  return n === 1 ? '1 wedstrijd' : `${n} wedstrijden`
}
