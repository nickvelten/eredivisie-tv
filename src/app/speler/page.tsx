import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { PageShell } from '@/components/PageShell'
import { fetchEredivisieDataHourly } from '@/lib/espn'
import { fetchAllPlayers } from '@/lib/players'
import { SITE_URL } from '@/lib/structured-data'
import { OG_DEFAULT_IMAGES } from '@/lib/og'
import { PlayerPosition } from '@/data/types'

export const revalidate = 3600

const title = 'Alle Eredivisie-spelers 2026/27: selecties per club | Eredivisie.tv'
const description = 'Alle spelers die dit seizoen in de Eredivisie speelden, per club en per linie, met een eigen pagina met statistieken en het programma.'

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: `${SITE_URL}/speler` },
  openGraph: { title, description, url: `${SITE_URL}/speler`, type: 'website', locale: 'nl_NL', siteName: 'Eredivisie.tv', images: OG_DEFAULT_IMAGES },
}

const ORDER: PlayerPosition[] = ['Keeper', 'Verdediger', 'Middenvelder', 'Aanvaller', 'Speler']

/** Hub for the player pages. Only players with minutes this season: the rest are noindex until their debut. */
export default async function SpelersPage() {
  const [data, players] = await Promise.all([fetchEredivisieDataHourly(), fetchAllPlayers()])
  const played = players.filter((p) => p.stats.appearances > 0)
  const clubs = [...data.clubs].sort((a, b) => a.name.localeCompare(b.name))

  return (
    <PageShell data={data} breadcrumbs={[{ label: 'Spelers', href: '/speler' }]}>
      <h1 className="pt-6 text-[2rem] font-extrabold leading-[1.05] text-foreground sm:text-5xl">Alle Eredivisie-spelers</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        {played.length} spelers kwamen dit seizoen in actie. Kies een speler voor doelpunten, assists, minuten en het programma, of{' '}
        <Link href="/vergelijk" className="font-semibold text-accent hover:underline">vergelijk twee spelers</Link>.
      </p>
      <nav aria-label="Clubs" className="mt-4 flex flex-wrap gap-x-3 gap-y-1 text-sm">
        {clubs.map((c) => (
          <a key={c.id} href={`#${c.slug}`} className="font-semibold text-muted hover:text-accent">{c.shortName}</a>
        ))}
      </nav>
      <div className="grid gap-4 py-8 md:grid-cols-2">
        {clubs.map((club) => {
          const squad = played
            .filter((p) => p.club.id === club.id)
            .sort((a, b) => ORDER.indexOf(a.position) - ORDER.indexOf(b.position) || b.stats.appearances - a.stats.appearances)
          if (squad.length === 0) return null
          return (
            <section key={club.id} id={club.slug} className="rounded-xl bg-card p-4 shadow-sm ring-1 ring-border">
              <h2 className="mb-3 flex items-center gap-2 text-xl font-extrabold text-foreground">
                <Image src={club.logo} alt="" width={24} height={24} className="h-6 w-6" />
                <Link href={`/club/${club.slug}`} className="hover:text-accent">{club.name}</Link>
              </h2>
              <ul className="columns-2 gap-4 text-sm">
                {squad.map((p) => (
                  <li key={p.id} className="break-inside-avoid py-0.5">
                    <Link href={`/speler/${p.slug}`} className="text-foreground hover:text-accent">{p.name}</Link>
                    <span className="ml-1 text-xs text-muted-light">{p.position === 'Speler' ? '' : p.position.slice(0, 3).toLowerCase()}</span>
                  </li>
                ))}
              </ul>
            </section>
          )
        })}
      </div>
    </PageShell>
  )
}
