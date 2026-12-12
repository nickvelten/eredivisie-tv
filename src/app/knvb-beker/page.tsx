import type { Metadata } from 'next'
import Link from 'next/link'
import { PageShell } from '@/components/PageShell'
import { MatchCard, MatchGrid } from '@/components/MatchCard'
import { Faq } from '@/components/Faq'
import { CupRound, fetchCupSeason, fetchEredivisieData } from '@/lib/espn'
import { FaqItem, matchStructuredData, SITE_URL } from '@/lib/structured-data'
import { OG_DEFAULT_IMAGES } from '@/lib/og'
import { formatDateRange, formatDutchDate, formatTime } from '@/lib/utils'

export const revalidate = 300

const url = `${SITE_URL}/knvb-beker`

/** The round that is being played now or comes next; else the last one played. */
function currentRound(rounds: CupRound[]): CupRound | undefined {
  return rounds.find((r) => r.matches.some((m) => m.status !== 'finished')) ?? rounds[rounds.length - 1]
}

export async function generateMetadata(): Promise<Metadata> {
  const rounds = await fetchCupSeason()
  const round = currentRound(rounds)
  const open = round?.matches.some((m) => m.status !== 'finished')
  const title = round
    ? `KNVB Beker op TV: ${round.name.toLowerCase()} ${open ? 'programma' : 'uitslagen'}, zender en speelschema | Eredivisie.tv`
    : 'KNVB Beker op TV: speelschema, zender en uitslagen | Eredivisie.tv'
  const description = round && open
    ? `De ${round.name.toLowerCase()} van de KNVB Beker: ${formatDateRange(round.from, round.to)}. Alle wedstrijden met aftraptijd en zender, plus de uitslagen van eerdere rondes.`
    : 'Wanneer en op welke zender is de KNVB Beker te zien? Het speelschema per ronde, aftraptijden en alle uitslagen van dit seizoen.'
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: { title, description, url, type: 'website', locale: 'nl_NL', siteName: 'Eredivisie.tv', images: OG_DEFAULT_IMAGES },
  }
}

export default async function BekerPage() {
  const [data, rounds] = await Promise.all([fetchEredivisieData(), fetchCupSeason()])
  const round = currentRound(rounds)
  const upcoming = rounds.flatMap((r) => r.matches).filter((m) => m.status !== 'finished')
  const next = upcoming[0]
  const final = rounds.find((r) => r.name === 'Finale')
  const eredivisieIds = new Set(data.clubs.map((c) => c.id))
  // Eredivisie clubs with a tie still to play
  const stillIn = data.clubs.filter((c) => upcoming.some((m) => m.homeTeam.id === c.id || m.awayTeam.id === c.id))
  // Newest round first: what is on now sits at the top
  const ordered = [...rounds].reverse()

  const faq: FaqItem[] = [
    {
      question: 'Op welke zender is de KNVB Beker te zien?',
      answer: 'De KNVB Beker is in Nederland live te zien bij ESPN, op tv en online in de ESPN Watch-app of de app van je tv-provider.',
    },
    {
      question: 'Wanneer is de volgende bekerwedstrijd?',
      answer: next
        ? `${next.homeTeam.name} – ${next.awayTeam.name} op ${formatDutchDate(next.date)} om ${formatTime(next.date)}.`
        : 'Er staan op dit moment geen bekerwedstrijden in het gepubliceerde programma. De volgende ronde verschijnt hier zodra de wedstrijden zijn vastgesteld.',
    },
    {
      question: 'Hoe werkt de KNVB Beker?',
      answer: 'Elke ronde is één wedstrijd. Staat het na 90 minuten gelijk, dan volgen een verlenging en zo nodig strafschoppen. Na elke ronde wordt geloot voor de volgende, tot en met de finale.',
    },
    {
      question: 'Waar en wanneer is de bekerfinale?',
      answer: final
        ? `De finale is op ${formatDutchDate(final.from)} om ${formatTime(final.from)}. Hij wordt traditioneel gespeeld in De Kuip in Rotterdam.`
        : 'De bekerfinale wordt in het voorjaar gespeeld, traditioneel in De Kuip in Rotterdam.',
    },
    {
      question: 'Wat krijgt de winnaar van de KNVB Beker?',
      answer: 'De bekerwinnaar plaatst zich voor Europees voetbal en speelt aan het begin van het volgende seizoen de Johan Cruijff Schaal tegen de landskampioen.',
    },
  ]

  return (
    <PageShell data={data} breadcrumbs={[{ label: 'KNVB Beker', href: '/knvb-beker' }]}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(upcoming.slice(0, 16).flatMap(matchStructuredData)) }} />

      <section className="w-full pt-6">
        <div className="topbar relative overflow-hidden rounded-2xl px-5 py-6 shadow-sm sm:px-8 sm:py-8">
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_90%_at_50%_0%,rgba(255,255,255,0.16),transparent_70%)] dark:bg-black/25" />
          <div className="relative">
            <h1 className="text-[2rem] font-extrabold leading-[1.05] text-foreground sm:text-5xl">KNVB Beker op TV</h1>
            {round ? (
              <p className="mt-2 text-sm text-muted">
                <span className="font-semibold text-foreground">{round.name}</span> · {formatDateRange(round.from, round.to)}
              </p>
            ) : (
              <p className="mt-2 text-sm text-muted">Speelschema, zender en uitslagen</p>
            )}
          </div>
        </div>
      </section>

      <p className="mt-4 max-w-2xl text-sm text-foreground">
        De KNVB Beker is het nationale bekertoernooi: profclubs en amateurs in één knock-outtoernooi, elke ronde één wedstrijd. Alle wedstrijden zijn live bij ESPN.
        {stillIn.length > 0 && ` Nog ${stillIn.length} Eredivisie-club${stillIn.length === 1 ? '' : 's'} met een bekerduel op het programma.`}
      </p>

      {stillIn.length > 0 && (
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted">
          {stillIn.map((c, i) => (
            <span key={c.id}>
              {i > 0 && ' · '}
              <Link href={`/club/${c.slug}`} className="font-semibold text-accent hover:underline">{c.shortName}</Link>
            </span>
          ))}
        </p>
      )}

      {rounds.length === 0 && <p className="py-8 text-sm text-muted">ESPN heeft nog geen bekerwedstrijden voor dit seizoen gepubliceerd.</p>}

      {ordered.map((r) => {
        const open = r.matches.filter((m) => m.status !== 'finished')
        const played = r.matches.filter((m) => m.status === 'finished')
        // Eredivisie clubs first in a round full of amateur ties
        const rank = (m: (typeof r.matches)[number]) => (eredivisieIds.has(m.homeTeam.id) ? 0 : 1) + (eredivisieIds.has(m.awayTeam.id) ? 0 : 1)
        const list = [...open, ...played.sort((a, b) => rank(a) - rank(b) || b.date.localeCompare(a.date))]
        const heading = (
          <>
            <h2 className="text-3xl font-extrabold leading-tight text-foreground">{r.name}</h2>
            <span className="text-sm text-muted">
              {formatDateRange(r.from, r.to)} · {played.length === r.matches.length ? `${r.matches.length} wedstrijden gespeeld` : `${open.length} van ${r.matches.length} nog te spelen`}
            </span>
          </>
        )
        const grid = (
          <MatchGrid>
            {list.map((m) => (
              <MatchCard key={m.id} match={m} link={false} showDate />
            ))}
          </MatchGrid>
        )
        // Amateur qualifying rounds stay folded: they matter for the record, not for most readers
        return r.preliminary && open.length === 0 ? (
          <details key={r.slug} className="group w-full pt-10">
            <summary className="flex cursor-pointer list-none flex-wrap items-baseline justify-between gap-x-4 gap-y-1 [&::-webkit-details-marker]:hidden">
              {heading}
              <span className="text-sm font-semibold text-accent group-open:hidden">Toon uitslagen</span>
            </summary>
            <div className="pt-4">{grid}</div>
          </details>
        ) : (
          <section key={r.slug} className="w-full pt-10">
            <div className="mb-4 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">{heading}</div>
            {grid}
          </section>
        )
      })}

      <Faq title="KNVB Beker: veelgestelde vragen" items={faq} />
    </PageShell>
  )
}
