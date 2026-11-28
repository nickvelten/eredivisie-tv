import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { EnShell } from '@/components/en/EnShell'
import { EnMatchList } from '@/components/en/EnMatchList'
import { fetchEredivisieData } from '@/lib/espn'
import { enMetadata, formatAmsTime, formatEnglishDate, plural } from '@/lib/i18n'
import { EredivisieData, Match, Matchweek } from '@/data/types'

type Params = { params: Promise<{ nr: string }> }

export const revalidate = 300

export async function generateStaticParams() {
  const { matchweeks } = await fetchEredivisieData()
  return matchweeks.filter((w) => w.round).map((w) => ({ nr: String(w.round) }))
}

function roundOf(data: EredivisieData, nr: string) {
  const n = parseInt(nr)
  return Number.isFinite(n) && String(n) === nr ? data.matchweeks.find((w) => w.round === n) : undefined
}

/** "Friday 21 – Sunday 23 November" style range from the first and last match */
function dateRange(week: Matchweek): string {
  const sorted = [...week.matches].sort((a, b) => a.date.localeCompare(b.date))
  const first = formatEnglishDate(sorted[0].date)
  const last = formatEnglishDate(sorted[sorted.length - 1].date)
  return first === last ? first : `${first} to ${last}`
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { nr } = await params
  const week = roundOf(await fetchEredivisieData(), nr)
  if (!week) return { title: 'Matchday not found | Eredivisie.tv' }
  const played = week.matches.every((m) => m.status === 'finished')
  return enMetadata({
    title: played ? `Eredivisie matchday ${week.round}: all results | Eredivisie.tv` : `Eredivisie matchday ${week.round}: fixtures and TV channels | Eredivisie.tv`,
    description: played
      ? `All results of Eredivisie matchday ${week.round} (${dateRange(week)}), with goalscorers per match.`
      : `Eredivisie matchday ${week.round} (${dateRange(week)}): kickoff times and the ESPN channel for every match.`,
    enPath: `/en/matchday/${week.round}`,
    nlPath: `/speelronde/${week.round}`,
  })
}

function summary(matches: Match[]): string | null {
  const done = matches.filter((m) => m.status === 'finished' && m.score)
  if (done.length === 0) return null
  const goals = done.reduce((n, m) => n + m.score!.home + m.score!.away, 0)
  const biggest = [...done].sort((a, b) => Math.abs(b.score!.home - b.score!.away) - Math.abs(a.score!.home - a.score!.away))[0]
  const draws = done.filter((m) => m.score!.home === m.score!.away).length
  const homeWins = done.filter((m) => m.score!.home > m.score!.away).length
  return `${plural(goals, 'goal')} in ${plural(done.length, 'match', 'matches')} (${(goals / done.length).toFixed(1)} per match). ${plural(homeWins, 'home win')}, ${plural(draws, 'draw')}. Biggest win: ${biggest.homeTeam.name} vs ${biggest.awayTeam.name}, ${biggest.score!.home}-${biggest.score!.away}.`
}

export default async function EnMatchday({ params }: Params) {
  const { nr } = await params
  const data = await fetchEredivisieData()
  const week = roundOf(data, nr)
  if (!week) notFound()
  const rounds = data.matchweeks.filter((w) => w.round).map((w) => w.round!)
  const prev = rounds.filter((r) => r < week.round!).pop()
  const next = rounds.find((r) => r > week.round!)
  const sorted = [...week.matches].sort((a, b) => a.date.localeCompare(b.date))
  const open = sorted.filter((m) => m.status === 'scheduled')
  const text = summary(week.matches)

  return (
    <EnShell nlHref={`/speelronde/${week.round}`} active={open.length > 0 ? '/en/fixtures' : '/en/results'}>
      <div className="flex items-center justify-between gap-3 pt-6">
        {prev ? <Link href={`/en/matchday/${prev}`} className="text-sm font-semibold text-muted hover:text-accent">← Matchday {prev}</Link> : <span />}
        {next ? <Link href={`/en/matchday/${next}`} className="text-sm font-semibold text-muted hover:text-accent">Matchday {next} →</Link> : <span />}
      </div>
      <h1 className="pt-2 text-[2rem] font-extrabold leading-[1.05] text-foreground sm:text-5xl">Eredivisie matchday {week.round}</h1>
      <p className="mt-1 text-sm text-muted">{dateRange(week)}</p>
      {open.length > 0 && (
        <p className="mt-4 max-w-2xl text-sm text-foreground">
          The matchday {open.length === sorted.length ? 'kicks off' : 'continues'} on {formatEnglishDate(open[0].date)} at {formatAmsTime(open[0].date)} (Amsterdam) with {open[0].homeTeam.name} vs {open[0].awayTeam.name}.
        </p>
      )}
      {text && <p className="mt-4 max-w-2xl text-sm text-foreground">{text}</p>}
      <div className="pt-8">
        <EnMatchList matches={sorted} />
      </div>
    </EnShell>
  )
}
