import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { fetchMatchById } from '@/lib/espn-fetchers'
import { formatDutchDate, formatTime } from '@/lib/utils'
import { Breadcrumb } from '@/components/Breadcrumb'
import { BroadcastBadge } from '@/components/BroadcastBadge'

export const revalidate = 300

const UNIBET_URL = 'https://www.unibet.nl/betting/sports/filter/football/netherlands/eredivisie'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const match = await fetchMatchById(id)
  if (!match) return {}
  return {
    title: `${match.homeTeam.name} - ${match.awayTeam.name}`,
    description: `${match.homeTeam.name} vs ${match.awayTeam.name} — Eredivisie wedstrijd. Bekijk uitzendinfo, odds en live score.`,
    alternates: { canonical: `https://eredivisie.tv/wedstrijd/${id}` },
  }
}

export default async function WedstrijdPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const match = await fetchMatchById(id)
  if (!match) notFound()

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SportsEvent',
    name: `${match.homeTeam.name} vs ${match.awayTeam.name}`,
    startDate: match.date,
    homeTeam: { '@type': 'SportsTeam', name: match.homeTeam.name },
    awayTeam: { '@type': 'SportsTeam', name: match.awayTeam.name },
    location: { '@type': 'Place', name: 'Eredivisie' },
    eventStatus: match.status === 'finished'
      ? 'https://schema.org/EventCompleted'
      : 'https://schema.org/EventScheduled',
    eventAttendanceMode: 'https://schema.org/MixedEventAttendanceMode',
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="flex-1">
        <div className="mx-auto w-full max-w-5xl px-4 pt-8">
          <Breadcrumb
            items={[
              { label: 'Programma', href: '/programma' },
              { label: `${match.homeTeam.shortName} - ${match.awayTeam.shortName}` },
            ]}
          />
        </div>

        <section className="mx-auto w-full max-w-5xl px-4 py-8">
          {/* Match header */}
          <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-black/5 sm:p-8">
            <div className="flex items-center justify-center gap-6 sm:gap-10">
              {/* Home team */}
              <div className="flex flex-col items-center gap-2">
                <Link href={`/club/${match.homeTeam.slug ?? match.homeTeam.id}`}>
                  <Image src={match.homeTeam.logo} alt={match.homeTeam.name} width={64} height={64} className="h-14 w-14 sm:h-16 sm:w-16" />
                </Link>
                <Link href={`/club/${match.homeTeam.slug ?? match.homeTeam.id}`} className="text-center text-sm font-bold text-foreground hover:text-accent transition-colors sm:text-base">
                  {match.homeTeam.name}
                </Link>
              </div>

              {/* Score / Time */}
              <div className="text-center">
                {match.status === 'finished' && match.score ? (
                  <div className="rounded-xl bg-foreground/5 px-5 py-3">
                    <p className="text-3xl font-extrabold text-foreground sm:text-4xl">
                      {match.score.home} - {match.score.away}
                    </p>
                    <p className="mt-1 text-xs font-medium text-muted">Eindstand</p>
                  </div>
                ) : match.status === 'live' && match.score ? (
                  <div className="rounded-xl bg-accent/5 px-5 py-3">
                    <p className="text-3xl font-extrabold text-foreground sm:text-4xl">
                      {match.score.home} - {match.score.away}
                    </p>
                    <span className="mt-1 inline-flex items-center gap-1.5 text-xs font-bold text-accent">
                      <span className="h-2 w-2 animate-pulse rounded-full bg-accent" />
                      Live
                    </span>
                  </div>
                ) : (
                  <div>
                    <p className="text-3xl font-extrabold text-accent sm:text-4xl">{formatTime(match.date)}</p>
                    <p className="mt-1 text-xs font-medium text-muted">{formatDutchDate(match.date)}</p>
                  </div>
                )}
              </div>

              {/* Away team */}
              <div className="flex flex-col items-center gap-2">
                <Link href={`/club/${match.awayTeam.slug ?? match.awayTeam.id}`}>
                  <Image src={match.awayTeam.logo} alt={match.awayTeam.name} width={64} height={64} className="h-14 w-14 sm:h-16 sm:w-16" />
                </Link>
                <Link href={`/club/${match.awayTeam.slug ?? match.awayTeam.id}`} className="text-center text-sm font-bold text-foreground hover:text-accent transition-colors sm:text-base">
                  {match.awayTeam.name}
                </Link>
              </div>
            </div>

            {/* Broadcast info */}
            <div className="mt-6 flex items-center justify-center gap-2 border-t border-black/5 pt-5">
              <span className="text-xs font-medium uppercase tracking-wider text-muted-light">Kijk op:</span>
              {match.broadcasts.map((b) => (
                <BroadcastBadge key={b.name} broadcast={b} />
              ))}
            </div>

            {/* Unibet odds */}
            {match.odds && match.status === 'scheduled' && (
              <div className="mt-5 flex justify-center">
                <a
                  href={UNIBET_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[#147B45] px-4 py-2 text-sm font-bold text-white shadow-sm transition-all hover:bg-[#00531D] hover:shadow-md"
                >
                  <span className="flex items-center gap-1.5 border-r border-white/20 pr-2">
                    <span className="text-[#FFE71F]">1</span>
                    <span>{match.odds.home.toFixed(2)}</span>
                  </span>
                  <span className="flex items-center gap-1.5 border-r border-white/20 pr-2">
                    <span className="text-[#FFE71F]">X</span>
                    <span>{match.odds.draw.toFixed(2)}</span>
                  </span>
                  <span className="flex items-center gap-1.5">
                    <span className="text-[#FFE71F]">2</span>
                    <span>{match.odds.away.toFixed(2)}</span>
                  </span>
                  <span className="ml-1 rounded bg-[#FFE71F] px-2 py-0.5 text-xs font-extrabold text-[#00531D]">
                    Unibet
                  </span>
                </a>
              </div>
            )}
          </div>
        </section>
      </main>
    </>
  )
}
