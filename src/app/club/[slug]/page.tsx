import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { slugToEspnId, slugToDisplayName, espnIdToSlug } from '@/data/club-mapping'
import { fetchClubMatches, fetchStandings } from '@/lib/espn-fetchers'
import { formatDutchDate, formatTime } from '@/lib/utils'
import { Breadcrumb } from '@/components/Breadcrumb'

export const revalidate = 3600

export async function generateStaticParams() {
  return Object.values(espnIdToSlug).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const name = slugToDisplayName[slug]
  if (!name) return {}
  return {
    title: `${name} — Eredivisie programma, uitslagen & stand`,
    description: `Bekijk het programma, de uitslagen en de stand van ${name} in de Eredivisie.`,
    alternates: { canonical: `https://eredivisie.tv/club/${slug}` },
  }
}

export default async function ClubPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const espnId = slugToEspnId[slug]
  if (!espnId) notFound()

  const [{ upcoming, recent }, standings] = await Promise.all([
    fetchClubMatches(espnId),
    fetchStandings(),
  ])

  const clubName = slugToDisplayName[slug] ?? slug
  const standing = standings.find((s) => s.club.id === espnId)

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SportsTeam',
    name: clubName,
    sport: 'Football',
    memberOf: {
      '@type': 'SportsOrganization',
      name: 'Eredivisie',
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <main className="flex-1">
        <div className="mx-auto w-full max-w-5xl px-4 pt-8">
          <Breadcrumb items={[{ label: 'Clubs', href: '/stand' }, { label: clubName }]} />
        </div>

        {/* Club header */}
        <section className="mx-auto w-full max-w-5xl px-4 py-8">
          <div className="flex items-center gap-5">
            {standing && (
              <Image src={standing.club.logo} alt={clubName} width={64} height={64} className="h-16 w-16" />
            )}
            <div>
              <h1 className="text-3xl font-extrabold text-foreground">{clubName}</h1>
              {standing && (
                <p className="mt-1 text-sm text-muted">
                  {standing.position}e plaats — {standing.points} punten — {standing.played} wedstrijden
                </p>
              )}
            </div>
          </div>

          {/* Season stats */}
          {standing && (
            <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-6">
              {[
                { label: 'Gewonnen', value: standing.won },
                { label: 'Gelijk', value: standing.drawn },
                { label: 'Verloren', value: standing.lost },
                { label: 'Goals voor', value: standing.goalsFor },
                { label: 'Goals tegen', value: standing.goalsAgainst },
                { label: 'Doelsaldo', value: `${standing.goalsFor - standing.goalsAgainst > 0 ? '+' : ''}${standing.goalsFor - standing.goalsAgainst}` },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl bg-white p-3 text-center shadow-sm ring-1 ring-black/5">
                  <p className="text-lg font-extrabold text-foreground">{stat.value}</p>
                  <p className="text-[11px] font-medium text-muted">{stat.label}</p>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Upcoming matches */}
        {upcoming.length > 0 && (
          <section className="mx-auto w-full max-w-5xl px-4 py-8">
            <h2 className="mb-4 text-xl font-extrabold text-foreground">Aankomende wedstrijden</h2>
            <div className="flex flex-col gap-2">
              {upcoming.map((match) => (
                <Link
                  key={match.id}
                  href={`/wedstrijd/${match.id}`}
                  className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm ring-1 ring-black/5 transition-all hover:shadow-md sm:px-5"
                >
                  <div className="flex items-center gap-2 sm:gap-3">
                    <Image src={match.homeTeam.logo} alt={match.homeTeam.name} width={24} height={24} className="h-5 w-5" />
                    <span className="text-xs font-bold text-foreground sm:text-sm">{match.homeTeam.shortName}</span>
                    <span className="text-[10px] text-muted-light">vs</span>
                    <span className="text-xs font-bold text-foreground sm:text-sm">{match.awayTeam.shortName}</span>
                    <Image src={match.awayTeam.logo} alt={match.awayTeam.name} width={24} height={24} className="h-5 w-5" />
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-accent">{formatTime(match.date)}</p>
                    <p className="text-[10px] text-muted-light">{formatDutchDate(match.date)}</p>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Recent results */}
        {recent.length > 0 && (
          <section className="mx-auto w-full max-w-5xl px-4 py-8">
            <h2 className="mb-4 text-xl font-extrabold text-foreground">Recente resultaten</h2>
            <div className="flex flex-col gap-2">
              {recent.map((match) => (
                <Link
                  key={match.id}
                  href={`/wedstrijd/${match.id}`}
                  className="flex items-center justify-between rounded-xl bg-white px-4 py-3 shadow-sm ring-1 ring-black/5 transition-all hover:shadow-md sm:px-5"
                >
                  <div className="flex items-center gap-2 sm:gap-3">
                    <Image src={match.homeTeam.logo} alt={match.homeTeam.name} width={24} height={24} className="h-5 w-5" />
                    <span className="text-xs font-bold text-foreground sm:text-sm">{match.homeTeam.shortName}</span>
                    <span className="text-[10px] text-muted-light">vs</span>
                    <span className="text-xs font-bold text-foreground sm:text-sm">{match.awayTeam.shortName}</span>
                    <Image src={match.awayTeam.logo} alt={match.awayTeam.name} width={24} height={24} className="h-5 w-5" />
                  </div>
                  {match.score && (
                    <span className="rounded-md bg-foreground/5 px-2.5 py-1 text-sm font-bold text-foreground">
                      {match.score.home} - {match.score.away}
                    </span>
                  )}
                </Link>
              ))}
            </div>
          </section>
        )}
      </main>
    </>
  )
}
