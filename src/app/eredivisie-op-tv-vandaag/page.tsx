import type { Metadata } from 'next'
import Link from 'next/link'
import { PageShell } from '@/components/PageShell'
import { TodayHighlight } from '@/components/TodayHighlight'
import { Providers } from '@/components/Providers'
import { Faq } from '@/components/Faq'
import { ShareButton } from '@/components/ShareButton'
import { DayTabs } from '@/components/DayTabs'
import { ThreeDayGuide } from '@/components/ThreeDayGuide'
import { RoundSchedule } from '@/components/RoundSchedule'
import { fetchEredivisieData } from '@/lib/espn'
import { matchStructuredData, SITE_URL, FaqItem } from '@/lib/structured-data'
import { formatDutchDate, formatTime, isSameDay, isToday, isUpcoming } from '@/lib/utils'
import { languageAlternates } from '@/lib/i18n'
import { countLabel, matchSummary, shortDay, tvOf } from '@/lib/seo'
import { fetchEuropeData } from '@/lib/europe'
import { EuropeMatchList } from '@/components/EuropeMatches'

export const revalidate = 300

// The answer (count, kickoffs, channels) goes in the title and description
export async function generateMetadata(): Promise<Metadata> {
  const [data, europe] = await Promise.all([fetchEredivisieData(), fetchEuropeData()])
  const today = data.allMatches.filter((m) => isToday(m.date)).sort((a, b) => a.date.localeCompare(b.date))
  const europeToday = europe.dutch.filter((m) => isToday(m.date))
  const next = data.allMatches.filter((m) => m.status === 'scheduled').sort((a, b) => a.date.localeCompare(b.date))[0]
  const day = shortDay(new Date().toISOString())
  const title =
    today.length > 0
      ? `Eredivisie op TV vandaag (${day}): ${countLabel(today.length)}, tijden en zenders | Eredivisie.tv`
      : `Eredivisie op TV vandaag (${day}): programma en zenders | Eredivisie.tv`
  const europeLine = europeToday.length > 0 ? ` Vandaag in Europa: ${europeToday.map((m) => `${m.homeTeam.shortName} – ${m.awayTeam.shortName} ${formatTime(m.date)}`).join(', ')} op Ziggo Sport.` : ''
  const description =
    today.length > 0
      ? `Vandaag live op ESPN: ${matchSummary(today)}.${europeLine} Plus waar je ESPN kijkt en wat het kost.`
      : `Vandaag geen Eredivisie.${next ? ` Eerstvolgende: ${next.homeTeam.shortName} – ${next.awayTeam.shortName}, ${shortDay(next.date)} om ${formatTime(next.date)} op ${tvOf(next)}.` : ''}${europeLine}`
  return {
    title,
    description,
    alternates: { canonical: `${SITE_URL}/eredivisie-op-tv-vandaag`, languages: languageAlternates('/eredivisie-op-tv-vandaag', '/en/today') },
    openGraph: { title, description, url: `${SITE_URL}/eredivisie-op-tv-vandaag`, type: 'website', locale: 'nl_NL', siteName: 'Eredivisie.tv' },
  }
}

export default async function OpTvVandaagPage() {
  const [data, europe] = await Promise.all([fetchEredivisieData(), fetchEuropeData()])
  const today = data.allMatches.filter((m) => isToday(m.date))
  const europeToday = europe.dutch.filter((m) => isToday(m.date))
  const next = data.allMatches
    .filter((m) => m.status === 'scheduled')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())[0]

  // No match today: TodayHighlight shows the next match day, the rest of that round follows
  const nextDayIds = today.length === 0 && next ? data.allMatches.filter((m) => isSameDay(m.date, next.date)).map((m) => m.id) : []
  const nextRound = next ? data.matchweeks.find((w) => w.matches.some((m) => m.id === next.id)) : undefined
  const restOfRound = nextRound ? nextRound.matches.some((m) => isUpcoming(m) && !nextDayIds.includes(m.id)) : false

  const faq: FaqItem[] = [
    {
      question: 'Welke Eredivisie-wedstrijden zijn vandaag op TV?',
      answer:
        today.length > 0
          ? today.map((m) => `${m.homeTeam.name} – ${m.awayTeam.name} om ${formatTime(m.date)} op ${m.broadcasts.find((b) => b.type === 'tv')?.name ?? 'ESPN'}`).join('; ') + '.'
          : next
            ? `Vandaag wordt er geen Eredivisie gespeeld. De eerstvolgende wedstrijd is ${next.homeTeam.name} – ${next.awayTeam.name} op ${formatDutchDate(next.date)} om ${formatTime(next.date)}.`
            : 'Vandaag wordt er geen Eredivisie gespeeld.',
    },
    {
      question: 'Op welke zender is de Eredivisie te zien?',
      answer:
        'Alle Eredivisie-wedstrijden zijn live te zien bij ESPN, verdeeld over ESPN 1, ESPN 2, ESPN 3 en ESPN 4. De topper van een speelmoment staat meestal op ESPN 1.',
    },
    {
      question: 'Kan ik de Eredivisie gratis kijken?',
      answer:
        'Nee, live wedstrijden zijn alleen te zien met ESPN via een tv-provider. Bij Ziggo zit ESPN in elk tv-pakket; bij Odido kan het ook met een dagpas. Samenvattingen zijn na afloop gratis te zien bij NOS Studio Sport.',
    },
    {
      question: 'Hoe kijk ik de Eredivisie online?',
      answer: 'Met ESPN via je provider kijk je in de ESPN Watch-app of de app van je provider (zoals Ziggo GO, KPN TV+ of de CANAL+ app) op je telefoon, tablet, laptop of smart-tv.',
    },
  ]

  return (
    <PageShell data={data} breadcrumbs={[{ label: 'Op TV vandaag', href: '/eredivisie-op-tv-vandaag' }]}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify((today.length > 0 ? today : []).flatMap(matchStructuredData)) }}
      />
      <DayTabs active="/eredivisie-op-tv-vandaag" />
      <h1 className="pt-4 text-[2rem] font-extrabold leading-[1.05] text-foreground sm:text-5xl">Eredivisie op TV vandaag</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        {today.length > 0
          ? `Vandaag ${today.length === 1 ? 'is er 1 Eredivisie-wedstrijd' : `zijn er ${today.length} Eredivisie-wedstrijden`} live op ESPN.`
          : 'Vandaag geen Eredivisie. Hieronder de eerstvolgende wedstrijden.'}{' '}
        Bekijk het hele <Link href="/programma" className="font-semibold text-accent hover:underline">programma</Link>.
      </p>
      <div className="mt-4">
        <ShareButton
          url={`${SITE_URL}/eredivisie-op-tv-vandaag`}
          text={today.length > 0 ? `Eredivisie vandaag op TV: ${today.map((m) => `${formatTime(m.date)} ${m.homeTeam.shortName}-${m.awayTeam.shortName}`).join(', ')}` : 'Eredivisie op TV vandaag'}
          label="Deel het programma"
        />
      </div>
      {europeToday.length > 0 && (
        <section className="w-full pt-6">
          <h2 className="text-3xl font-extrabold leading-tight text-foreground">Vandaag in Europa</h2>
          <p className="mt-1 text-sm text-muted">
            Nederlandse clubs in Europa zijn live op Ziggo Sport. <Link href="/europees-voetbal" className="font-semibold text-accent hover:underline">Al het Europese voetbal</Link>
          </p>
          <EuropeMatchList matches={europeToday} heading="h3" />
        </section>
      )}
      <TodayHighlight matches={data.allMatches} standings={data.standings} />
      {today.length > 0 ? (
        <ThreeDayGuide matches={data.allMatches} startOffset={1} />
      ) : (
        restOfRound && <RoundSchedule matchweeks={data.matchweeks} mode="upcoming" title="Verder deze speelronde" excludeIds={nextDayIds} />
      )}
      <Providers />
      <Faq title="Veelgestelde vragen" items={faq} />
    </PageShell>
  )
}
