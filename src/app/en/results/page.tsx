import type { Metadata } from 'next'
import Link from 'next/link'
import { EnShell } from '@/components/en/EnShell'
import { EnMatchList } from '@/components/en/EnMatchList'
import { fetchEredivisieData } from '@/lib/espn'
import { enMetadata } from '@/lib/i18n'

export const revalidate = 300

export const metadata: Metadata = enMetadata({
  title: 'Eredivisie results: all scores this season | Eredivisie.tv',
  description: 'All Eredivisie results this season per matchday, with goalscorers and red cards for every match.',
  enPath: '/en/results',
  nlPath: '/uitslagen',
})

export default async function EnResults() {
  const data = await fetchEredivisieData()
  const played = data.matchweeks.filter((w) => w.matches.some((m) => m.status === 'finished'))
  const latest = [...played].reverse().slice(0, 2)
  const rounds = data.matchweeks.filter((w) => w.round)

  return (
    <EnShell nlHref="/uitslagen" active="/en/results">
      <h1 className="pt-6 text-[2rem] font-extrabold leading-[1.05] text-foreground sm:text-5xl">Eredivisie results {data.standingsSeason?.label ?? ''}</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">The latest Eredivisie scores. Open a match for the goalscorers, or pick a matchday below.</p>
      {latest.length === 0 && <p className="pt-8 text-sm text-muted">No results yet this season.</p>}
      {latest.map((w) => (
        <section key={w.number} className="pt-8">
          <h2 className="mb-4 text-3xl font-extrabold leading-tight text-foreground">
            {w.round ? <Link href={`/en/matchday/${w.round}`} className="hover:text-accent">Matchday {w.round}</Link> : 'Rescheduled matches'}
          </h2>
          <EnMatchList matches={w.matches.filter((m) => m.status === 'live' || m.status === 'finished')} />
        </section>
      ))}
      {rounds.length > 0 && (
        <section className="pt-10">
          <h2 className="mb-4 text-2xl font-extrabold leading-tight text-foreground">All matchdays</h2>
          <ul className="flex flex-wrap gap-2">
            {rounds.map((w) => (
              <li key={w.number}>
                <Link
                  href={`/en/matchday/${w.round}`}
                  className={`block min-w-10 rounded-lg px-3 py-1.5 text-center text-sm font-semibold tabular-nums ring-1 ring-border hover:text-accent ${w.matches.every((m) => m.status === 'finished') ? 'bg-card text-foreground' : 'text-muted'}`}
                >
                  {w.round}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </EnShell>
  )
}
