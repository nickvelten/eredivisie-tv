import Image from 'next/image'
import Link from 'next/link'
import { Club } from '@/data/types'
import { EuropeMatch, competitionName, EUROPE_COMPETITIONS } from '@/lib/europe'
import { formatDutchDate, groupMatchesByDate } from '@/lib/utils'
import { MatchCard, MatchGrid } from './MatchCard'

/** European matches grouped by day, with the competition on each card. There are no match pages for these. */
export function EuropeMatchList({ matches, heading = 'h2', empty }: { matches: EuropeMatch[]; heading?: 'h2' | 'h3'; empty?: string }) {
  if (matches.length === 0) return empty ? <p className="py-6 text-sm text-muted">{empty}</p> : null
  const H = heading
  return (
    <>
      {[...groupMatchesByDate(matches).entries()].map(([key, list]) => (
        <section key={key} className="w-full pt-6">
          <H className="mb-3 text-xs font-bold uppercase tracking-widest text-accent">{formatDutchDate(list[0].date)}</H>
          <MatchGrid>
            {list.map((m) => (
              <MatchCard key={m.id} match={m} link={false} label={competitionName(m.competition)} watchNote="Ook in Ziggo GO" />
            ))}
          </MatchGrid>
        </section>
      ))}
    </>
  )
}

export function EuropeNav({ active, clubs }: { active?: string; clubs: Club[] }) {
  const pill = (href: string, label: string, current: boolean, logo?: string) => (
    <Link
      key={href}
      href={href}
      aria-current={current ? 'page' : undefined}
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold ring-1 ${current ? 'bg-accent text-white ring-accent' : 'bg-card text-foreground ring-border hover:ring-accent/40'}`}
    >
      {logo && <Image src={logo} alt="" width={16} height={16} className="h-4 w-4" />}
      {label}
    </Link>
  )
  return (
    <nav aria-label="Europees voetbal" className="flex flex-wrap gap-2 pt-4">
      {pill('/europees-voetbal', 'Alle Nederlandse clubs', active === undefined)}
      {EUROPE_COMPETITIONS.map((c) => pill(`/europees-voetbal/${c.slug}`, c.name, active === c.slug))}
      {clubs.map((c) => pill(`/europees-voetbal/${c.slug}`, c.shortName, active === c.slug, c.logo))}
    </nav>
  )
}

export const ZIGGO_FAQ = [
  {
    question: 'Kan ik Europees voetbal gratis kijken?',
    answer:
      'Ja, deels. De wedstrijden van Nederlandse clubs en de drie finales zijn gratis te zien met Ziggo Sport Free in de Ziggo GO-app, ook zonder Ziggo-abonnement. Ziggo-klanten met tv zien elke speelavond een wedstrijd op Ziggo Sport (kanaal 14).',
  },
  {
    question: 'Hoe zie ik alle wedstrijden van de Champions League, Europa League en Conference League?',
    answer:
      'Met Ziggo Sport Totaal: zes zenders en online streams met alle UEFA-clubwedstrijden. Het pakket is af te nemen bij Ziggo, KPN, Odido en andere providers, en zit bij Ziggo in TV Max.',
  },
]
