import type { Metadata } from 'next'
import { OG_DEFAULT_IMAGES } from '@/lib/og'
import { PageShell } from '@/components/PageShell'
import { RoundSchedule } from '@/components/RoundSchedule'
import { LeagueCalendarButtons } from '@/components/CalendarButtons'
import { fetchEredivisieData } from '@/lib/espn'
import { matchStructuredData, SITE_URL } from '@/lib/structured-data'
import { languageAlternates } from '@/lib/i18n'
import Link from 'next/link'
import { SEASON_MONTHS } from '@/lib/months'

export const revalidate = 300

const title = 'Eredivisie programma: alle wedstrijden en aftraptijden | Eredivisie.tv'
const description = 'Het complete Eredivisie-programma per speelronde: datum, aftraptijd, stadion en op welke ESPN-zender je elke wedstrijd live kijkt.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/programma`, languages: languageAlternates('/programma', '/en/fixtures') },
  openGraph: { title, description, url: `${SITE_URL}/programma`, type: 'website', locale: 'nl_NL', siteName: 'Eredivisie.tv', images: OG_DEFAULT_IMAGES },
}

export default async function ProgrammaPage() {
  const data = await fetchEredivisieData()
  const jsonLd = data.allMatches.filter((m) => m.status === 'scheduled').slice(0, 18).flatMap(matchStructuredData)
  return (
    <PageShell data={data} breadcrumbs={[{ label: 'Programma', href: '/programma' }]} sidebarOptions={{ hideUpcoming: true }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <h1 className="pt-6 text-[2rem] font-extrabold leading-[1.05] text-foreground sm:text-5xl">Eredivisie programma</h1>
      <div className="mt-4">
        <LeagueCalendarButtons />
      </div>
      <nav aria-label="Programma per maand" className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-sm">
        <span className="text-muted">Per maand:</span>
        {SEASON_MONTHS.map((m) => (
          <Link key={m.slug} href={`/programma/${m.slug}`} className="font-semibold capitalize text-accent hover:underline">{m.slug}</Link>
        ))}
      </nav>
      <RoundSchedule matchweeks={data.matchweeks} mode="upcoming" title="Eerstvolgende speelronde" showIndex />
    </PageShell>
  )
}
