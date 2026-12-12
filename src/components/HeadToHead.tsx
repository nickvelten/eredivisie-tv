import Image from 'next/image'
import Link from 'next/link'
import { Club } from '@/data/types'
import { seasonLabel } from '@/lib/espn'
import { H2HMatch, headToHeadRecord } from '@/lib/head-to-head'
import { clubHeroColor, distinctColors } from '@/lib/hero-color'

const TEXT = {
  nl: {
    title: 'Onderlinge historie',
    draws: 'Gelijk',
    wins: 'zeges',
    goals: 'Doelpunten',
    biggest: 'Grootste zege',
    recent: (n: number) => `Laatste ${n} ontmoetingen`,
    span: (n: number) => `${n} Eredivisie-duels sinds ${n === 1 ? 'dit' : 'het'} seizoen`,
    now: 'Nu',
  },
  en: {
    title: 'Head-to-head record',
    draws: 'Draws',
    wins: 'wins',
    goals: 'Goals',
    biggest: 'Biggest win',
    recent: (n: number) => `Last ${n} meetings`,
    span: (n: number) => `${n} Eredivisie meetings since the season`,
    now: 'Now',
  },
}

/**
 * Head-to-head of two clubs over the current season and the archive: wins,
 * draws, goals, the biggest win of each side and the most recent meetings.
 * Current-season meetings link to their match page; archived ones have none.
 */
export function HeadToHead({
  a,
  b,
  meetings,
  currentYear,
  lang = 'nl',
  limit = 10,
  matchHref = (slug) => `/wedstrijd/${slug}`,
}: {
  a: Club
  b: Club
  /** Finished meetings, newest first; archived ones carry their season */
  meetings: H2HMatch[]
  currentYear: number
  lang?: 'nl' | 'en'
  limit?: number
  matchHref?: (slug: string) => string
}) {
  const t = TEXT[lang]
  const r = headToHeadRecord(a, meetings)
  if (r.played === 0) return null
  const oldest = meetings.reduce((y, m) => Math.min(y, m.season ?? currentYear), currentYear)
  const [colorA, colorB] = distinctColors([clubHeroColor(a), clubHeroColor(b)])
  const pct = (n: number) => `${(n / r.played) * 100}%`
  const scoreLine = (m: H2HMatch) => `${m.homeTeam.shortName} – ${m.awayTeam.shortName} ${m.score!.home}-${m.score!.away}`

  return (
    <section className="w-full py-8">
      <h2 className="mb-1 text-3xl font-extrabold leading-tight text-foreground">{t.title}</h2>
      <p className="mb-4 text-sm text-muted">
        {t.span(r.played)} {seasonLabel(oldest)}
      </p>
      <div className="rounded-2xl bg-card p-5 shadow-sm ring-1 ring-border sm:p-6">
        <div className="grid grid-cols-3 items-end text-center">
          {[
            { club: a, n: r.aWins },
            { club: null, n: r.draws },
            { club: b, n: r.bWins },
          ].map(({ club, n }, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5">
              {club ? <Image src={club.logo} alt="" width={36} height={36} className="h-9 w-9 object-contain" /> : <span className="h-9" />}
              <span className="font-display text-5xl font-bold leading-none tabular-nums text-foreground">{n}</span>
              <span className="text-xs font-semibold text-muted">{club ? `${club.shortName} ${t.wins}` : t.draws}</span>
            </div>
          ))}
        </div>
        <div className="mt-5 flex h-2 overflow-hidden rounded-full bg-border" aria-hidden="true">
          <span style={{ width: pct(r.aWins), background: colorA }} />
          <span style={{ width: pct(r.draws) }} className="bg-muted-light/40" />
          <span style={{ width: pct(r.bWins), background: colorB }} />
        </div>
        <dl className="mt-5 grid gap-x-6 gap-y-2 border-t border-border pt-4 text-sm sm:grid-cols-3">
          <div>
            <dt className="text-xs font-semibold text-muted">{t.goals}</dt>
            <dd className="font-semibold tabular-nums text-foreground">
              {a.shortName} {r.aGoals} – {r.bGoals} {b.shortName}
            </dd>
          </div>
          {r.aBiggest && (
            <div>
              <dt className="text-xs font-semibold text-muted">{t.biggest} {a.shortName}</dt>
              <dd className="font-semibold tabular-nums text-foreground">{scoreLine(r.aBiggest)}</dd>
            </div>
          )}
          {r.bBiggest && (
            <div>
              <dt className="text-xs font-semibold text-muted">{t.biggest} {b.shortName}</dt>
              <dd className="font-semibold tabular-nums text-foreground">{scoreLine(r.bBiggest)}</dd>
            </div>
          )}
        </dl>
      </div>

      <h3 className="mb-3 mt-6 text-xl font-extrabold text-foreground">{t.recent(Math.min(limit, meetings.length))}</h3>
      <ul className="divide-y divide-border rounded-xl bg-card shadow-sm ring-1 ring-border">
        {meetings.slice(0, limit).map((m) => {
          const home = m.score!.home > m.score!.away
          const away = m.score!.away > m.score!.home
          const row = (
            <>
              <span className="w-16 shrink-0 text-xs font-semibold text-muted">{m.season ? seasonLabel(m.season) : seasonLabel(currentYear)}</span>
              <span className={`min-w-0 flex-1 truncate text-right ${home ? 'font-extrabold text-foreground' : 'font-semibold text-muted'}`}>{m.homeTeam.shortName}</span>
              <span className="shrink-0 font-display text-lg font-bold tabular-nums text-foreground">
                <span className={home || !away ? '' : 'text-muted'}>{m.score!.home}</span>
                <span className="mx-1 text-muted-light">–</span>
                <span className={away || !home ? '' : 'text-muted'}>{m.score!.away}</span>
              </span>
              <span className={`min-w-0 flex-1 truncate ${away ? 'font-extrabold text-foreground' : 'font-semibold text-muted'}`}>{m.awayTeam.shortName}</span>
            </>
          )
          return (
            <li key={m.id}>
              {m.season === undefined ? (
                <Link href={matchHref(m.slug)} className="flex items-center gap-3 px-4 py-2.5 text-sm hover:bg-accent-light">
                  {row}
                </Link>
              ) : (
                <div className="flex items-center gap-3 px-4 py-2.5 text-sm">{row}</div>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
