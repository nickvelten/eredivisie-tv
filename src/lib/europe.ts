import { Club, EredivisieData, Match } from '@/data/types'
import { fetchEredivisieData, fetchEredivisieDataHourly, fetchEventsBetween, transformEvent } from '@/lib/espn'
import { sharedData } from '@/lib/shared-data'
import { isUpcoming } from '@/lib/utils'

// UEFA club competitions on ESPN. The qualifying rounds (July and August)
// are separate ESPN leagues.
export const EUROPE_COMPETITIONS = [
  { slug: 'champions-league', name: 'Champions League', leagues: ['uefa.champions_qual', 'uefa.champions'] },
  { slug: 'europa-league', name: 'Europa League', leagues: ['uefa.europa_qual', 'uefa.europa'] },
  { slug: 'conference-league', name: 'Conference League', leagues: ['uefa.europa.conf_qual', 'uefa.europa.conf'] },
] as const

export type EuropeCompetition = (typeof EUROPE_COMPETITIONS)[number]
export type EuropeMatch = Match & { competition: EuropeCompetition['slug'] }

/** Ziggo Sport holds the Dutch rights to all three UEFA club competitions (through 2030/31). */
export const EUROPE_BROADCASTER = 'Ziggo Sport'

const DAYS_AHEAD = 42

export function findEuropeCompetition(slug: string): EuropeCompetition | undefined {
  return EUROPE_COMPETITIONS.find((c) => c.slug === slug)
}

export function competitionName(slug: EuropeMatch['competition']): string {
  return findEuropeCompetition(slug)!.name
}

export type EuropeData = {
  data: EredivisieData
  /** Every match of the three competitions in the window: season start until six weeks ahead */
  all: EuropeMatch[]
  /** Only matches with an Eredivisie club */
  dutch: EuropeMatch[]
  /** Eredivisie clubs that play in Europe this season, in order of their first European match */
  clubs: Club[]
}

export function isDutchMatch(m: Match, clubIds: Set<string>): boolean {
  return clubIds.has(m.homeTeam.id) || clubIds.has(m.awayTeam.id)
}

/** European matches of this season. Eredivisie clubs keep the Eredivisie club object (name, slug, logo). */
export async function fetchEuropeData(): Promise<EuropeData> {
  const data = await fetchEredivisieData()
  return combine(data, await europeMatches(data.seasonYear))
}

/** The same, at most an hour old. */
export async function fetchEuropeDataHourly(): Promise<EuropeData> {
  const data = await fetchEredivisieDataHourly()
  return combine(data, await europeMatchesHourly(data.seasonYear))
}

const europeMatches = sharedData('europe', 300, loadEuropeMatches)
const europeMatchesHourly = sharedData('europe', 3600, loadEuropeMatches)

async function loadEuropeMatches(seasonYear: number): Promise<EuropeMatch[]> {
  const from = new Date(Date.UTC(seasonYear, 5, 15))
  const to = new Date()
  to.setUTCDate(to.getUTCDate() + DAYS_AHEAD)

  const perCompetition = await Promise.all(
    EUROPE_COMPETITIONS.map(async (c) => {
      const events = (await Promise.all(c.leagues.map((l) => fetchEventsBetween(from, to, l)))).flat()
      return events.map((e) => ({ ...transformEvent(e), competition: c.slug }) as EuropeMatch)
    })
  )

  const seen = new Set<string>()
  const all: EuropeMatch[] = []
  for (const m of perCompetition.flat()) {
    if (seen.has(m.id)) continue
    seen.add(m.id)
    all.push({
      ...m,
      round: undefined,
      odds: undefined,
      broadcasts: [
        { name: EUROPE_BROADCASTER, type: 'tv' },
        { name: 'Ziggo GO', type: 'online' },
      ],
    })
  }
  return all.sort((a, b) => a.date.localeCompare(b.date))
}

function combine(data: EredivisieData, matches: EuropeMatch[]): EuropeData {
  const byId = new Map(data.clubs.map((c) => [c.id, c]))
  const all = matches.map((m) => ({
    ...m,
    homeTeam: byId.get(m.homeTeam.id) ?? m.homeTeam,
    awayTeam: byId.get(m.awayTeam.id) ?? m.awayTeam,
  }))

  const ids = new Set(byId.keys())
  const dutch = all.filter((m) => isDutchMatch(m, ids))
  const clubs: Club[] = []
  for (const m of dutch) {
    for (const c of [m.homeTeam, m.awayTeam]) {
      if (ids.has(c.id) && !clubs.some((x) => x.id === c.id)) clubs.push(c)
    }
  }
  // Champions League clubs first, then Europa League, then Conference League
  const rank = (c: Club) => EUROPE_COMPETITIONS.findIndex((x) => x.slug === currentCompetitionOf(c, dutch)?.slug)
  clubs.sort((a, b) => rank(a) - rank(b))
  return { data, all, dutch, clubs }
}

/** The competition a club plays in most recently (after a drop from CL to EL, that is the EL). */
export function currentCompetitionOf(club: Club, matches: EuropeMatch[]): EuropeCompetition | undefined {
  const own = matches.filter((m) => m.homeTeam.id === club.id || m.awayTeam.id === club.id)
  const upcoming = own.find((m) => isUpcoming(m))
  const latest = upcoming ?? own[own.length - 1]
  return latest ? findEuropeCompetition(latest.competition) : undefined
}
