import type { Metadata } from 'next'
import { OG_DEFAULT_IMAGES } from '@/lib/og'
import Link from 'next/link'
import { PageShell } from '@/components/PageShell'
import { Standings } from '@/components/Standings'
import { fetchEredivisieData, seasonOptions } from '@/lib/espn'
import { SeasonSwitch } from '@/components/SeasonSwitch'
import { StandTabs } from '@/components/StandTabs'
import { SITE_URL, lastResultDate, standingsStructuredData } from '@/lib/structured-data'
import { formatDutchDate, matchesAroundNow } from '@/lib/utils'
import { LiveStandings } from '@/components/LiveStandings'
import { languageAlternates } from '@/lib/i18n'

export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  const data = await fetchEredivisieData()
  const season = (data.standingsSeason)?.label ?? ''
  const [leader, second] = data.standings
  const current = data.standingsSeason?.isCurrent && leader && leader.played > 0
  const title = current
    ? `Eredivisie stand ${season}: ${leader.club.shortName} koploper met ${leader.points} punten | Eredivisie.tv`
    : `Eredivisie stand ${season}: actuele ranglijst | Eredivisie.tv`.replace('  ', ' ')
  const description = current && second
    ? `${leader.club.name} staat na ${leader.played} wedstrijden bovenaan met ${leader.points} punten, ${second.club.name} volgt met ${second.points}. De hele stand met doelsaldo, vorm, Europese plekken en degradatiezone.`
    : 'De actuele stand van de Eredivisie: punten, doelsaldo en vorm van alle 18 clubs, plus wie er Europees voetbal haalt en wie tegen degradatie vecht.'
  return {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/stand`, languages: languageAlternates('/stand', '/en/table') },
  openGraph: { title, description, url: `${SITE_URL}/stand`, type: 'website', locale: 'nl_NL', siteName: 'Eredivisie.tv', images: OG_DEFAULT_IMAGES },
  }
}

export default async function StandPage() {
  const options = await seasonOptions()
  const data = await fetchEredivisieData()
  const leader = data.standings[0]
  const runnerUp = data.standings[1]
  const updated = data.standingsSeason?.isCurrent ? lastResultDate(data.allMatches) : undefined
  return (
    <PageShell data={data} breadcrumbs={[{ label: 'Stand', href: '/stand' }]} sidebarOptions={{ hideStandings: true }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(standingsStructuredData(data.standings, `Eredivisie stand ${data.standingsSeason?.label ?? ''}`.trim(), `${SITE_URL}/stand`, updated)) }} />
      <SeasonSwitch options={options} active={options[0].year} basePath="/stand" />
      <StandTabs active="/stand" />
      <LiveStandings
        rows={data.standings.map((s) => ({ id: s.club.id, slug: s.club.slug, name: s.club.shortName, logo: s.club.logo, position: s.position, points: s.points, gf: s.goalsFor, ga: s.goalsAgainst, played: s.played }))}
        fixtures={matchesAroundNow(data.allMatches).map((m) => ({ id: m.id, homeId: m.homeTeam.id, awayId: m.awayTeam.id, status: m.status, score: m.score }))}
      />
      <Standings standings={data.standings} season={data.standingsSeason} title="Eredivisie stand" as="h1" />
      {leader && runnerUp && (
        <p className="-mt-4 pb-8 text-sm text-muted">
          <Link href={`/club/${leader.club.slug}`} className="font-semibold text-accent hover:underline">{leader.club.name}</Link> staat
          bovenaan met {leader.points} punten uit {leader.played} wedstrijden, {leader.points - runnerUp.points === 0 ? 'gelijk met' : `${leader.points - runnerUp.points} punt${leader.points - runnerUp.points === 1 ? '' : 'en'} voor`}{' '}
          <Link href={`/club/${runnerUp.club.slug}`} className="font-semibold text-accent hover:underline">{runnerUp.club.name}</Link>.
          Bekijk ook de <Link href="/topscorers" className="font-semibold text-accent hover:underline">topscorers</Link> en het{' '}
          <Link href="/programma" className="font-semibold text-accent hover:underline">programma</Link>.
          {updated && <> Bijgewerkt na de wedstrijden van {formatDutchDate(updated)}.</>}
        </p>
      )}
    </PageShell>
  )
}
