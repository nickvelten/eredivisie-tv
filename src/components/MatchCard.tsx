import { ComponentProps, ReactNode } from 'react'
import { Club, Match } from '@/data/types'
import { SHOW_ODDS } from '@/lib/betting'
import { MatchCardClient } from './MatchCardClient'

const club = ({ id, slug, name, shortName, logo, color }: Club): Club => ({ id, slug, name, shortName, logo, color })

/**
 * Only the fields a card shows go to the browser: no events or city, and no
 * odds when they are switched off (club colours stay, for the kit shirts). A home
 * page has dozens of cards, so this keeps the page payload small.
 */
function forCard(m: Match): Match {
  return {
    id: m.id,
    slug: m.slug,
    homeTeam: club(m.homeTeam),
    awayTeam: club(m.awayTeam),
    date: m.date,
    status: m.status,
    clock: m.clock,
    score: m.score,
    venue: m.venue,
    round: m.round,
    broadcasts: m.broadcasts.filter((b) => b.type === 'tv').slice(0, 1),
    odds: SHOW_ODDS && m.status === 'scheduled' ? m.odds : undefined,
  }
}

export function MatchCard({ match, ...rest }: ComponentProps<typeof MatchCardClient>) {
  return <MatchCardClient match={forCard(match)} {...rest} />
}

/** Cards in 2-3 columns, or with `rows` a list of compact rows in two columns (like BBC and FotMob fixtures). */
export function MatchGrid({ children, rows = false }: { children: ReactNode; rows?: boolean }) {
  return <div className={`grid gap-3 ${rows ? 'gap-2 lg:grid-cols-2' : 'sm:grid-cols-2 xl:grid-cols-3'}`}>{children}</div>
}
