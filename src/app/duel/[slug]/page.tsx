import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { fetchSeasonYear, findDuel } from '@/lib/espn'
import { PageShell } from '@/components/PageShell'
import { MatchCard, MatchGrid } from '@/components/MatchCard'
import { Faq } from '@/components/Faq'
import { FaqItem, matchStructuredData, SITE_URL } from '@/lib/structured-data'
import { formatDutchDate, formatTime } from '@/lib/utils'
import { WinactieBanner } from '@/components/WinactieBanner'
import { MatchOnward } from '@/components/MatchOnward'
import { OnwardStrip } from '@/components/OnwardStrip'
import { ClubsHero } from '@/components/ClubsHero'
import { HeadToHead } from '@/components/HeadToHead'
import { fetchArchivedMeetings, headToHeadRecord } from '@/lib/head-to-head'
import { languageAlternates } from '@/lib/i18n'
import { TOPPERS } from '@/data/toppers'
import { Club, EredivisieData, Match } from '@/data/types'

type Params = { params: Promise<{ slug: string }> }

export const revalidate = 3600

// Rendered on first visit, then cached (ISR); hundreds of pages, so not at build time
export async function generateStaticParams() {
  return []
}

const between = (a: Club, b: Club) => (m: Match) =>
  (m.homeTeam.id === a.id && m.awayTeam.id === b.id) || (m.homeTeam.id === b.id && m.awayTeam.id === a.id)

async function load(slug: string) {
  const result = await findDuel(slug)
  if (!result) return null
  const { clubs: [a, b], data } = result
  const [archived, currentYear] = await Promise.all([fetchArchivedMeetings([a, b]), fetchSeasonYear()])
  const meetings = data.allMatches.filter(between(a, b)).sort((x, y) => x.date.localeCompare(y.date))
  const next = meetings.find((m) => m.status !== 'finished')
  const played = meetings.filter((m) => m.status === 'finished' && m.score)
  // Newest first: this season's results, then the archive
  const history = [...[...played].reverse(), ...archived]
  return { a, b, data, meetings, next, played, history, currentYear }
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const duel = await load(slug)
  if (!duel) return { title: 'Duel niet gevonden | Eredivisie.tv' }
  const { a, b, meetings, next, history } = duel
  const r = headToHeadRecord(a, history)
  const tv = next?.broadcasts.find((x) => x.type === 'tv')?.name ?? 'ESPN'
  const title = `${a.name} – ${b.name} op TV: datum, zender en onderlinge uitslagen | Eredivisie.tv`
  const record = r.played > 0 ? ` Onderling: ${r.aWins} keer ${a.shortName}, ${r.draws} keer gelijk, ${r.bWins} keer ${b.shortName}.` : ''
  const description = next
    ? `${next.homeTeam.name} – ${next.awayTeam.name} is op ${formatDutchDate(next.date)} om ${formatTime(next.date)} live op ${tv}.${record}`
    : history[0]
      ? `${a.name} – ${b.name}: laatste uitslag ${history[0].homeTeam.shortName} – ${history[0].awayTeam.shortName} ${history[0].score!.home}-${history[0].score!.away}.${record} Plus datum en zender van de volgende ontmoeting.`
      : `Wanneer spelen ${a.name} en ${b.name} tegen elkaar en op welke zender? De onderlinge uitslagen, de stand en de vorm van beide clubs.`
  const url = `${SITE_URL}/duel/${slug}`
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(`/duel/${slug}`, `/en/head-to-head/${slug}`) },
    // Without a meeting in the published window the page is thin: keep it out of the index
    robots: meetings.length > 0 ? undefined : { index: false, follow: true },
    openGraph: { title, description, url, type: 'website', locale: 'nl_NL', siteName: 'Eredivisie.tv' },
  }
}

function heroCentre(next: Match | undefined, last: Match | undefined) {
  if (next) {
    const tv = next.broadcasts.find((x) => x.type === 'tv')?.name ?? 'ESPN'
    return (
      <>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">Volgende</span>
        <span className="mt-1 font-display text-4xl font-bold leading-none tabular-nums sm:text-5xl">{formatTime(next.date)}</span>
        <span className="mt-1.5 text-xs font-semibold text-muted">{formatDutchDate(next.date)}</span>
        <span className="text-xs text-muted">{tv}</span>
      </>
    )
  }
  if (last?.score) {
    return (
      <>
        <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">Laatste duel</span>
        <span className="mt-1 font-display text-4xl font-bold leading-none tabular-nums sm:text-5xl">
          {last.score.home}<span className="mx-1.5 text-muted">–</span>{last.score.away}
        </span>
        <span className="mt-1.5 text-xs text-muted">{formatDutchDate(last.date)}</span>
      </>
    )
  }
  return <span className="font-display text-3xl font-bold text-muted">vs</span>
}

function topperFor(a: Club, b: Club) {
  return TOPPERS.find((t) => t.clubs.includes(a.slug) && t.clubs.includes(b.slug))
}

function note(data: EredivisieData, club: Club): string | undefined {
  const s = data.standings.find((x) => x.club.id === club.id)
  return s ? `${s.position}e · ${s.points} pt` : undefined
}

export default async function DuelPage({ params }: Params) {
  const { slug } = await params
  const duel = await load(slug)
  if (!duel) notFound()
  const { a, b, data, meetings, next, played, history, currentYear } = duel
  const r = headToHeadRecord(a, history)
  const tv = next?.broadcasts.find((x) => x.type === 'tv')?.name ?? 'ESPN'
  const topper = topperFor(a, b)
  // The hero reads like a scoreboard: home side left, as in the match it shows
  const shown = next ?? history[0]
  const heroSides: Club[] = shown ? [shown.homeTeam.id === b.id || shown.homeTeam.slug === b.slug ? b : a, shown.homeTeam.id === b.id || shown.homeTeam.slug === b.slug ? a : b] : [a, b]

  const faq: FaqItem[] = [
    {
      question: `Wanneer speelt ${a.name} tegen ${b.name}?`,
      answer: next
        ? `${next.homeTeam.name} – ${next.awayTeam.name} wordt gespeeld op ${formatDutchDate(next.date)} om ${formatTime(next.date)}${next.venue ? ` in ${next.venue}` : ''}.`
        : played.length > 0
          ? `${a.name} en ${b.name} hebben elkaar dit seizoen al getroffen; de volgende ontmoeting staat nog niet in het gepubliceerde programma.`
          : `De ontmoeting tussen ${a.name} en ${b.name} staat nog niet in het gepubliceerde programma van ESPN.`,
    },
    {
      question: `Op welke zender is ${a.name} – ${b.name} te zien?`,
      answer: next
        ? `${next.homeTeam.name} – ${next.awayTeam.name} is live te zien op ${tv}. De zender is onze verwachting tot ESPN de indeling bekendmaakt.`
        : `Alle Eredivisie-wedstrijden, dus ook ${a.name} – ${b.name}, zijn live te zien op ESPN.`,
    },
  ]
  if (history.length > 0) {
    const last = history[0]
    faq.push({
      question: `Wat was de laatste uitslag van ${a.name} – ${b.name}?`,
      answer: `${last.homeTeam.name} – ${last.awayTeam.name} eindigde op ${formatDutchDate(last.date)} in ${last.score!.home}-${last.score!.away}.`,
    })
  }
  if (r.played > 1) {
    faq.push({
      question: `Wie wint het vaakst: ${a.shortName} of ${b.shortName}?`,
      answer: `In de laatste ${r.played} Eredivisie-ontmoetingen won ${a.shortName} ${r.aWins} keer en ${b.shortName} ${r.bWins} keer; ${r.draws} keer werd het gelijk. Het doelsaldo is ${r.aGoals}-${r.bGoals}.`,
    })
  }

  return (
    <PageShell
      data={data}
      breadcrumbs={[{ label: 'Clubs', href: '/clubs' }, { label: `${a.shortName} – ${b.shortName}`, href: `/duel/${slug}` }]}
      sidebarOptions={{ highlightClubIds: [a.id, b.id], winactie: next?.homeTeam ?? a }}
    >
      {next && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(matchStructuredData(next)) }} />}
      <section className="w-full pt-6">
        {topper && (
          <p className="text-center text-xs font-bold uppercase tracking-widest text-accent">
            <Link href={`/toppers/${topper.slug}`} className="hover:underline">{topper.name}</Link>
          </p>
        )}
        <h1 className="mb-4 mt-1 text-center text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
          {a.name} – {b.name}
        </h1>
        <ClubsHero sides={heroSides.map((club) => ({ club, note: note(data, club) }))} centre={heroCentre(next, history[0])} />
      </section>

      <OnwardStrip clubs={[a, b]} data={data} round={next?.round} excludeIds={meetings.map((m) => m.id)} />

      <div className="w-full pt-4 lg:hidden">
        <WinactieBanner club={next?.homeTeam ?? a} place="duel" slim />
      </div>

      {next && (
        <section className="w-full py-8">
          <h2 className="mb-4 text-3xl font-extrabold leading-tight text-foreground">Volgende ontmoeting</h2>
          <MatchGrid>
            <MatchCard match={next} featured showDate />
          </MatchGrid>
        </section>
      )}

      {played.length > 0 && (
        <section className="w-full py-8">
          <h2 className="mb-4 text-3xl font-extrabold leading-tight text-foreground">Gespeeld dit seizoen</h2>
          <MatchGrid>
            {played.map((m) => (
              <MatchCard key={m.id} match={m} showDate />
            ))}
          </MatchGrid>
        </section>
      )}

      <HeadToHead a={a} b={b} meetings={history} currentYear={currentYear} />

      {!next && history.length === 0 && (
        <p className="py-8 text-sm text-muted">
          {a.name} en {b.name} staan nog niet tegenover elkaar in het gepubliceerde programma. ESPN maakt de speeldata enkele weken vooraf bekend.
        </p>
      )}

      <MatchOnward clubs={[a, b]} data={data} round={next?.round} excludeIds={meetings.map((m) => m.id)} />

      <Faq title={`${a.shortName} – ${b.shortName}: veelgestelde vragen`} items={faq} />
    </PageShell>
  )
}
