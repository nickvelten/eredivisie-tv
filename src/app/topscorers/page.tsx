import type { Metadata } from 'next'
import { OG_DEFAULT_IMAGES } from '@/lib/og'
import { PageShell } from '@/components/PageShell'
import { TopScorers } from '@/components/TopScorers'
import { fetchEredivisieDataHourly, seasonOptions } from '@/lib/espn'
import { SeasonSwitch } from '@/components/SeasonSwitch'
import { fetchAllPlayers } from '@/lib/players'
import { SITE_URL, lastResultDate, scorersStructuredData } from '@/lib/structured-data'
import { languageAlternates } from '@/lib/i18n'

export const revalidate = 3600

export async function generateMetadata(): Promise<Metadata> {
  const data = await fetchEredivisieDataHourly()
  const season = (data.leadersSeason)?.label ?? ''
  const top = data.topScorers[0]
  const title = top
    ? `Topscorers Eredivisie ${season}: ${top.name} aan kop met ${top.goals} goals | Eredivisie.tv`
    : `Topscorers Eredivisie ${season}: doelpunten en assists | Eredivisie.tv`.replace('  ', ' ')
  const description = top
    ? `Wie is de topscorer van de Eredivisie? ${top.name}${top.club ? ` (${top.club.shortName})` : ''} leidt met ${top.goals} doelpunten. De hele ranglijst met goals, assists en wedstrijden.`
    : 'Wie is de topscorer van de Eredivisie? De ranglijst met doelpunten en assists van dit seizoen, met club en aantal wedstrijden.'
  return {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/topscorers`, languages: languageAlternates('/topscorers', '/en/top-scorers') },
  openGraph: { title, description, url: `${SITE_URL}/topscorers`, type: 'website', locale: 'nl_NL', siteName: 'Eredivisie.tv', images: OG_DEFAULT_IMAGES },
  }
}

export default async function TopscorersPage() {
  const options = await seasonOptions()
  const [data, players] = await Promise.all([fetchEredivisieDataHourly(), fetchAllPlayers()])
  const playerSlugs = Object.fromEntries(players.map((p) => [p.id, p.slug]))
  return (
    <PageShell data={data} breadcrumbs={[{ label: 'Topscorers', href: '/topscorers' }]} sidebarOptions={{ hideScorers: true }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(scorersStructuredData(data.topScorers, playerSlugs, `${SITE_URL}/topscorers`, lastResultDate(data.allMatches))) }} />
      <SeasonSwitch options={options} active={options[0].year} basePath="/topscorers" />
      <TopScorers
        topScorers={data.topScorers}
        topAssisters={data.topAssisters}
        season={data.leadersSeason}
        playerSlugs={playerSlugs}
        title="Topscorers Eredivisie"
        as="h1"
      />
    </PageShell>
  )
}
