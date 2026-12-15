import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PageShell } from '@/components/PageShell'
import { MatchCard, MatchGrid } from '@/components/MatchCard'
import { Faq } from '@/components/Faq'
import { fetchCompetition, fetchEredivisieData } from '@/lib/espn'
import { FaqItem, matchStructuredData, SITE_URL } from '@/lib/structured-data'
import { OG_DEFAULT_IMAGES } from '@/lib/og'
import { formatDutchDate, formatTime, isUpcoming } from '@/lib/utils'

type Params = { params: Promise<{ slug: string }> }

export const revalidate = 300

const PATH = '/eerste-divisie'

async function load(slug: string) {
  const competition = await fetchCompetition('ned.2')
  const club =
    competition.standings.find((s) => s.club.slug === slug)?.club ??
    competition.matches.flatMap((m) => [m.homeTeam, m.awayTeam]).find((c) => c.slug === slug)
  if (!club) return null
  const own = competition.matches.filter((m) => m.homeTeam.id === club.id || m.awayTeam.id === club.id)
  const upcoming = own.filter((m) => isUpcoming(m)).sort((a, b) => a.date.localeCompare(b.date))
  const played = own.filter((m) => m.status === 'finished').sort((a, b) => b.date.localeCompare(a.date))
  const standing = competition.standings.find((s) => s.club.id === club.id)
  return { competition, club, upcoming, played, standing }
}

export async function generateStaticParams() {
  const competition = await fetchCompetition('ned.2')
  return competition.standings.map((s) => ({ slug: s.club.slug }))
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const r = await load((await params).slug)
  if (!r) return { title: 'Club niet gevonden | Eredivisie.tv' }
  const { club, upcoming, standing } = r
  const next = upcoming[0]
  const title = next
    ? `${club.name} op TV: ${formatDutchDate(next.date)} tegen ${next.homeTeam.id === club.id ? next.awayTeam.name : next.homeTeam.name} | Eredivisie.tv`
    : `${club.name} op TV: programma en stand Eerste Divisie | Eredivisie.tv`
  const description = `${club.name} in de Eerste Divisie (Keuken Kampioen Divisie)${standing ? `, nu ${standing.position}e met ${standing.points} punten` : ''}. Het programma met aftraptijd en zender, de uitslagen en de stand.`
  const url = `${SITE_URL}${PATH}/${club.slug}`
  // Without matches in the window the page has little to say: keep it out of the index
  const thin = upcoming.length === 0 && r.played.length === 0
  return {
    title,
    description,
    alternates: { canonical: url },
    robots: thin ? { index: false, follow: true } : undefined,
    openGraph: { title, description, url, type: 'website', locale: 'nl_NL', siteName: 'Eredivisie.tv', images: OG_DEFAULT_IMAGES },
  }
}

/** Club page for an Eerste Divisie club: programme with channel, results and its place in the table. */
export default async function KkdClubPage({ params }: Params) {
  const r = await load((await params).slug)
  if (!r) notFound()
  const { competition, club, upcoming, played, standing } = r
  const [data] = await Promise.all([fetchEredivisieData()])
  const next = upcoming[0]
  const around = standing
    ? competition.standings.slice(Math.max(0, standing.position - 3), Math.max(0, standing.position - 3) + 5)
    : []
  const faq: FaqItem[] = [
    {
      question: `Op welke zender is ${club.name} te zien?`,
      answer: `Alle wedstrijden in de Eerste Divisie zijn live te zien bij ESPN, op tv en in de ESPN Watch-app.${next ? ` De volgende wedstrijd van ${club.name} is ${formatDutchDate(next.date)} om ${formatTime(next.date)}.` : ''}`,
    },
  ]
  if (standing) faq.push({ question: `Waar staat ${club.name} in de Eerste Divisie?`, answer: `${club.name} staat ${standing.position}e met ${standing.points} punten uit ${standing.played} wedstrijden.` })

  return (
    <PageShell
      data={data}
      sidebar={false}
      breadcrumbs={[{ label: 'Eerste Divisie', href: PATH }, { label: club.name, href: `${PATH}/${club.slug}` }]}
      nav={[
        { label: 'Programma', href: `${PATH}#programma` },
        { label: 'Stand', href: `${PATH}#stand` },
        { label: club.shortName, href: `${PATH}/${club.slug}` },
      ]}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(upcoming.slice(0, 6).flatMap(matchStructuredData)) }} />
      <div className="flex items-center gap-4 pt-6">
        <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full bg-white shadow-sm ring-1 ring-border">
          <Image src={club.logo} alt="" width={48} height={48} className="h-12 w-12 object-contain" />
        </span>
        <div>
          <h1 className="text-[2rem] font-extrabold leading-[1.05] text-foreground sm:text-5xl">{club.name} op TV</h1>
          <p className="mt-1 text-sm text-muted">
            Eerste Divisie{standing ? ` · ${standing.position}e met ${standing.points} punten` : ''}
          </p>
        </div>
      </div>

      {upcoming.length > 0 ? (
        <section className="w-full pt-8">
          <h2 className="mb-4 text-3xl font-extrabold leading-tight text-foreground">Programma</h2>
          <MatchGrid>
            {upcoming.slice(0, 6).map((m) => (
              <MatchCard key={m.id} match={m} link={false} showDate />
            ))}
          </MatchGrid>
        </section>
      ) : (
        <p className="pt-8 text-sm text-muted">Er staan de komende weken geen wedstrijden van {club.name} gepland.</p>
      )}

      {around.length > 0 && (
        <section className="w-full pt-8">
          <h2 className="mb-4 text-3xl font-extrabold leading-tight text-foreground">In de stand</h2>
          <ol className="max-w-xl overflow-hidden rounded-xl bg-card text-sm shadow-sm ring-1 ring-border">
            {around.map((s) => (
              <li key={s.club.id} className={`flex items-center gap-3 border-t border-border px-4 py-2 first:border-t-0 ${s.club.id === club.id ? 'bg-accent-light font-bold' : ''}`}>
                <span className="w-5 tabular-nums text-muted">{s.position}</span>
                <Image src={s.club.logo} alt="" width={18} height={18} className="h-[18px] w-[18px]" />
                <Link href={`${PATH}/${s.club.slug}`} className="min-w-0 flex-1 truncate text-foreground hover:text-accent">{s.club.name}</Link>
                <span className="text-xs text-muted">{s.played} gs</span>
                <span className="w-8 text-right font-display text-base font-bold tabular-nums text-foreground">{s.points}</span>
              </li>
            ))}
          </ol>
          <Link href={`${PATH}#stand`} className="mt-3 inline-block text-sm font-semibold text-accent hover:underline">Hele stand Eerste Divisie →</Link>
        </section>
      )}

      {played.length > 0 && (
        <section className="w-full pt-8">
          <h2 className="mb-4 text-3xl font-extrabold leading-tight text-foreground">Uitslagen</h2>
          <MatchGrid rows>
            {played.slice(0, 6).map((m) => (
              <MatchCard key={m.id} match={m} link={false} row />
            ))}
          </MatchGrid>
        </section>
      )}

      <Faq title={`Veelgestelde vragen over ${club.name}`} items={faq} />
    </PageShell>
  )
}
