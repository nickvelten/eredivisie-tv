import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PageShell } from '@/components/PageShell'
import { MatchCard, MatchGrid } from '@/components/MatchCard'
import { Faq } from '@/components/Faq'
import { Match } from '@/data/types'
import { findTopper, Topper, TOPPERS } from '@/data/toppers'
import { duelSlug, fetchEredivisieData, fetchSeasonArchive, seasonLabel, seasonOptions } from '@/lib/espn'
import { OG_DEFAULT_IMAGES } from '@/lib/og'
import { FaqItem, matchStructuredData, SITE_URL } from '@/lib/structured-data'
import { formatDutchDate, formatTime } from '@/lib/utils'
import { WinactieBanner } from '@/components/WinactieBanner'

export const revalidate = 3600
export const dynamicParams = false

type Params = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return TOPPERS.map((t) => ({ slug: t.slug }))
}

const between = (topper: Topper) => (m: Match) => m.homeTeam.slug !== m.awayTeam.slug && topper.clubs.includes(m.homeTeam.slug) && topper.clubs.includes(m.awayTeam.slug)

async function load(topper: Topper) {
  const data = await fetchEredivisieData()
  const current = data.allMatches.filter(between(topper)).sort((a, b) => a.date.localeCompare(b.date))
  const archives = await Promise.all((await seasonOptions()).filter((o) => !o.isCurrent).map((o) => fetchSeasonArchive(o.year)))
  const history = archives
    .flatMap((a) => (a ? a.matchweeks.flatMap((w) => w.matches.map((m) => ({ ...m, season: a.year }))) : []))
    .filter(between(topper))
    .sort((a, b) => b.date.localeCompare(a.date))
  const inLeague = topper.clubs.filter((slug) => data.clubs.some((c) => c.slug === slug))
  return { data, current, history, inLeague }
}

function pairLabel(topper: Topper, data: Awaited<ReturnType<typeof load>>['data']): string {
  const names = topper.clubs.map((s) => data.clubs.find((c) => c.slug === s)?.name ?? s)
  return names.length === 2 ? `${names[0]} – ${names[1]}` : names.join(', ')
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const topper = findTopper((await params).slug)
  if (!topper) return {}
  const { data, current, inLeague } = await load(topper)
  const pair = pairLabel(topper, data)
  const next = current.find((m) => m.status !== 'finished')
  const title = `${topper.name} op TV: ${pair}, datum en zender | Eredivisie.tv`
  const description = next
    ? `${topper.name} ${next.homeTeam.shortName} – ${next.awayTeam.shortName} is op ${formatDutchDate(next.date)} om ${formatTime(next.date)}. Op welke zender, plus de uitslagen van de laatste jaren.`
    : `Wanneer is ${topper.name} (${pair}) en op welke zender? De wedstrijden van dit seizoen en de uitslagen van de laatste jaren.`
  const url = `${SITE_URL}/toppers/${topper.slug}`
  return {
    title,
    description,
    alternates: { canonical: url },
    // Without two clubs in the league there is no derby this season
    robots: inLeague.length < 2 ? { index: false, follow: true } : undefined,
    openGraph: { title, description, url, type: 'website', locale: 'nl_NL', siteName: 'Eredivisie.tv', images: OG_DEFAULT_IMAGES },
  }
}

export default async function TopperPage({ params }: Params) {
  const topper = findTopper((await params).slug)
  if (!topper) notFound()
  const { data, current, history, inLeague } = await load(topper)
  const upcoming = current.filter((m) => m.status !== 'finished')
  const playedNow = current.filter((m) => m.status === 'finished').reverse()
  const next = upcoming[0]
  const tv = next?.broadcasts.find((b) => b.type === 'tv')?.name ?? 'ESPN'
  const promoClub = next?.homeTeam ?? data.clubs.find((c) => c.slug === topper.clubs[0])

  // Head-to-head over the archive window, for two-club rivalries
  let record: { a: number; b: number; draws: number } | null = null
  if (topper.clubs.length === 2) {
    const [a] = topper.clubs
    record = { a: 0, b: 0, draws: 0 }
    for (const m of [...playedNow, ...history]) {
      if (!m.score) continue
      const diff = m.homeTeam.slug === a ? m.score.home - m.score.away : m.score.away - m.score.home
      if (diff > 0) record.a++
      else if (diff < 0) record.b++
      else record.draws++
    }
  }
  const clubName = (slug: string) => data.clubs.find((c) => c.slug === slug)?.shortName ?? history.flatMap((m) => [m.homeTeam, m.awayTeam]).find((c) => c.slug === slug)?.shortName ?? slug

  const faq: FaqItem[] = [
    {
      question: `Wanneer is ${topper.name}?`,
      answer: next
        ? `${next.homeTeam.name} – ${next.awayTeam.name} is op ${formatDutchDate(next.date)} om ${formatTime(next.date)}${next.venue ? ` in ${next.venue}` : ''}.`
        : inLeague.length < 2
          ? `Dit seizoen spelen niet alle clubs van ${topper.name} in de Eredivisie.`
          : `De volgende editie staat nog niet in het gepubliceerde programma van ESPN.`,
    },
    {
      question: `Op welke zender is ${topper.name} te zien?`,
      answer: next
        ? `${next.homeTeam.name} – ${next.awayTeam.name} is live te zien op ${tv}. Online kijk je via de ESPN Watch-app of de app van je provider. De zender is onze verwachting tot ESPN de indeling bekendmaakt.`
        : 'Alle Eredivisie-wedstrijden zijn live te zien bij ESPN, de grootste wedstrijd van een speelmoment meestal op ESPN 1.',
    },
  ]
  if (record) {
    const [a, b] = topper.clubs
    faq.push({
      question: `Wie wint ${topper.name} het vaakst?`,
      answer: `In de laatste ${history.length + playedNow.length} Eredivisie-ontmoetingen won ${clubName(a)} ${record.a} keer en ${clubName(b)} ${record.b} keer; ${record.draws} keer werd het gelijk.`,
    })
  }

  return (
    <PageShell data={data} breadcrumbs={[{ label: 'Toppers', href: '/toppers' }, { label: topper.name, href: `/toppers/${topper.slug}` }]} sidebarOptions={{ winactie: promoClub }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(upcoming.flatMap(matchStructuredData)) }} />
      <h1 className="pt-6 text-[2rem] font-extrabold leading-[1.05] text-foreground sm:text-5xl">{topper.name} op TV</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">{topper.intro}</p>
      {next && (
        <p className="mt-2 max-w-2xl text-sm font-semibold text-foreground">
          Volgende: {next.homeTeam.name} – {next.awayTeam.name}, {formatDutchDate(next.date)} om {formatTime(next.date)} op {tv}.
        </p>
      )}

      <div className="w-full pt-5 lg:hidden">
        <WinactieBanner club={promoClub} place="toppers" slim />
      </div>

      {upcoming.length > 0 && (
        <section className="w-full pt-8">
          <h2 className="mb-3 text-3xl font-extrabold leading-tight text-foreground">Komende wedstrijden</h2>
          <MatchGrid>
            {upcoming.map((m) => (
              <MatchCard key={m.id} match={m} showDate />
            ))}
          </MatchGrid>
        </section>
      )}

      {playedNow.length > 0 && (
        <section className="w-full pt-8">
          <h2 className="mb-3 text-3xl font-extrabold leading-tight text-foreground">Dit seizoen gespeeld</h2>
          <MatchGrid>
            {playedNow.map((m) => (
              <MatchCard key={m.id} match={m} showDate />
            ))}
          </MatchGrid>
        </section>
      )}

      {record && (record.a + record.b + record.draws > 0) && (
        <section className="w-full pt-8">
          <h2 className="mb-3 text-3xl font-extrabold leading-tight text-foreground">Onderling</h2>
          <div className="grid max-w-md grid-cols-3 rounded-xl bg-card text-center shadow-sm ring-1 ring-border">
            {[
              [clubName(topper.clubs[0]), record.a],
              ['Gelijk', record.draws],
              [clubName(topper.clubs[1]), record.b],
            ].map(([label, n]) => (
              <div key={String(label)} className="px-3 py-4">
                <p className="text-2xl font-extrabold tabular-nums text-foreground">{n}</p>
                <p className="text-xs font-semibold text-muted">{label}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {history.length > 0 && (
        <section className="w-full pt-8">
          <h2 className="mb-3 text-3xl font-extrabold leading-tight text-foreground">Uitslagen vorige seizoenen</h2>
          <ul className="divide-y divide-border rounded-xl bg-card shadow-sm ring-1 ring-border">
            {history.map((m) => (
              <li key={m.id} className="flex items-center justify-between gap-3 px-4 py-2.5 text-sm">
                <span className="w-16 shrink-0 text-xs font-semibold text-muted">{seasonLabel(m.season)}</span>
                <span className="min-w-0 flex-1 truncate font-semibold text-foreground">
                  {m.homeTeam.shortName} – {m.awayTeam.shortName}
                </span>
                <span className="shrink-0 font-extrabold tabular-nums text-foreground">
                  {m.score?.home ?? 0}–{m.score?.away ?? 0}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {topper.clubs.length === 2 && inLeague.length === 2 && (
        <p className="pt-6 text-sm text-muted">
          Meer over dit duel, met de vorm van beide clubs:{' '}
          <Link
            href={`/duel/${duelSlug(data.clubs.find((c) => c.slug === topper.clubs[0])!, data.clubs.find((c) => c.slug === topper.clubs[1])!)}`}
            className="font-semibold text-accent hover:underline"
          >
            {pairLabel(topper, data)}
          </Link>
          .
        </p>
      )}

      <nav aria-label="Toppers" className="flex flex-wrap gap-2 pt-8">
        {TOPPERS.filter((t) => t.slug !== topper.slug).map((t) => (
          <Link key={t.slug} href={`/toppers/${t.slug}`} className="rounded-full bg-card px-3 py-1.5 text-sm font-semibold text-foreground ring-1 ring-border hover:ring-accent/40">
            {t.name}
          </Link>
        ))}
      </nav>

      <Faq title="Veelgestelde vragen" items={faq} />
    </PageShell>
  )
}
