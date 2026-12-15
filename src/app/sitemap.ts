import type { MetadataRoute } from 'next'
import { duelSlug, fetchCompetition, fetchEredivisieData, fetchStadiums, seasonOptions } from '@/lib/espn'
import { SITE_URL } from '@/lib/structured-data'
import { CHANNELS } from '@/lib/channels'
import { GUIDES } from '@/data/guides'
import { enPathFor } from '@/lib/i18n'
import { EUROPE_COMPETITIONS, fetchEuropeData } from '@/lib/europe'
import { TOPPERS } from '@/data/toppers'
import { SEASON_MONTHS } from '@/lib/months'

// Main sitemap; players have their own at /speler/sitemap.xml.
// Built per request (from cached ESPN data). A revalidate here was not
// honoured: the sitemap stayed frozen at build time.
export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [{ clubs, allMatches, matchweeks }, stadiums, seasons, europe, kkd] = await Promise.all([fetchEredivisieData(), fetchStadiums(), seasonOptions(), fetchEuropeData(), fetchCompetition('ned.2')])
  const finished = allMatches.filter((m) => m.status === 'finished')
  // The date of the most recent result: when standings, scorers and club pages last changed
  const lastResult = finished.reduce<Date>((latest, m) => {
    const d = new Date(m.date)
    return d > latest ? d : latest
  }, new Date(0))
  const now = new Date()
  const latestFor = (clubId: string) =>
    finished
      .filter((m) => m.homeTeam.id === clubId || m.awayTeam.id === clubId)
      .reduce<Date>((latest, m) => (new Date(m.date) > latest ? new Date(m.date) : latest), lastResult)

  const duels = new Map<string, Date>()
  for (const m of allMatches) {
    const slug = duelSlug(m.homeTeam, m.awayTeam)
    const d = m.status === 'finished' ? new Date(m.date) : lastResult
    if (!duels.has(slug) || d > duels.get(slug)!) duels.set(slug, d)
  }

  const entries: MetadataRoute.Sitemap = [
    { url: SITE_URL, lastModified: now },
    { url: `${SITE_URL}/eredivisie-op-tv-vandaag`, lastModified: now },
    { url: `${SITE_URL}/programma`, lastModified: lastResult },
    { url: `${SITE_URL}/uitslagen`, lastModified: lastResult },
    { url: `${SITE_URL}/stand`, lastModified: lastResult },
    { url: `${SITE_URL}/topscorers`, lastModified: lastResult },
    { url: `${SITE_URL}/clubs`, lastModified: lastResult },
    { url: `${SITE_URL}/speler`, lastModified: lastResult },
    { url: `${SITE_URL}/stadion`, lastModified: lastResult },
    ...clubs.map((club) => ({ url: `${SITE_URL}/club/${club.slug}`, lastModified: latestFor(club.id) })),
    ...allMatches.map((match) => ({
      url: `${SITE_URL}/wedstrijd/${match.slug}`,
      lastModified: match.status === 'finished' ? new Date(match.date) : lastResult,
    })),
    ...[...duels].map(([slug, lastModified]) => ({ url: `${SITE_URL}/duel/${slug}`, lastModified })),
    { url: `${SITE_URL}/eredivisie-op-tv-morgen`, lastModified: now },
    { url: `${SITE_URL}/eredivisie-dit-weekend`, lastModified: now },
    { url: `${SITE_URL}/stand/thuis`, lastModified: lastResult },
    { url: `${SITE_URL}/stand/uit`, lastModified: lastResult },
    { url: `${SITE_URL}/stand/vorm`, lastModified: lastResult },
    { url: `${SITE_URL}/restprogramma`, lastModified: lastResult },
    { url: `${SITE_URL}/standcalculator`, lastModified: lastResult },
    ...CHANNELS.map((c) => ({ url: `${SITE_URL}/zender/${c.slug}`, lastModified: now })),
    { url: `${SITE_URL}/gids`, lastModified: lastResult },
    ...GUIDES.map((g) => ({ url: `${SITE_URL}/gids/${g.slug}`, lastModified: lastResult })),
    { url: `${SITE_URL}/statistieken`, lastModified: lastResult },
    { url: `${SITE_URL}/vergelijk`, lastModified: lastResult },
    { url: `${SITE_URL}/eerste-divisie`, lastModified: now },
    ...kkd.standings.map((s) => ({ url: `${SITE_URL}/eerste-divisie/${s.club.slug}`, lastModified: now })),
    { url: `${SITE_URL}/vrouwen-eredivisie`, lastModified: now },
    { url: `${SITE_URL}/knvb-beker`, lastModified: now },
    { url: `${SITE_URL}/widget-insluiten`, lastModified: lastResult },
    { url: `${SITE_URL}/europees-voetbal`, lastModified: now },
    ...EUROPE_COMPETITIONS.map((c) => ({ url: `${SITE_URL}/europees-voetbal/${c.slug}`, lastModified: now })),
    ...europe.clubs.map((c) => ({ url: `${SITE_URL}/europees-voetbal/${c.slug}`, lastModified: now })),
    { url: `${SITE_URL}/toppers`, lastModified: lastResult },
    ...TOPPERS.filter((t) => t.clubs.filter((s) => clubs.some((c) => c.slug === s)).length >= 2).map((t) => ({ url: `${SITE_URL}/toppers/${t.slug}`, lastModified: lastResult })),
    ...SEASON_MONTHS.map((m) => ({ url: `${SITE_URL}/programma/${m.slug}`, lastModified: lastResult })),
    ...matchweeks
      .filter((w) => w.round)
      .map((w) => ({
        url: `${SITE_URL}/speelronde/${w.round}`,
        lastModified: w.matches.every((m) => m.status === 'finished') ? new Date(w.matches[w.matches.length - 1].date) : lastResult,
      })),
    ...stadiums.map((s) => ({ url: `${SITE_URL}/stadion/${s.slug}`, lastModified: lastResult })),
    // Archived seasons no longer change
    ...seasons
      .filter((o) => !o.isCurrent)
      .flatMap((o) => ['stand', 'topscorers', 'uitslagen'].map((section) => ({ url: `${SITE_URL}/${section}/${o.slug}`, lastModified: new Date(Date.UTC(o.year + 1, 5, 1)) }))),
  ]

  // Pages with an English twin get hreflang alternates, and the English URL is listed too
  const english: MetadataRoute.Sitemap = []
  for (const entry of entries) {
    const path = entry.url.slice(SITE_URL.length) || '/'
    const en = enPathFor(path)
    if (!en) continue
    const languages = { nl: entry.url, en: `${SITE_URL}${en}`, 'x-default': entry.url }
    entry.alternates = { languages }
    english.push({ url: `${SITE_URL}${en}`, lastModified: entry.lastModified, alternates: { languages } })
  }
  return [...entries, ...english]
}
