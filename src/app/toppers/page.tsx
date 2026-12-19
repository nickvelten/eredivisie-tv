import type { Metadata } from 'next'
import Link from 'next/link'
import { PageShell } from '@/components/PageShell'
import { TOPPERS } from '@/data/toppers'
import { fetchEredivisieDataHourly } from '@/lib/espn'
import { OG_DEFAULT_IMAGES } from '@/lib/og'
import { SITE_URL } from '@/lib/structured-data'
import { formatDutchDate, formatTime, isUpcoming } from '@/lib/utils'

export const revalidate = 3600

const title = 'Toppers en derby’s in de Eredivisie op TV: data en zenders | Eredivisie.tv'
const description = 'Wanneer zijn de Klassieker, De Topper en de derby’s van dit seizoen, en op welke ESPN-zender? Alle toppers van de Eredivisie op een rij.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/toppers` },
  openGraph: { title, description, url: `${SITE_URL}/toppers`, type: 'website', locale: 'nl_NL', siteName: 'Eredivisie.tv', images: OG_DEFAULT_IMAGES },
}

export default async function ToppersPage() {
  const data = await fetchEredivisieDataHourly()
  const rows = TOPPERS.map((t) => {
    const next = data.allMatches
      .filter((m) => isUpcoming(m) && m.homeTeam.slug !== m.awayTeam.slug && t.clubs.includes(m.homeTeam.slug) && t.clubs.includes(m.awayTeam.slug))
      .sort((a, b) => a.date.localeCompare(b.date))[0]
    const active = t.clubs.filter((s) => data.clubs.some((c) => c.slug === s)).length >= 2
    return { t, next, active }
  }).filter((r) => r.active || data.clubs.length === 0)

  return (
    <PageShell data={data} breadcrumbs={[{ label: 'Toppers', href: '/toppers' }]}>
      <h1 className="pt-6 text-[2rem] font-extrabold leading-[1.05] text-foreground sm:text-5xl">Toppers en derby’s op TV</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">De grote wedstrijden van het Eredivisie-seizoen, met de eerstvolgende datum en zender.</p>
      <ul className="mt-6 divide-y divide-border rounded-xl bg-card shadow-sm ring-1 ring-border">
        {rows.map(({ t, next }) => (
          <li key={t.slug}>
            <Link href={`/toppers/${t.slug}`} className="flex flex-col gap-0.5 px-4 py-3 hover:bg-accent-light sm:flex-row sm:items-center sm:justify-between">
              <span className="font-bold text-foreground">{t.name}</span>
              <span className="text-sm text-muted">
                {next
                  ? `${next.homeTeam.shortName} – ${next.awayTeam.shortName}, ${formatDutchDate(next.date)} ${formatTime(next.date)}, ${next.broadcasts.find((b) => b.type === 'tv')?.name ?? 'ESPN'}`
                  : 'Nog niet gepland'}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </PageShell>
  )
}
