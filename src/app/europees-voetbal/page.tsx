import type { Metadata } from 'next'
import Link from 'next/link'
import { PageShell } from '@/components/PageShell'
import { Faq } from '@/components/Faq'
import { EuropeMatchList, EuropeNav, ZIGGO_FAQ } from '@/components/EuropeMatches'
import { competitionName, EUROPE_BROADCASTER, EUROPE_COMPETITIONS, fetchEuropeData } from '@/lib/europe'
import { OG_DEFAULT_IMAGES } from '@/lib/og'
import { FaqItem, SITE_URL } from '@/lib/structured-data'
import { formatDutchDate, formatTime, isToday, isUpcoming } from '@/lib/utils'

export const revalidate = 300

const url = `${SITE_URL}/europees-voetbal`

export async function generateMetadata(): Promise<Metadata> {
  const { clubs } = await fetchEuropeData()
  const names = clubs.slice(0, 4).map((c) => c.shortName)
  const who = names.length > 1 ? `${names.slice(0, -1).join(', ')} en ${names[names.length - 1]}` : 'Nederlandse clubs'
  const title = `Europees voetbal op TV: ${who} in Europa, zender en tijden | Eredivisie.tv`
  const description = `Wanneer en op welke zender spelen ${who} in de Champions League, Europa League en Conference League? Alle wedstrijden met aftraptijd, plus de uitslagen.`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: 'website', locale: 'nl_NL', siteName: 'Eredivisie.tv', images: OG_DEFAULT_IMAGES },
  }
}

export default async function EuropeesVoetbalPage() {
  const { data, dutch, clubs } = await fetchEuropeData()
  const today = dutch.filter((m) => isToday(m.date))
  const upcoming = dutch.filter((m) => isUpcoming(m) && !isToday(m.date))
  const played = dutch.filter((m) => m.status === 'finished' && !isToday(m.date)).reverse().slice(0, 12)
  const next = dutch.find((m) => m.status === 'scheduled')

  const faq: FaqItem[] = [
    {
      question: 'Op welke zender is Europees voetbal te zien?',
      answer: `${EUROPE_BROADCASTER} heeft in Nederland de rechten op de Champions League, Europa League en Conference League, tot en met het seizoen 2030/31. Er is dus geen Europees clubvoetbal op ESPN of NPO.`,
    },
    {
      question: 'Welke Nederlandse club speelt vandaag in Europa?',
      answer:
        today.length > 0
          ? today.map((m) => `${m.homeTeam.name} – ${m.awayTeam.name} (${competitionName(m.competition)}) om ${formatTime(m.date)}`).join('; ') + '.'
          : next
            ? `Vandaag niet. De eerstvolgende is ${next.homeTeam.name} – ${next.awayTeam.name} (${competitionName(next.competition)}) op ${formatDutchDate(next.date)} om ${formatTime(next.date)}.`
            : 'Vandaag speelt er geen Nederlandse club in Europa.',
    },
    ...ZIGGO_FAQ,
  ]

  return (
    <PageShell data={data} breadcrumbs={[{ label: 'Europees voetbal', href: '/europees-voetbal' }]}>
      <EuropeNav clubs={clubs} />
      <h1 className="pt-4 text-[2rem] font-extrabold leading-[1.05] text-foreground sm:text-5xl">Europees voetbal op TV</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Alle wedstrijden van Nederlandse clubs in de Champions League, Europa League en Conference League, met aftraptijd. Alles is live te zien op {EUROPE_BROADCASTER}.
        {clubs.length > 0 && ` Dit seizoen in Europa: ${clubs.map((c) => c.name).join(', ')}.`}
      </p>

      {today.length > 0 && (
        <section className="w-full pt-6">
          <h2 className="text-3xl font-extrabold leading-tight text-foreground">Vandaag op TV</h2>
          <EuropeMatchList matches={today} heading="h3" />
        </section>
      )}

      <section className="w-full pt-8">
        <h2 className="text-3xl font-extrabold leading-tight text-foreground">Komende wedstrijden</h2>
        <EuropeMatchList matches={upcoming} heading="h3" empty="Er staan de komende weken geen Europese wedstrijden van Nederlandse clubs gepland." />
      </section>

      {played.length > 0 && (
        <section className="w-full pt-8">
          <h2 className="text-3xl font-extrabold leading-tight text-foreground">Laatste uitslagen</h2>
          <EuropeMatchList matches={played} heading="h3" />
        </section>
      )}

      <section className="w-full pt-8">
        <h2 className="mb-3 text-3xl font-extrabold leading-tight text-foreground">Per competitie</h2>
        <ul className="grid gap-3 sm:grid-cols-3">
          {EUROPE_COMPETITIONS.map((c) => (
            <li key={c.slug}>
              <Link href={`/europees-voetbal/${c.slug}`} className="block rounded-xl bg-card px-4 py-3 text-sm font-semibold text-foreground shadow-sm ring-1 ring-border hover:ring-accent/40">
                {c.name} op TV →
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <Faq title="Veelgestelde vragen" items={faq} />
    </PageShell>
  )
}
