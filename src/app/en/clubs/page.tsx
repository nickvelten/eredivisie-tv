import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { EnShell } from '@/components/en/EnShell'
import { fetchEredivisieData } from '@/lib/espn'
import { enMetadata, formatAmsTime, ordinal } from '@/lib/i18n'
import { isUpcoming } from '@/lib/utils'

export const revalidate = 300

export const metadata: Metadata = enMetadata({
  title: 'All Eredivisie clubs: fixtures and TV channel per club | Eredivisie.tv',
  description: 'The 18 Eredivisie clubs. Pick a club to see when its next match is on, on which ESPN channel, plus results and league position.',
  enPath: '/en/clubs',
  nlPath: '/clubs',
})

const shortDate = (d: string) => new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Amsterdam', weekday: 'short', day: 'numeric', month: 'short' }).format(new Date(d))

export default async function EnClubs() {
  const data = await fetchEredivisieData()
  const upcoming = data.allMatches.filter((m) => isUpcoming(m)).sort((a, b) => a.date.localeCompare(b.date))

  return (
    <EnShell nlHref="/clubs" active="/en/clubs">
      <h1 className="pt-6 text-[2rem] font-extrabold leading-[1.05] text-foreground sm:text-5xl">Eredivisie clubs</h1>
      <p className="mt-2 text-sm text-muted">All {data.clubs.length} clubs with their next match and TV channel.</p>
      <ul className="grid gap-3 py-8 sm:grid-cols-2 lg:grid-cols-3">
        {data.clubs.map((club) => {
          const next = upcoming.find((m) => m.homeTeam.id === club.id || m.awayTeam.id === club.id)
          const standing = data.standings.find((s) => s.club.id === club.id)
          const opp = next ? (next.homeTeam.id === club.id ? next.awayTeam : next.homeTeam) : null
          return (
            <li key={club.id}>
              <Link href={`/en/club/${club.slug}`} className="flex items-center gap-4 rounded-xl bg-card p-4 shadow-sm ring-1 ring-border transition-all hover:shadow-md hover:ring-accent/30">
                <Image src={club.logo} alt={`${club.name} logo`} width={48} height={48} className="h-12 w-12 shrink-0 object-contain" />
                <span className="min-w-0 flex-1">
                  <span className="block font-extrabold text-foreground">{club.name}</span>
                  {standing && <span className="block text-xs text-muted">{ordinal(standing.position)} · {standing.points} points</span>}
                  {next && opp && (
                    <span className="mt-1 block truncate text-xs text-muted">
                      {shortDate(next.date)} {formatAmsTime(next.date)} vs {opp.shortName} · {next.broadcasts.find((b) => b.type === 'tv')?.name ?? 'ESPN'}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          )
        })}
      </ul>
    </EnShell>
  )
}
