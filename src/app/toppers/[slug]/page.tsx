import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PageShell } from '@/components/PageShell'
import { MatchCard, MatchGrid } from '@/components/MatchCard'
import { Faq } from '@/components/Faq'
import { Match } from '@/data/types'
import { findTopper, Topper, TOPPERS } from '@/data/toppers'
import { duelSlug, fetchEredivisieData, fetchSeasonYear, seasonLabel } from '@/lib/espn'
import { fetchArchivedMeetings, headToHeadRecord } from '@/lib/head-to-head'
import { ClubsHero } from '@/components/ClubsHero'
import { HeadToHead } from '@/components/HeadToHead'
import { OnwardStrip } from '@/components/OnwardStrip'
import { Club } from '@/data/types'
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
  const [archived, currentYear] = await Promise.all([fetchArchivedMeetings(topper.clubs.map((slug) => ({ id: '', slug }))), fetchSeasonYear()])
  const history = archived.filter(between(topper))
  const inLeague = topper.clubs.filter((slug) => data.clubs.some((c) => c.slug === slug))
  return { data, current, history, inLeague, currentYear }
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
    openGraph: { title, description, url, type: 'website', locale: 'nl_NL', siteName: 'Eredivisie.tv' },
  }
}

export default async function TopperPage({ params }: Params) {
  const topper = findTopper((await params).slug)
  if (!topper) notFound()
  const { data, current, history, inLeague, currentYear } = await load(topper)
  const upcoming = current.filter((m) => m.status !== 'finished')
  const playedNow = current.filter((m) => m.status === 'finished').reverse()
  const next = upcoming[0]
  const tv = next?.broadcasts.find((b) => b.type === 'tv')?.name ?? 'ESPN'
  const promoClub = next?.homeTeam ?? data.clubs.find((c) => c.slug === topper.clubs[0])

  // Head-to-head over the archive window, for two-club rivalries with both clubs known
  const pairClubs = topper.clubs.map((slug) => data.clubs.find((c) => c.slug === slug) ?? history.flatMap((m) => [m.homeTeam, m.awayTeam]).find((c) => c.slug === slug))
  const pair = topper.clubs.length === 2 && pairClubs[0] && pairClubs[1] ? (pairClubs as [Club, Club]) : null
  const meetings = [...playedNow, ...history]
  const record = pair ? headToHeadRecord(pair[0], meetings) : null
  const clubName = (slug: string) => data.clubs.find((c) => c.slug === slug)?.shortName ?? history.flatMap((m) => [m.homeTeam, m.awayTeam]).find((c) => c.slug === slug)?.shortName ?? slug

  // Clubs of this rivalry in the league now, in the rivalry's own order
  const heroClubs = topper.clubs.map((slug) => data.clubs.find((c) => c.slug === slug)).filter((c): c is Club => !!c)
  const noteFor = (club: Club) => {
    const s = data.standings.find((x) => x.club.id === club.id)
    return s ? `${s.position}e · ${s.points} pt` : undefined
  }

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
  if (record && record.played > 0) {
    const [a, b] = topper.clubs
    faq.push({
      question: `Wie wint ${topper.name} het vaakst?`,
      answer: `In de laatste ${record.played} Eredivisie-ontmoetingen won ${clubName(a)} ${record.aWins} keer en ${clubName(b)} ${record.bWins} keer; ${record.draws} keer werd het gelijk.`,
    })
  }

  return (
    <PageShell data={data} breadcrumbs={[{ label: 'Toppers', href: '/toppers' }, { label: topper.name, href: `/toppers/${topper.slug}` }]} sidebarOptions={{ winactie: promoClub }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(upcoming.flatMap(matchStructuredData)) }} />
      <h1 className="pt-6 text-[2rem] font-extrabold leading-[1.05] text-foreground sm:text-5xl">{topper.name} op TV</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">{topper.intro}</p>
      {heroClubs.length >= 2 && (
        <div className="w-full pt-5">
          <ClubsHero
            sides={heroClubs.map((club) => ({ club, note: noteFor(club) }))}
            centre={
              next ? (
                <>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">{heroClubs.length === 2 ? 'Volgende' : `Volgende: ${next.homeTeam.shortName} – ${next.awayTeam.shortName}`}</span>
                  <span className="mt-1 font-display text-4xl font-bold leading-none tabular-nums sm:text-5xl">{formatTime(next.date)}</span>
                  <span className="mt-1.5 text-xs font-semibold text-muted">{formatDutchDate(next.date)} · {tv}</span>
                </>
              ) : record && record.played > 0 ? (
                <>
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">Onderling</span>
                  <span className="mt-1 font-display text-4xl font-bold leading-none tabular-nums sm:text-5xl">
                    {record.aWins}<span className="mx-1.5 text-muted">·</span>{record.draws}<span className="mx-1.5 text-muted">·</span>{record.bWins}
                  </span>
                  <span className="mt-1.5 text-xs text-muted">winst · gelijk · winst</span>
                </>
              ) : undefined
            }
          />
        </div>
      )}
      {next && heroClubs.length < 2 && (
        <p className="mt-2 max-w-2xl text-sm font-semibold text-foreground">
          Volgende: {next.homeTeam.name} – {next.awayTeam.name}, {formatDutchDate(next.date)} om {formatTime(next.date)} op {tv}.
        </p>
      )}

      <OnwardStrip clubs={next ? [next.homeTeam, next.awayTeam] : []} data={data} round={next?.round} excludeIds={current.map((m) => m.id)} />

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

      {pair ? (
        <HeadToHead a={pair[0]} b={pair[1]} meetings={meetings} currentYear={currentYear} limit={20} />
      ) : (
        history.length > 0 && (
          <section className="w-full pt-8">
            <h2 className="mb-3 text-3xl font-extrabold leading-tight text-foreground">Uitslagen vorige seizoenen</h2>
            <ul className="divide-y divide-border rounded-xl bg-card shadow-sm ring-1 ring-border">
              {history.map((m) => {
                const home = m.score!.home > m.score!.away
                const away = m.score!.away > m.score!.home
                return (
                  <li key={m.id} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                    <span className="w-16 shrink-0 text-xs font-semibold text-muted">{seasonLabel(m.season!)}</span>
                    <span className={`min-w-0 flex-1 truncate text-right ${home ? 'font-extrabold text-foreground' : 'font-semibold text-muted'}`}>{m.homeTeam.shortName}</span>
                    <span className="shrink-0 font-display text-lg font-bold tabular-nums text-foreground">
                      <span className={home || !away ? '' : 'text-muted'}>{m.score!.home}</span>
                      <span className="mx-1 text-muted-light">–</span>
                      <span className={away || !home ? '' : 'text-muted'}>{m.score!.away}</span>
                    </span>
                    <span className={`min-w-0 flex-1 truncate ${away ? 'font-extrabold text-foreground' : 'font-semibold text-muted'}`}>{m.awayTeam.shortName}</span>
                  </li>
                )
              })}
            </ul>
          </section>
        )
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

      <nav aria-label="Toppers" className="pt-8 text-sm leading-relaxed text-muted">
        <span className="font-semibold text-foreground">Meer toppers en derby’s: </span>
        {TOPPERS.filter((t) => t.slug !== topper.slug).map((t, i) => (
          <span key={t.slug}>
            {i > 0 && ' · '}
            <Link href={`/toppers/${t.slug}`} className="font-semibold text-accent hover:underline">{t.name}</Link>
          </span>
        ))}
      </nav>

      <Faq title="Veelgestelde vragen" items={faq} />
    </PageShell>
  )
}
