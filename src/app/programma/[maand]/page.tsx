import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PageShell } from '@/components/PageShell'
import { MatchCard, MatchGrid } from '@/components/MatchCard'
import { Faq } from '@/components/Faq'
import { fetchMonthMatches, findSeasonMonth, SEASON_MONTHS } from '@/lib/months'
import { fetchSeasonYear } from '@/lib/espn'
import { OG_DEFAULT_IMAGES } from '@/lib/og'
import { FaqItem, matchStructuredData, SITE_URL } from '@/lib/structured-data'
import { formatDutchDate, formatTime, groupMatchesByDate, isUpcoming } from '@/lib/utils'

export const revalidate = 3600
export const dynamicParams = false

type Params = { params: Promise<{ maand: string }> }

export function generateStaticParams() {
  return SEASON_MONTHS.map((m) => ({ maand: m.slug }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const month = findSeasonMonth((await params).maand)
  if (!month) return {}
  const { year, matches } = await fetchMonthMatches(month)
  const label = `${month.slug} ${year}`
  const title = `Eredivisie programma ${label}: alle wedstrijden en zenders | Eredivisie.tv`
  const description = `Het Eredivisie-programma van ${label}: ${matches.length > 0 ? `${matches.length} wedstrijden` : 'alle wedstrijden'} met datum, aftraptijd en ESPN-zender, plus de uitslagen.`
  const url = `${SITE_URL}/programma/${month.slug}`
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: matches.length === 0 ? { index: false, follow: true } : undefined,
    openGraph: { title, description, url, type: 'website', locale: 'nl_NL', siteName: 'Eredivisie.tv', images: OG_DEFAULT_IMAGES },
  }
}

export default async function MonthPage({ params }: Params) {
  const month = findSeasonMonth((await params).maand)
  if (!month) notFound()
  const [{ data, year, matches }, seasonYear] = await Promise.all([fetchMonthMatches(month), fetchSeasonYear()])
  const label = `${month.slug} ${year}`
  const upcoming = matches.filter((m) => isUpcoming(m))
  const finished = matches.filter((m) => m.status === 'finished')
  const days = [...groupMatchesByDate(matches).entries()]
  const index = SEASON_MONTHS.findIndex((m) => m.slug === month.slug)
  const prev = SEASON_MONTHS[index - 1]
  const next = SEASON_MONTHS[index + 1]
  const first = upcoming[0]
  // Matches beyond the regular data window have no match page yet
  const known = new Set(data.allMatches.map((m) => m.id))

  const faq: FaqItem[] = [
    {
      question: `Hoeveel Eredivisie-wedstrijden zijn er in ${label}?`,
      answer:
        matches.length > 0
          ? `In ${label} staan ${matches.length} Eredivisie-wedstrijden op het programma${finished.length > 0 ? `, waarvan ${finished.length} al gespeeld` : ''}.`
          : `ESPN heeft het programma voor ${label} nog niet gepubliceerd.`,
    },
    {
      question: `Wat is de eerstvolgende Eredivisie-wedstrijd in ${month.slug}?`,
      answer: first
        ? `${first.homeTeam.name} – ${first.awayTeam.name} op ${formatDutchDate(first.date)} om ${formatTime(first.date)}.`
        : `Alle wedstrijden van ${label} zijn gespeeld.`,
    },
    {
      question: 'Op welke zender is de Eredivisie te zien?',
      answer: 'Alle Eredivisie-wedstrijden zijn live bij ESPN, verdeeld over ESPN 1 tot en met 4. De zender per wedstrijd is onze verwachting tot ESPN de indeling bekendmaakt, meestal kort voor de speelronde.',
    },
  ]

  return (
    <PageShell data={data} breadcrumbs={[{ label: 'Programma', href: '/programma' }, { label: label, href: `/programma/${month.slug}` }]} sidebarOptions={{ hideUpcoming: true }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(upcoming.slice(0, 18).flatMap(matchStructuredData)) }} />
      <nav aria-label="Maanden" className="flex flex-wrap gap-2 pt-4">
        {SEASON_MONTHS.map((m) => (
          <Link
            key={m.slug}
            href={`/programma/${m.slug}`}
            aria-current={m.slug === month.slug ? 'page' : undefined}
            className={`rounded-full px-3 py-1.5 text-sm font-semibold capitalize ring-1 ${m.slug === month.slug ? 'bg-accent text-white ring-accent' : 'bg-card text-foreground ring-border hover:ring-accent/40'}`}
          >
            {m.slug}
          </Link>
        ))}
      </nav>
      <h1 className="pt-4 text-[2rem] font-extrabold leading-[1.05] text-foreground sm:text-5xl">Eredivisie programma {label}</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Alle Eredivisie-wedstrijden van {label} (seizoen {seasonYear}/{String(seasonYear + 1).slice(2)}) met aftraptijd en zender. Voor de komende speelrondes, zie het{' '}
        <Link href="/programma" className="font-semibold text-accent hover:underline">programma per speelronde</Link>.
      </p>

      {matches.some((m) => !known.has(m.id)) && (
        <p className="mt-2 max-w-2xl text-xs text-muted">
          Verder dan zes weken vooruit zijn datum en aftraptijd voorlopig: de Eredivisie legt ze per periode definitief vast, en ESPN deelt de zenders kort voor de speelronde in.
        </p>
      )}
      {days.length === 0 ? (
        <p className="py-8 text-sm text-muted">ESPN heeft het programma voor {label} nog niet gepubliceerd.</p>
      ) : (
        days.map(([key, list]) => (
          <section key={key} className="w-full pt-8">
            <h2 className="mb-3 text-xs font-bold uppercase tracking-widest text-accent">{formatDutchDate(list[0].date)}</h2>
            <MatchGrid>
              {list.map((m) => (
                <MatchCard key={m.id} match={m} link={known.has(m.id)} label={known.has(m.id) ? undefined : 'Eredivisie'} />
              ))}
            </MatchGrid>
          </section>
        ))
      )}

      <nav aria-label="Vorige en volgende maand" className="flex justify-between gap-4 pt-8 text-sm font-semibold">
        {prev ? <Link href={`/programma/${prev.slug}`} className="text-accent hover:underline">← {prev.slug}</Link> : <span />}
        {next ? <Link href={`/programma/${next.slug}`} className="text-accent hover:underline">{next.slug} →</Link> : <span />}
      </nav>

      <Faq title="Veelgestelde vragen" items={faq} />
    </PageShell>
  )
}
