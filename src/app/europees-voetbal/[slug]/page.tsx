import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PageShell } from '@/components/PageShell'
import { Faq } from '@/components/Faq'
import { EuropeMatchList, EuropeNav, ZIGGO_FAQ } from '@/components/EuropeMatches'
import { Club } from '@/data/types'
import {
  competitionName,
  currentCompetitionOf,
  EUROPE_BROADCASTER,
  EUROPE_COMPETITIONS,
  EuropeCompetition,
  EuropeData,
  EuropeMatch,
  fetchEuropeData,
  findEuropeCompetition,
} from '@/lib/europe'
import { OG_DEFAULT_IMAGES } from '@/lib/og'
import { FaqItem, SITE_URL } from '@/lib/structured-data'
import { amsterdamDate, formatDutchDate, formatTime, isToday } from '@/lib/utils'

export const revalidate = 300

type Params = { params: Promise<{ slug: string }> }

// Competitions at build time; club pages render on first visit
export function generateStaticParams() {
  return EUROPE_COMPETITIONS.map((c) => ({ slug: c.slug }))
}

type Resolved =
  | { kind: 'competition'; competition: EuropeCompetition; europe: EuropeData; matches: EuropeMatch[]; dutch: EuropeMatch[] }
  | { kind: 'club'; club: Club; europe: EuropeData; matches: EuropeMatch[] }

async function resolve(slug: string): Promise<Resolved | null> {
  const europe = await fetchEuropeData()
  const competition = findEuropeCompetition(slug)
  if (competition) {
    const matches = europe.all.filter((m) => m.competition === competition.slug)
    return { kind: 'competition', competition, europe, matches, dutch: europe.dutch.filter((m) => m.competition === competition.slug) }
  }
  const club = europe.clubs.find((c) => c.slug === slug)
  if (!club) return null
  return { kind: 'club', club, europe, matches: europe.dutch.filter((m) => m.homeTeam.id === club.id || m.awayTeam.id === club.id) }
}

function meta(title: string, description: string, path: string): Metadata {
  const url = `${SITE_URL}${path}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: 'website', locale: 'nl_NL', siteName: 'Eredivisie.tv', images: OG_DEFAULT_IMAGES },
  }
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const r = await resolve(slug)
  if (!r) return { title: 'Niet gevonden | Eredivisie.tv' }
  if (r.kind === 'competition') {
    const name = r.competition.name
    const clubs = r.europe.clubs.filter((c) => r.dutch.some((m) => m.homeTeam.id === c.id || m.awayTeam.id === c.id)).map((c) => c.shortName)
    const who = clubs.length > 0 ? clubs.join(', ') : 'Nederlandse clubs'
    return meta(
      `${name} op TV vandaag: zender en tijden | Eredivisie.tv`,
      `Welke ${name}-wedstrijden zijn vandaag op TV en op welke zender? Alle wedstrijden van ${who} met aftraptijd, plus het programma van de speelronde.`,
      `/europees-voetbal/${slug}`
    )
  }
  const comp = currentCompetitionOf(r.club, r.matches)?.name ?? 'Europa'
  const name = r.club.name
  return meta(
    `${name} ${comp === 'Europa' ? 'in Europa' : comp} op TV: zender, datum en uitslagen | Eredivisie.tv`,
    `Wanneer speelt ${name} in de ${comp} en op welke zender? De Europese wedstrijden van ${name} met aftraptijd en tegenstander, live op ${EUROPE_BROADCASTER}.`,
    `/europees-voetbal/${slug}`
  )
}

/** The next matchday of a competition: the first upcoming date plus the day after (Tue/Wed, Wed/Thu). */
function nextMatchday(matches: EuropeMatch[]): EuropeMatch[] {
  const upcoming = matches.filter((m) => m.status !== 'finished')
  if (upcoming.length === 0) return []
  const first = Date.parse(amsterdamDate(upcoming[0].date))
  return upcoming.filter((m) => Date.parse(amsterdamDate(m.date)) - first <= 86_400_000).slice(0, 40)
}

export default async function EuropePage({ params }: Params) {
  const { slug } = await params
  const r = await resolve(slug)
  if (!r) notFound()
  const { data, clubs } = r.europe

  if (r.kind === 'competition') {
    const name = r.competition.name
    const today = r.matches.filter((m) => isToday(m.date))
    const todayDutch = today.filter((m) => r.dutch.includes(m))
    const upcomingDutch = r.dutch.filter((m) => m.status !== 'finished' && !isToday(m.date))
    const playedDutch = r.dutch.filter((m) => m.status === 'finished' && !isToday(m.date)).reverse().slice(0, 10)
    const rest = (today.length > 0 ? today : nextMatchday(r.matches)).filter((m) => !r.dutch.includes(m))
    const next = r.dutch.find((m) => m.status === 'scheduled')
    const faq: FaqItem[] = [
      {
        question: `Op welke zender is de ${name} te zien?`,
        answer: `Alle ${name}-wedstrijden zijn in Nederland live te zien op ${EUROPE_BROADCASTER}. Ziggo maakt een paar dagen vooraf bekend welke wedstrijd op welk kanaal staat.`,
      },
      {
        question: `Welke Nederlandse club speelt vandaag in de ${name}?`,
        answer:
          todayDutch.length > 0
            ? todayDutch.map((m) => `${m.homeTeam.name} – ${m.awayTeam.name} om ${formatTime(m.date)}`).join('; ') + '.'
            : next
              ? `Vandaag niet. De eerstvolgende is ${next.homeTeam.name} – ${next.awayTeam.name} op ${formatDutchDate(next.date)} om ${formatTime(next.date)}.`
              : `Er staat de komende weken geen Nederlandse club op het programma in de ${name}.`,
      },
      ...ZIGGO_FAQ,
    ]
    return (
      <PageShell data={data} breadcrumbs={[{ label: 'Europees voetbal', href: '/europees-voetbal' }, { label: name, href: `/europees-voetbal/${slug}` }]}>
        <EuropeNav active={slug} clubs={clubs} />
        <h1 className="pt-4 text-[2rem] font-extrabold leading-[1.05] text-foreground sm:text-5xl">{name} op TV</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          De {name}-wedstrijden van Nederlandse clubs en het programma van de speelronde, met aftraptijd. Alles is live op {EUROPE_BROADCASTER}.
        </p>
        {todayDutch.length > 0 && (
          <section className="w-full pt-6">
            <h2 className="text-3xl font-extrabold leading-tight text-foreground">Nederlandse clubs vandaag</h2>
            <EuropeMatchList matches={todayDutch} heading="h3" />
          </section>
        )}
        <section className="w-full pt-8">
          <h2 className="text-3xl font-extrabold leading-tight text-foreground">Nederlandse clubs: komende wedstrijden</h2>
          <EuropeMatchList matches={upcomingDutch} heading="h3" empty={`Geen Nederlandse club in de ${name} de komende weken.`} />
        </section>
        {rest.length > 0 && (
          <section className="w-full pt-8">
            <h2 className="text-3xl font-extrabold leading-tight text-foreground">{today.length > 0 ? `Alle ${name}-wedstrijden vandaag` : `Volgende speelronde ${name}`}</h2>
            <EuropeMatchList matches={rest} heading="h3" />
          </section>
        )}
        {playedDutch.length > 0 && (
          <section className="w-full pt-8">
            <h2 className="text-3xl font-extrabold leading-tight text-foreground">Uitslagen Nederlandse clubs</h2>
            <EuropeMatchList matches={playedDutch} heading="h3" />
          </section>
        )}
        <Faq title="Veelgestelde vragen" items={faq} />
      </PageShell>
    )
  }

  const { club, matches } = r
  const comp = currentCompetitionOf(club, matches)
  const upcoming = matches.filter((m) => m.status !== 'finished')
  const played = matches.filter((m) => m.status === 'finished').reverse()
  const next = upcoming[0]
  const opponent = (m: EuropeMatch) => (m.homeTeam.id === club.id ? m.awayTeam : m.homeTeam)
  const faq: FaqItem[] = [
    {
      question: `Wanneer speelt ${club.name} weer in Europa?`,
      answer: next
        ? `${next.homeTeam.name} – ${next.awayTeam.name} (${competitionName(next.competition)}) op ${formatDutchDate(next.date)} om ${formatTime(next.date)}.`
        : `De volgende Europese wedstrijd van ${club.name} staat nog niet op het programma.`,
    },
    {
      question: `Op welke zender is ${club.name} ${comp ? `in de ${comp.name}` : 'in Europa'} te zien?`,
      answer: `Op ${EUROPE_BROADCASTER}. Wedstrijden van Nederlandse clubs zijn ook gratis te zien met Ziggo Sport Free in de Ziggo GO-app.`,
    },
    ...ZIGGO_FAQ.slice(1),
  ]
  return (
    <PageShell data={data} breadcrumbs={[{ label: 'Europees voetbal', href: '/europees-voetbal' }, { label: club.name, href: `/europees-voetbal/${slug}` }]}>
      <EuropeNav active={slug} clubs={clubs} />
      <h1 className="pt-4 text-[2rem] font-extrabold leading-[1.05] text-foreground sm:text-5xl">
        {club.name} {comp ? `in de ${comp.name}` : 'in Europa'} op TV
      </h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        {next
          ? `Volgende wedstrijd: ${next.homeTeam.id === club.id ? 'thuis' : 'uit'} tegen ${opponent(next).name}, ${formatDutchDate(next.date)} om ${formatTime(next.date)} op ${EUROPE_BROADCASTER}.`
          : `${club.name} heeft de komende weken geen Europese wedstrijd.`}{' '}
        Voor de Eredivisie, zie <Link href={`/club/${club.slug}`} className="font-semibold text-accent hover:underline">{club.name} op TV</Link>.
      </p>
      <section className="w-full pt-8">
        <h2 className="text-3xl font-extrabold leading-tight text-foreground">Komende Europese wedstrijden</h2>
        <EuropeMatchList matches={upcoming} heading="h3" empty="Nog geen nieuwe Europese wedstrijd gepland." />
      </section>
      {played.length > 0 && (
        <section className="w-full pt-8">
          <h2 className="text-3xl font-extrabold leading-tight text-foreground">Europese uitslagen dit seizoen</h2>
          <EuropeMatchList matches={played} heading="h3" />
        </section>
      )}
      <Faq title="Veelgestelde vragen" items={faq} />
    </PageShell>
  )
}
