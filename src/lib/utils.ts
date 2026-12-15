const TZ = 'Europe/Amsterdam'

export function formatDutchDate(dateStr: string): string {
  const date = new Date(dateStr)
  // Use Intl to get the correct day/date in Dutch timezone
  const parts = new Intl.DateTimeFormat('nl-NL', {
    timeZone: TZ,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).formatToParts(date)

  const weekday = parts.find((p) => p.type === 'weekday')?.value ?? ''
  const day = parts.find((p) => p.type === 'day')?.value ?? ''
  const month = parts.find((p) => p.type === 'month')?.value ?? ''

  return `${weekday} ${day} ${month}`
}

function shortDateParts(date: Date): { weekday: string; day: string; month: string } {
  const parts = new Intl.DateTimeFormat('nl-NL', {
    timeZone: TZ,
    weekday: 'short',
    day: 'numeric',
    month: 'long',
  }).formatToParts(date)
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  return { weekday: get('weekday').replace('.', ''), day: get('day'), month: get('month') }
}

// "vr 18 – zo 20 september", "vr 30 oktober – zo 1 november" or "di 15 september"
export function formatDateRange(startStr: string, endStr: string): string {
  const start = shortDateParts(new Date(startStr))
  const end = shortDateParts(new Date(endStr))
  if (start.day === end.day && start.month === end.month) {
    return `${start.weekday} ${start.day} ${start.month}`
  }
  if (start.month === end.month) {
    return `${start.weekday} ${start.day} – ${end.weekday} ${end.day} ${end.month}`
  }
  return `${start.weekday} ${start.day} ${start.month} – ${end.weekday} ${end.day} ${end.month}`
}

export function formatTime(dateStr: string): string {
  const date = new Date(dateStr)
  return date.toLocaleTimeString('nl-NL', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: TZ,
  })
}

export function groupMatchesByDate<T extends { date: string }>(matches: T[]): Map<string, T[]> {
  const groups = new Map<string, typeof matches>()
  for (const match of matches) {
    // Group by date in Dutch timezone
    const key = new Intl.DateTimeFormat('sv-SE', { timeZone: TZ }).format(new Date(match.date))
    const existing = groups.get(key) ?? []
    existing.push(match)
    groups.set(key, existing)
  }
  return groups
}

export function isSameDay(dateStr1: string, dateStr2: string): boolean {
  const fmt = new Intl.DateTimeFormat('sv-SE', { timeZone: TZ })
  return fmt.format(new Date(dateStr1)) === fmt.format(new Date(dateStr2))
}

export function isToday(dateStr: string): boolean {
  const matchDate = new Intl.DateTimeFormat('sv-SE', { timeZone: TZ }).format(new Date(dateStr))
  const today = new Intl.DateTimeFormat('sv-SE', { timeZone: TZ }).format(new Date())
  return matchDate === today
}

// "za 21 nov"
export function formatShortDate(dateStr: string): string {
  const parts = new Intl.DateTimeFormat('nl-NL', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' }).formatToParts(new Date(dateStr))
  const get = (type: string) => (parts.find((p) => p.type === type)?.value ?? '').replace('.', '')
  return `${get('weekday')} ${get('day')} ${get('month')}`
}

// "2026-11-21", the calendar date in Amsterdam
export function amsterdamDate(dateStr: string): string {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: TZ }).format(new Date(dateStr))
}

/** Matches kicking off within 36 hours of now (either side): candidates for live updates. */
export function matchesAroundNow<T extends { date: string }>(matches: T[], hours = 36): T[] {
  const now = Date.now()
  return matches.filter((m) => Math.abs(new Date(m.date).getTime() - now) < hours * 3600_000)
}

/** Amsterdam calendar date (yyyy-mm-dd) `offset` days from today. */
export function amsterdamDayFromToday(offset: number): string {
  const d = new Date(Date.now() + offset * 86_400_000)
  return new Intl.DateTimeFormat('sv-SE', { timeZone: TZ }).format(d)
}

/** Amsterdam dates of this weekend (Fri to Sun), or the next one from Monday on. */
export function weekendDays(): string[] {
  const weekday = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', weekday: 'short' }).format(new Date())
  const index = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(weekday)
  const toFriday = index <= 4 ? 4 - index : -(index - 4)
  return [0, 1, 2].map((i) => amsterdamDayFromToday(toFriday + i))
}

/** Dutch letter for a form result: W(inst), G(elijk), V(erlies). */
export function formLetter(r: 'W' | 'D' | 'L'): string {
  return r === 'W' ? 'W' : r === 'D' ? 'G' : 'V'
}

/** Still to be played (or being played): not finished and not postponed. */
export function isUpcoming(m: { status: 'scheduled' | 'live' | 'finished' | 'postponed' }): boolean {
  return m.status === 'scheduled' || m.status === 'live'
}
