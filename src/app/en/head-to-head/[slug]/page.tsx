import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { EnShell } from '@/components/en/EnShell'
import { EnMatchList } from '@/components/en/EnMatchList'
import { ClubsHero } from '@/components/ClubsHero'
import { HeadToHead } from '@/components/HeadToHead'
import { Faq } from '@/components/Faq'
import { fetchSeasonYear, findDuel } from '@/lib/espn'
import { fetchArchivedMeetings, headToHeadRecord } from '@/lib/head-to-head'
import { enMetadata, formatAmsTime, formatEnglishDate, ordinal } from '@/lib/i18n'
import { FaqItem, matchStructuredData } from '@/lib/structured-data'
import { Club, EredivisieData, Match } from '@/data/types'
import { isUpcoming } from '@/lib/utils'

type Params = { params: Promise<{ slug: string }> }

export const revalidate = 3600

// Rendered on first visit, then cached
export function generateStaticParams() {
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
  const next = meetings.find((m) => isUpcoming(m))
  const played = meetings.filter((m) => m.status === 'finished' && m.score)
  const history = [...[...played].reverse(), ...archived]
  return { a, b, data, meetings, next, history, currentYear }
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const duel = await load(slug)
  if (!duel) return { title: 'Head-to-head not found | Eredivisie.tv' }
  const { a, b, meetings, next, history } = duel
  const r = headToHeadRecord(a, history)
  const tv = next?.broadcasts.find((x) => x.type === 'tv')?.name ?? 'ESPN'
  const record = r.played > 0 ? ` Head-to-head: ${a.shortName} ${r.aWins} wins, ${r.draws} draws, ${b.shortName} ${r.bWins} wins.` : ''
  const meta = enMetadata({
    title: `${a.name} vs ${b.name}: head-to-head, next match and TV channel | Eredivisie.tv`,
    description: next
      ? `${next.homeTeam.name} vs ${next.awayTeam.name} is on ${formatEnglishDate(next.date)} at ${formatAmsTime(next.date)} Amsterdam time, live on ${tv} in the Netherlands.${record}`
      : `${a.name} vs ${b.name}: results of every Eredivisie meeting in recent seasons.${record}`,
    enPath: `/en/head-to-head/${slug}`,
    nlPath: `/duel/${slug}`,
  })
  return meetings.length > 0 ? meta : { ...meta, robots: { index: false, follow: true } }
}

function note(data: EredivisieData, club: Club): string | undefined {
  const s = data.standings.find((x) => x.club.id === club.id)
  return s ? `${ordinal(s.position)} · ${s.points} pts` : undefined
}

export default async function EnHeadToHead({ params }: Params) {
  const { slug } = await params
  const duel = await load(slug)
  if (!duel) notFound()
  const { a, b, data, meetings, next, history, currentYear } = duel
  const r = headToHeadRecord(a, history)
  const tv = next?.broadcasts.find((x) => x.type === 'tv')?.name ?? 'ESPN'
  const thisSeason = meetings

  const faq: FaqItem[] = [
    {
      question: `When do ${a.name} and ${b.name} play next?`,
      answer: next
        ? `${next.homeTeam.name} vs ${next.awayTeam.name} kicks off on ${formatEnglishDate(next.date)} at ${formatAmsTime(next.date)} Amsterdam time${next.venue ? ` at ${next.venue}` : ''}.`
        : `The next meeting of ${a.name} and ${b.name} is not in the published schedule yet.`,
    },
    {
      question: `Where can I watch ${a.name} vs ${b.name}?`,
      answer: `In the Netherlands every Eredivisie match is live on ESPN${next ? `, this one on ${tv}` : ''}. Outside the Netherlands, check your local broadcaster.`,
    },
  ]
  if (r.played > 1) {
    faq.push({
      question: `Who has won more often, ${a.shortName} or ${b.shortName}?`,
      answer: `In the last ${r.played} Eredivisie meetings ${a.shortName} won ${r.aWins} and ${b.shortName} won ${r.bWins}, with ${r.draws} draws. Goals: ${r.aGoals}-${r.bGoals}.`,
    })
  }

  return (
    <EnShell nlHref={`/duel/${slug}`}>
      {next && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(matchStructuredData(next)) }} />}
      <h1 className="mb-4 pt-6 text-center text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
        {a.name} vs {b.name}: head-to-head
      </h1>
      <ClubsHero
        sides={(next && next.homeTeam.id === b.id ? [b, a] : [a, b]).map((club) => ({ club, note: note(data, club) }))}
        clubHref={(c) => `/en/club/${c.slug}`}
        centre={
          next ? (
            <>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-muted">Next</span>
              <span className="mt-1 font-display text-4xl font-bold leading-none tabular-nums sm:text-5xl">{formatAmsTime(next.date)}</span>
              <span className="mt-1.5 text-xs font-semibold text-muted">{formatEnglishDate(next.date)}</span>
              <span className="text-xs text-muted">{tv} · CET</span>
            </>
          ) : (
            <span className="font-display text-3xl font-bold text-muted">vs</span>
          )
        }
      />

      {thisSeason.length > 0 && (
        <section className="pt-8">
          <h2 className="mb-4 text-2xl font-extrabold leading-tight text-foreground">This season</h2>
          <EnMatchList matches={thisSeason} />
        </section>
      )}

      <HeadToHead a={a} b={b} meetings={history} currentYear={currentYear} lang="en" matchHref={(s) => `/en/match/${s}`} />

      <Faq title={`${a.shortName} vs ${b.shortName}: FAQ`} items={faq} />

      <p className="pb-4 text-sm">
        <Link href={`/duel/${slug}`} hrefLang="nl" className="font-semibold text-accent hover:underline">Form, table and more (Dutch)</Link>
      </p>
    </EnShell>
  )
}
