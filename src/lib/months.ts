import { EredivisieData, Match } from '@/data/types'
import { fetchEredivisieDataHourly, fetchEventsBetween, transformEvent } from '@/lib/espn'
import { sharedData } from '@/lib/shared-data'

// Season months in Dutch, August to May
export const SEASON_MONTHS = [
  { slug: 'augustus', month: 7 },
  { slug: 'september', month: 8 },
  { slug: 'oktober', month: 9 },
  { slug: 'november', month: 10 },
  { slug: 'december', month: 11 },
  { slug: 'januari', month: 0 },
  { slug: 'februari', month: 1 },
  { slug: 'maart', month: 2 },
  { slug: 'april', month: 3 },
  { slug: 'mei', month: 4 },
] as const

export type SeasonMonth = (typeof SEASON_MONTHS)[number]

export function findSeasonMonth(slug: string): SeasonMonth | undefined {
  return SEASON_MONTHS.find((m) => m.slug === slug)
}

/** Calendar year of a season month: August to December in the first year, January to May in the second. */
export function monthYear(m: SeasonMonth, seasonYear: number): number {
  return m.month >= 6 ? seasonYear : seasonYear + 1
}

const monthMatches = sharedData('month', 3600, async (year: number, month: number) => {
  const events = await fetchEventsBetween(new Date(Date.UTC(year, month, 1)), new Date(Date.UTC(year, month + 1, 1) - 1))
  return events.map(transformEvent)
})

/**
 * Every Eredivisie match of a month of the current season. Matches inside the
 * regular data window keep their round and expected channel; later months
 * come straight from ESPN.
 */
export async function fetchMonthMatches(m: SeasonMonth): Promise<{ data: EredivisieData; year: number; matches: Match[] }> {
  const data = await fetchEredivisieDataHourly()
  const year = monthYear(m, data.seasonYear)
  const known = new Map(data.allMatches.map((x) => [x.id, x]))
  const matches = (await monthMatches(year, m.month)).map((x) => known.get(x.id) ?? x)
  // ESPN's month cut-off is UTC; keep only matches in the Amsterdam month
  const inMonth = matches.filter((x) => {
    const d = new Date(x.date)
    const local = new Date(d.toLocaleString('en-US', { timeZone: 'Europe/Amsterdam' }))
    return local.getMonth() === m.month
  })
  return { data, year, matches: inMonth.sort((a, b) => a.date.localeCompare(b.date)) }
}
