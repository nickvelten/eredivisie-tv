import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { PageShell } from '@/components/PageShell'
import { fetchEredivisieDataHourly, fetchStadiums } from '@/lib/espn'
import { SITE_URL } from '@/lib/structured-data'
import { OG_DEFAULT_IMAGES } from '@/lib/og'
import { formatShortDate, formatTime, isUpcoming } from '@/lib/utils'

export const revalidate = 3600

const title = 'Stadions van de Eredivisie: alle 18 stadions en wie er speelt | Eredivisie.tv'
const description = 'Alle stadions van de Eredivisie op een rij: waar elke club thuis speelt, in welke stad, en de eerstvolgende wedstrijd in elk stadion.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/stadion` },
  openGraph: { title, description, url: `${SITE_URL}/stadion`, type: 'website', locale: 'nl_NL', siteName: 'Eredivisie.tv', images: OG_DEFAULT_IMAGES },
}

/** Hub for the stadium pages: one row per Eredivisie stadium with its club and next match. */
export default async function StadionsPage() {
  const [stadiums, data] = await Promise.all([fetchStadiums(), fetchEredivisieDataHourly()])
  const ids = new Set(data.clubs.map((c) => c.id))
  const list = stadiums
    .filter((s) => s.clubs[0] && ids.has(s.clubs[0].id))
    .sort((a, b) => a.clubs[0].name.localeCompare(b.clubs[0].name))

  return (
    <PageShell data={data} breadcrumbs={[{ label: 'Stadions', href: '/stadion' }]}>
      <h1 className="pt-6 text-[2rem] font-extrabold leading-[1.05] text-foreground sm:text-5xl">Stadions van de Eredivisie</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">Waar elke Eredivisie-club thuis speelt, met de eerstvolgende wedstrijd in het stadion.</p>
      <ul className="grid gap-2 py-8 sm:grid-cols-2">
        {list.map((s) => {
          const club = s.clubs[0]
          const next = s.matches.filter((m) => isUpcoming(m)).sort((a, b) => a.date.localeCompare(b.date))[0]
          return (
            <li key={s.slug}>
              <Link href={`/stadion/${s.slug}`} className="flex items-center gap-3 rounded-xl bg-card p-3 shadow-sm ring-1 ring-border transition-colors hover:ring-accent/40">
                <Image src={club.logo} alt="" width={32} height={32} className="h-8 w-8 shrink-0 object-contain" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-bold text-foreground">{s.name}</span>
                  <span className="block truncate text-xs text-muted">
                    {club.name}{s.city ? `, ${s.city}` : ''}
                  </span>
                </span>
                {next && (
                  <span className="shrink-0 text-right text-[11px] leading-tight text-muted">
                    {formatShortDate(next.date)} {formatTime(next.date)}
                    <span className="block font-semibold text-foreground">
                      {next.homeTeam.shortName} – {next.awayTeam.shortName}
                    </span>
                  </span>
                )}
              </Link>
            </li>
          )
        })}
      </ul>
    </PageShell>
  )
}
