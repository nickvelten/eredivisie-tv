/**
 * Seizoenkaartwinnen.nl: the giveaway that runs on its own domain and, as a
 * fallback, under /winactie on eredivisie.tv. Shared by the page, the API and
 * the terms, so dates and the prize are stated the same everywhere.
 */

export const WINACTIE_DOMAIN = 'seizoenkaartwinnen.nl'
export const WINACTIE_URL = `https://${WINACTIE_DOMAIN}`

/** Storage key per round, so a next round starts with a clean slate. */
export const ACTIE_ID = 'winter-2026'

export const ACTIE = {
  title: 'Win een seizoenkaart van je club',
  season: '2027/2028',
  maxValue: 750,
  // Inclusive end: entries count until 23:59 Dutch time on this day
  start: '2026-11-28T00:00:00+01:00',
  end: '2027-01-31T23:59:59+01:00',
  startLabel: '28 november 2026',
  endLabel: '31 januari 2027',
  drawLabel: '7 februari 2027',
  minAge: 18,
  maxExtraChances: 10,
} as const

export const CONTACT = 'hey@nickvelten.nl'

export type WinactieClub = { slug: string; shortName: string; color?: string }

/** The 18 Eredivisie clubs, used when the live data is unavailable. */
export const FALLBACK_CLUBS: WinactieClub[] = [
  { slug: 'ajax', shortName: 'Ajax' },
  { slug: 'az', shortName: 'AZ' },
  { slug: 'excelsior', shortName: 'Excelsior' },
  { slug: 'feyenoord', shortName: 'Feyenoord' },
  { slug: 'fortuna', shortName: 'Fortuna Sittard' },
  { slug: 'go-ahead-eagles', shortName: 'Go Ahead Eagles' },
  { slug: 'fc-groningen', shortName: 'FC Groningen' },
  { slug: 'heerenveen', shortName: 'Heerenveen' },
  { slug: 'heracles', shortName: 'Heracles' },
  { slug: 'nac', shortName: 'NAC' },
  { slug: 'nec', shortName: 'NEC' },
  { slug: 'pec-zwolle', shortName: 'PEC Zwolle' },
  { slug: 'psv', shortName: 'PSV' },
  { slug: 'sparta', shortName: 'Sparta' },
  { slug: 'telstar', shortName: 'Telstar' },
  { slug: 'fc-twente', shortName: 'FC Twente' },
  { slug: 'fc-utrecht', shortName: 'FC Utrecht' },
  { slug: 'volendam', shortName: 'Volendam' },
]

export function actieOpen(now = Date.now()): boolean {
  return now >= Date.parse(ACTIE.start) && now <= Date.parse(ACTIE.end)
}
