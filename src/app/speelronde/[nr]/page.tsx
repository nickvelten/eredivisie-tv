import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PageShell } from '@/components/PageShell'
import { MatchCard, MatchGrid } from '@/components/MatchCard'
import { fetchEredivisieData } from '@/lib/espn'
import { matchStructuredData, SITE_URL } from '@/lib/structured-data'
import { EredivisieData, Match, StandingEntry } from '@/data/types'
import { PredictMatch, RoundPredictor } from '@/components/RoundPredictor'
import { formatDutchDate, formatTime, isUpcoming } from '@/lib/utils'
import { languageAlternates } from '@/lib/i18n'
import { computeTable } from '@/lib/table'
import Image from 'next/image'

type Params = { params: Promise<{ nr: string }> }

export const revalidate = 300

export async function generateStaticParams() {
  const { matchweeks } = await fetchEredivisieData()
  return matchweeks.filter((w) => w.round).map((w) => ({ nr: String(w.round) }))
}

function roundOf(data: EredivisieData, nr: string) {
  const n = parseInt(nr)
  return Number.isFinite(n) ? data.matchweeks.find((w) => w.round === n) : undefined
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { nr } = await params
  const week = roundOf(await fetchEredivisieData(), nr)
  if (!week) return { title: 'Speelronde niet gevonden | Eredivisie.tv' }
  const played = week.matches.every((m) => m.status === 'finished')
  const title = played
    ? `Eredivisie speelronde ${week.round}: alle uitslagen | Eredivisie.tv`
    : `Eredivisie speelronde ${week.round} (${week.label}): wedstrijden en zenders | Eredivisie.tv`
  const description = played
    ? `Alle uitslagen van speelronde ${week.round} in de Eredivisie (${week.label}), met doelpuntenmakers per wedstrijd.`
    : `Het programma van speelronde ${week.round} in de Eredivisie (${week.label}): aftraptijden en op welke ESPN-zender elke wedstrijd te zien is.`
  const url = `${SITE_URL}/speelronde/${week.round}`
  return { title, description, alternates: { canonical: url, languages: languageAlternates(`/speelronde/${week.round}`, `/en/matchday/${week.round}`) }, openGraph: { title, description, url, type: 'website', locale: 'nl_NL', siteName: 'Eredivisie.tv' } }
}

function summary(matches: Match[]): string | null {
  const done = matches.filter((m) => m.status === 'finished' && m.score)
  if (done.length === 0) return null
  const goals = done.reduce((n, m) => n + m.score!.home + m.score!.away, 0)
  const biggest = [...done].sort((a, b) => Math.abs(b.score!.home - b.score!.away) - Math.abs(a.score!.home - a.score!.away))[0]
  const draws = done.filter((m) => m.score!.home === m.score!.away).length
  const homeWins = done.filter((m) => m.score!.home > m.score!.away).length
  return `In ${done.length} gespeelde wedstrijd${done.length === 1 ? '' : 'en'} vielen ${goals} doelpunten (${(goals / done.length).toFixed(1)} per wedstrijd). ${homeWins} thuisoverwinning${homeWins === 1 ? '' : 'en'}, ${draws} gelijkspel${draws === 1 ? '' : 'en'}. Grootste uitslag: ${biggest.homeTeam.name} – ${biggest.awayTeam.name} ${biggest.score!.home}-${biggest.score!.away}.`
}

/** Short preview for a round that has not been played: the leader, the bottom club and the opening match. */
function preview(matches: Match[], standings: StandingEntry[]): string | null {
  const open = matches.filter((m) => m.status === 'scheduled').sort((a, b) => a.date.localeCompare(b.date))
  if (open.length === 0 || standings.length === 0) return null
  const has = (id: string) => (m: Match) => m.homeTeam.id === id || m.awayTeam.id === id
  const opponent = (m: Match, id: string) => (m.homeTeam.id === id ? `${m.awayTeam.name} (thuis)` : `${m.homeTeam.name} (uit)`)
  const leader = standings[0]
  const last = standings[standings.length - 1]
  const parts = [`De speelronde begint ${formatDutchDate(open[0].date)} om ${formatTime(open[0].date)} met ${open[0].homeTeam.name} – ${open[0].awayTeam.name}.`]
  const lm = open.find(has(leader.club.id))
  if (lm) parts.push(`Koploper ${leader.club.name} (${leader.points} punten) speelt tegen ${opponent(lm, leader.club.id)}.`)
  const bm = open.find(has(last.club.id))
  if (bm) parts.push(`Hekkensluiter ${last.club.name} treft ${opponent(bm, last.club.id)}.`)
  return parts.join(' ')
}

/** Round review: how the table moved (before vs after this round's results) and who scored. */
function review(data: EredivisieData, week: { round?: number; matches: Match[] }) {
  const ids = new Set(week.matches.map((m) => m.id))
  const done = week.matches.filter((m) => m.status === 'finished')
  if (done.length < Math.ceil(week.matches.length / 2)) return null
  const start = [...week.matches].sort((a, b) => a.date.localeCompare(b.date))[0].date
  const before = computeTable(data.allMatches.filter((m) => !ids.has(m.id) && m.date < start), data.clubs)
  const after = computeTable(data.allMatches.filter((m) => ids.has(m.id) || m.date < start), data.clubs)
  if (before.every((s) => s.played === 0)) return null
  const was = new Map(before.map((s) => [s.club.id, s.position]))
  const moves = after
    .map((s) => ({ entry: s, delta: (was.get(s.club.id) ?? s.position) - s.position }))
    .filter((m) => m.delta !== 0)
  const risers = [...moves].sort((a, b) => b.delta - a.delta).filter((m) => m.delta > 0).slice(0, 3)
  const fallers = [...moves].sort((a, b) => a.delta - b.delta).filter((m) => m.delta < 0).slice(0, 3)
  const goals = new Map<string, { name: string; club: Match['homeTeam']; goals: number }>()
  for (const m of done) {
    for (const e of m.events ?? []) {
      if (e.type !== 'goal' && e.type !== 'penalty') continue
      const club = e.teamId === m.homeTeam.id ? m.homeTeam : m.awayTeam
      const key = `${e.player}-${club.id}`
      const g = goals.get(key) ?? { name: e.player, club, goals: 0 }
      g.goals++
      goals.set(key, g)
    }
  }
  const scorers = [...goals.values()].sort((a, b) => b.goals - a.goals || a.name.localeCompare(b.name)).slice(0, 6)
  return { leader: after[0], risers, fallers, scorers }
}

function outcome(m: Match): PredictMatch['outcome'] {
  if (isUpcoming(m) || !m.score) return undefined
  return m.score.home > m.score.away ? '1' : m.score.home < m.score.away ? '2' : 'X'
}

export default async function SpeelrondePage({ params }: Params) {
  const { nr } = await params
  const data = await fetchEredivisieData()
  const week = roundOf(data, nr)
  if (!week) notFound()
  const rounds = data.matchweeks.filter((w) => w.round).map((w) => w.round!)
  const prev = rounds.filter((r) => r < week.round!).pop()
  const next = rounds.find((r) => r > week.round!)
  const rank = new Map(data.standings.map((s) => [s.club.id, s.position]))
  const topper = week.matches
    .filter((m) => isUpcoming(m))
    .sort((a, b) => (rank.get(a.homeTeam.id) ?? 18) + (rank.get(a.awayTeam.id) ?? 18) - ((rank.get(b.homeTeam.id) ?? 18) + (rank.get(b.awayTeam.id) ?? 18)))[0]
  const text = summary(week.matches)
  const recap = review(data, week)
  const finishedCount = week.matches.filter((m) => m.status === 'finished').length
  const sorted = [...week.matches].sort((a, b) => a.date.localeCompare(b.date))
  const intro = preview(week.matches, data.standings)
  const predict: PredictMatch[] = sorted.map((m) => ({
    id: m.id,
    home: m.homeTeam.shortName,
    away: m.awayTeam.shortName,
    finished: m.status === 'finished',
    locked: m.status !== 'scheduled',
    outcome: outcome(m),
  }))

  return (
    <PageShell data={data} breadcrumbs={[{ label: 'Programma', href: '/programma' }, { label: `Speelronde ${week.round}`, href: `/speelronde/${week.round}` }]}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(sorted.flatMap(matchStructuredData)) }} />
      <section className="w-full pt-6">
        <div className="topbar relative overflow-hidden rounded-2xl px-5 py-6 shadow-sm sm:px-8 sm:py-8">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_90%_at_50%_0%,rgba(255,255,255,0.16),transparent_70%)] dark:bg-black/25" />
          <div className="relative flex items-center justify-between gap-3 text-sm font-semibold text-muted">
            {prev ? <Link href={`/speelronde/${prev}`} className="hover:text-foreground hover:underline">← Ronde {prev}</Link> : <span />}
            {next ? <Link href={`/speelronde/${next}`} className="hover:text-foreground hover:underline">Ronde {next} →</Link> : <span />}
          </div>
          <div className="relative mt-3 flex items-end justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-[2rem] font-extrabold leading-[1.05] text-foreground sm:text-5xl">Eredivisie speelronde {week.round}</h1>
              <p className="mt-1.5 text-sm text-muted">{week.label}</p>
            </div>
            <div className="shrink-0 text-right">
              <p className="font-display text-5xl font-bold leading-none tabular-nums text-foreground sm:text-6xl">
                {finishedCount}<span className="text-muted">/{week.matches.length}</span>
              </p>
              <p className="mt-1 text-xs font-semibold text-muted">gespeeld</p>
            </div>
          </div>
        </div>
      </section>
      {intro && <p className="mt-4 max-w-2xl text-sm text-foreground">{intro}</p>}
      {text && <p className="mt-4 max-w-2xl text-sm text-foreground">{text}</p>}
      {recap && (
        <section className="w-full pt-8">
          <h2 className="mb-4 text-3xl font-extrabold leading-tight text-foreground">Nabeschouwing</h2>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-xl bg-card p-4 shadow-sm ring-1 ring-border">
              <h3 className="text-xl font-extrabold text-foreground">Wat deed de stand?</h3>
              <p className="mt-1 text-sm text-muted">
                Na deze ronde staat <Link href={`/club/${recap.leader.club.slug}`} className="font-semibold text-accent hover:underline">{recap.leader.club.name}</Link> bovenaan met {recap.leader.points} punten.
              </p>
              <ul className="mt-3 space-y-1.5 text-sm">
                {[...recap.risers, ...recap.fallers].map(({ entry, delta }) => (
                  <li key={entry.club.id} className="flex items-center gap-2">
                    <span className={`w-9 font-display text-base font-bold tabular-nums ${delta > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                      {delta > 0 ? '▲' : '▼'}{Math.abs(delta)}
                    </span>
                    <Image src={entry.club.logo} alt="" width={16} height={16} className="h-4 w-4" />
                    <Link href={`/club/${entry.club.slug}`} className="font-semibold text-foreground hover:text-accent">{entry.club.shortName}</Link>
                    <span className="text-muted">naar plek {entry.position}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-[11px] text-muted-light">Berekend uit de uitslagen; de officiële stand staat op de standpagina.</p>
            </div>
            {recap.scorers.length > 0 && (
              <div className="rounded-xl bg-card p-4 shadow-sm ring-1 ring-border">
                <h3 className="text-xl font-extrabold text-foreground">Uitblinkers van de ronde</h3>
                <p className="mt-1 text-sm text-muted">Wie het vaakst scoorde in speelronde {week.round}.</p>
                <ol className="mt-3 space-y-1.5 text-sm">
                  {recap.scorers.map((s) => (
                    <li key={`${s.name}-${s.club.id}`} className="flex items-center gap-2">
                      <Image src={s.club.logo} alt="" width={16} height={16} className="h-4 w-4" />
                      <span className="min-w-0 flex-1 truncate font-semibold text-foreground">{s.name}</span>
                      <span className="text-xs text-muted">{s.club.shortName}</span>
                      <span className="w-6 text-right font-display text-base font-bold tabular-nums text-foreground">{s.goals}</span>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        </section>
      )}
      {topper && (
        <section className="w-full pt-8">
          <h2 className="mb-4 text-3xl font-extrabold leading-tight text-foreground">De topper</h2>
          <MatchGrid>
            <MatchCard match={topper} featured showDate />
          </MatchGrid>
        </section>
      )}
      <section className="w-full py-8">
        <h2 className="mb-4 text-3xl font-extrabold leading-tight text-foreground">Alle wedstrijden</h2>
        <MatchGrid>
          {sorted.map((m) => (
            <MatchCard key={m.id} match={m} showDate />
          ))}
        </MatchGrid>
      </section>
      <RoundPredictor round={week.round!} matches={predict} />
    </PageShell>
  )
}
