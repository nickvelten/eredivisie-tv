import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { PageShell } from '@/components/PageShell'
import { MatchCard, MatchGrid } from '@/components/MatchCard'
import { Faq } from '@/components/Faq'
import { fetchEredivisieData } from '@/lib/espn'
import { CHANNELS, findChannel, NUMBERS_CHECKED } from '@/lib/channels'
import { OG_DEFAULT_IMAGES } from '@/lib/og'
import { SITE_URL } from '@/lib/structured-data'
import { relativeDay, shortDay } from '@/lib/seo'
import { formatDutchDate, formatTime, groupMatchesByDate, isUpcoming } from '@/lib/utils'
import { tabLink, tabRow } from '@/lib/tabs'

export const revalidate = 300
export const dynamicParams = false

export function generateStaticParams() {
  return CHANNELS.map((c) => ({ slug: c.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const channel = findChannel((await params).slug)
  if (!channel) return {}
  const data = await fetchEredivisieData()
  const upcoming = data.allMatches
    .filter((m) => isUpcoming(m) && m.broadcasts.some((b) => b.type === 'tv' && b.name === channel.name))
    .sort((a, b) => a.date.localeCompare(b.date))
  const next = upcoming[0]
  const n = channel.numbers
  const title = next
    ? `${channel.name} programma: ${relativeDay(next.date)} ${next.homeTeam.shortName} – ${next.awayTeam.shortName} om ${formatTime(next.date)} | Eredivisie.tv`
    : `Eredivisie op ${channel.name}: welke wedstrijden zijn er te zien? | Eredivisie.tv`
  const description = next
    ? `Eredivisie op ${channel.name}: ${upcoming.slice(0, 3).map((m) => `${shortDay(m.date)} ${m.homeTeam.shortName} – ${m.awayTeam.shortName} ${formatTime(m.date)}`).join(', ')}. Kanaalnummer: Ziggo ${n.Ziggo.split(' ')[0]}, KPN ${n.KPN}, Odido ${n.Odido}.`
    : `Welke Eredivisie-wedstrijden zijn op ${channel.name}? De komende wedstrijden met aftraptijd, plus waar je ${channel.name} kunt kijken.`
  const url = `${SITE_URL}/zender/${channel.slug}`
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: 'website', locale: 'nl_NL', siteName: 'Eredivisie.tv', images: OG_DEFAULT_IMAGES },
  }
}

export default async function ZenderPage({ params }: { params: Promise<{ slug: string }> }) {
  const channel = findChannel((await params).slug)
  if (!channel) notFound()
  const data = await fetchEredivisieData()
  const upcoming = data.allMatches
    .filter((m) => isUpcoming(m) && m.broadcasts.some((b) => b.type === 'tv' && b.name === channel.name))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 12)
  const days = [...groupMatchesByDate(upcoming)]
  const next = upcoming[0]

  return (
    <PageShell data={data} breadcrumbs={[{ label: channel.name, href: `/zender/${channel.slug}` }]}>
      <nav aria-label="Zenders" className={`${tabRow} mt-4`}>
        {CHANNELS.map((c) => (
          <Link
            key={c.slug}
            href={`/zender/${c.slug}`}
            aria-current={c.slug === channel.slug ? 'page' : undefined}
            className={tabLink(c.slug === channel.slug)}
          >
            {c.name}
          </Link>
        ))}
      </nav>
      <h1 className="pt-4 text-[2rem] font-extrabold leading-[1.05] text-foreground sm:text-5xl">Eredivisie op {channel.name}</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        {channel.name} is {channel.blurb}.{' '}
        {next
          ? `Eerstvolgende wedstrijd: ${next.homeTeam.name} – ${next.awayTeam.name}, ${formatDutchDate(next.date)} om ${formatTime(next.date)}.`
          : 'Er staan nu geen Eredivisie-wedstrijden op dit kanaal gepland.'}
      </p>
      <p className="mt-2 max-w-2xl text-xs text-muted">
        De zender per wedstrijd is onze verwachting op basis van de stand en het tijdslot. ESPN maakt de definitieve indeling kort voor de speelronde bekend.
        Alle wedstrijden zijn ook te zien in de ESPN Watch-app.
      </p>
      <section aria-labelledby="kanaalnummers" className="w-full pt-6">
        <h2 id="kanaalnummers" className="text-2xl font-extrabold leading-tight text-foreground">Op welk kanaal zit {channel.name}?</h2>
        <dl className="mt-3 grid max-w-xl grid-cols-3 overflow-hidden rounded-xl bg-card shadow-sm ring-1 ring-border">
          {Object.entries(channel.numbers).map(([provider, nr]) => (
            <div key={provider} className="border-l border-border px-4 py-3 first:border-l-0">
              <dt className="text-xs font-semibold uppercase tracking-wider text-muted">{provider}</dt>
              <dd className="font-display text-3xl font-bold leading-tight tabular-nums text-foreground">{nr.split(' ')[0]}</dd>
              {nr.includes('ook') && <dd className="text-[11px] text-muted">{nr.replace(/^\d+ \((.*)\)$/, '$1')}</dd>}
            </div>
          ))}
        </dl>
        <p className="mt-2 text-xs text-muted">Gecontroleerd in {NUMBERS_CHECKED}. Het nummer kan per regio of ontvanger verschillen; bij CANAL+ staat ESPN in de sportreeks van de zenderlijst.</p>
      </section>
      {days.map(([day, list]) => (
        <section key={day} className="w-full py-6">
          <h2 className="mb-4 text-2xl font-extrabold leading-tight text-foreground">{formatDutchDate(list[0].date)}</h2>
          <MatchGrid>
            {list.map((m) => (
              <MatchCard key={m.id} match={m} />
            ))}
          </MatchGrid>
        </section>
      ))}
      <Faq
        title="Veelgestelde vragen"
        items={[
          {
            question: `Waar kan ik ${channel.name} kijken?`,
            answer: `${channel.name} zit bij Ziggo in elk digitaal tv-pakket. Bij KPN, Odido en Canal Digitaal neem je ESPN Compleet af. Online kijk je via de ESPN Watch-app of de app van je provider.`,
          },
          ...Object.entries(channel.numbers).map(([provider, nr]) => ({
            question: `Op welk kanaal is ${channel.name} bij ${provider}?`,
            answer: `${channel.name} zit bij ${provider} op kanaal ${nr}. Het nummer kan per regio of ontvanger verschillen.`,
          })),
          {
            question: `Welke Eredivisie-wedstrijd is als eerste op ${channel.name}?`,
            answer: next
              ? `${next.homeTeam.name} – ${next.awayTeam.name} op ${formatDutchDate(next.date)} om ${formatTime(next.date)}.`
              : `Er staat op dit moment geen Eredivisie-wedstrijd op ${channel.name} gepland.`,
          },
        ]}
      />
      <p className="pb-8 text-sm text-muted">
        Bekijk ook <Link href="/eredivisie-op-tv-vandaag" className="font-semibold text-accent hover:underline">Eredivisie op TV vandaag</Link> en{' '}
        <Link href="/gids/espn-abonnement-vergelijken" className="font-semibold text-accent hover:underline">ESPN-abonnementen vergeleken</Link>.
      </p>
    </PageShell>
  )
}
