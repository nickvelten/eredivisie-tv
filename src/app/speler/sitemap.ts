import type { MetadataRoute } from 'next'
import { fetchEredivisieDataHourly } from '@/lib/espn'
import { fetchAllPlayers } from '@/lib/players'
import { SITE_URL } from '@/lib/structured-data'

// Built per request (from cached ESPN data). A revalidate here was not
// honoured: the sitemap stayed frozen at build time.
export const dynamic = 'force-dynamic'

/**
 * Player sitemap (/speler/sitemap.xml), separate so Search Console shows how
 * player pages get indexed. Only players who have played this season are
 * listed; the rest are noindex until their debut.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [players, { allMatches }] = await Promise.all([fetchAllPlayers(), fetchEredivisieDataHourly()])
  const lastResultFor = (clubId: string) =>
    allMatches
      .filter((m) => m.status === 'finished' && (m.homeTeam.id === clubId || m.awayTeam.id === clubId))
      .reduce<Date>((latest, m) => (new Date(m.date) > latest ? new Date(m.date) : latest), new Date(0))
  // Each player twice: Dutch and English, with hreflang alternates
  return players
    .filter((p) => p.stats.appearances > 0)
    .flatMap((p) => {
      const nl = `${SITE_URL}/speler/${p.slug}`
      const en = `${SITE_URL}/en/player/${p.slug}`
      const lastModified = lastResultFor(p.club.id)
      const alternates = { languages: { nl, en, 'x-default': nl } }
      return [
        { url: nl, lastModified, alternates },
        { url: en, lastModified, alternates },
      ]
    })
}
