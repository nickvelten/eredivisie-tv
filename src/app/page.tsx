import Link from 'next/link'
import Image from 'next/image'
import { TodayHighlight } from '@/components/TodayHighlight'
import { LiveScoreProvider } from '@/components/LiveScoreProvider'
import { fetchEredivisieData } from '@/lib/espn'
import { fetchLeaders } from '@/lib/espn-fetchers'

export const revalidate = 3600

export default async function Home() {
  const [{ standings, allMatches }, { topScorers }] = await Promise.all([
    fetchEredivisieData(),
    fetchLeaders(),
  ])

  const hasLive = allMatches.some((m) => m.status === 'live')

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'Eredivisie.tv',
    url: 'https://eredivisie.tv',
    description:
      'Bekijk alle Eredivisie wedstrijden en ontdek waar je ze live kunt zien op TV en online.',
    inLanguage: 'nl',
    publisher: {
      '@type': 'Organization',
      name: 'Eredivisie.tv',
      url: 'https://eredivisie.tv',
    },
  }

  const upcomingMatches = allMatches
    .filter((m) => m.status === 'scheduled')
    .slice(0, 10)
    .map((m) => ({
      '@context': 'https://schema.org',
      '@type': 'SportsEvent',
      name: `${m.homeTeam.name} vs ${m.awayTeam.name}`,
      startDate: m.date,
      homeTeam: { '@type': 'SportsTeam', name: m.homeTeam.name },
      awayTeam: { '@type': 'SportsTeam', name: m.awayTeam.name },
      location: { '@type': 'Place', name: 'Eredivisie' },
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/MixedEventAttendanceMode',
      offers: {
        '@type': 'Offer',
        name: 'Kijk live op ESPN',
        url: 'https://www.espn.nl',
      },
    }))

  const top5 = standings.slice(0, 5)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {upcomingMatches.map((match, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(match) }}
        />
      ))}
      <main className="flex-1">
        <LiveScoreProvider hasLiveMatches={hasLive}>
          <TodayHighlight matches={allMatches} />
        </LiveScoreProvider>

        {/* Compact standings */}
        {top5.length > 0 && (
          <section className="mx-auto w-full max-w-5xl px-4 py-10">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-2xl font-extrabold text-foreground">Stand</h2>
              <Link href="/stand" className="text-sm font-medium text-accent hover:underline">
                Volledige stand →
              </Link>
            </div>
            <div className="overflow-x-auto rounded-xl bg-white shadow-sm ring-1 ring-black/5">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b-2 border-accent/10 text-left text-[11px] font-bold uppercase tracking-wider text-muted">
                    <th className="px-4 py-3 w-8">#</th>
                    <th className="px-4 py-3">Club</th>
                    <th className="px-4 py-3 text-center">GS</th>
                    <th className="px-4 py-3 text-center">Pt</th>
                  </tr>
                </thead>
                <tbody>
                  {top5.map((entry) => (
                    <tr key={entry.club.id} className="border-b border-black/5">
                      <td className="px-4 py-2.5 font-bold text-muted">{entry.position}</td>
                      <td className="px-4 py-2.5">
                        <Link href={`/club/${entry.club.slug ?? entry.club.id}`} className="flex items-center gap-2 hover:text-accent transition-colors">
                          <Image src={entry.club.logo} alt={entry.club.name} width={20} height={20} />
                          <span className="font-semibold text-foreground">{entry.club.name}</span>
                        </Link>
                      </td>
                      <td className="px-4 py-2.5 text-center text-muted">{entry.played}</td>
                      <td className="px-4 py-2.5 text-center font-extrabold text-foreground">{entry.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Topscorer spotlight */}
        {topScorers.length > 0 && (
          <section className="mx-auto w-full max-w-5xl px-4 py-10">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-2xl font-extrabold text-foreground">Topscorer</h2>
              <Link href="/topscorers" className="text-sm font-medium text-accent hover:underline">
                Alle topscorers →
              </Link>
            </div>
            <div className="rounded-xl bg-white p-5 shadow-sm ring-1 ring-black/5">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-light text-lg font-extrabold text-accent">
                  1
                </div>
                <div>
                  <p className="text-lg font-bold text-foreground">{topScorers[0].name}</p>
                  <p className="text-sm text-muted">
                    {topScorers[0].goals} doelpunten in {topScorers[0].matches} wedstrijden
                  </p>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Quick links */}
        <section className="mx-auto w-full max-w-5xl px-4 py-10">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'Programma', href: '/programma', desc: 'Alle wedstrijden per speelronde' },
              { label: 'Uitslagen', href: '/uitslagen', desc: 'Resultaten per speelronde' },
              { label: 'Topscorers', href: '/topscorers', desc: 'Doelpunten & assists' },
              { label: 'Kijken', href: '/kijken', desc: 'Waar kijk je de Eredivisie?' },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-xl bg-white p-4 shadow-sm ring-1 ring-black/5 transition-all hover:shadow-md hover:ring-accent/20"
              >
                <p className="font-bold text-foreground">{item.label}</p>
                <p className="mt-1 text-xs text-muted">{item.desc}</p>
              </Link>
            ))}
          </div>
        </section>
      </main>
    </>
  )
}
