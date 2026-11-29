import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { fetchEredivisieData } from '@/lib/espn'
import { findPlayer } from '@/lib/players'
import { PageShell } from '@/components/PageShell'
import { PlayerAvatar } from '@/components/PlayerAvatar'
import { PlayerTile } from '@/components/PlayerTile'
import { MatchCard, MatchGrid } from '@/components/MatchCard'
import { playerStructuredData, SITE_URL } from '@/lib/structured-data'
import { clubTheme } from '@/lib/color'
import { ComparePicker } from '@/components/ComparePicker'
import { Match, Player } from '@/data/types'
import { languageAlternates } from '@/lib/i18n'
import { DetailedStats, fetchDetailedStats, roleOf, surname } from '@/lib/player-stats'
import { competitionName, fetchEuropeData } from '@/lib/europe'
import { formatDutchDate } from '@/lib/utils'

type Params = { params: Promise<{ slug: string }> }

export const revalidate = 3600

// Rendered on first visit, then cached (ISR); hundreds of pages, so not at build time
export async function generateStaticParams() {
  return []
}

function positionLabel(p: Player): string {
  return p.position === 'Speler' ? 'speler' : p.position.toLowerCase()
}

function plural(n: number, one: string, many: string): string {
  return `${n} ${n === 1 ? one : many}`
}

function pct(part: number, total: number): number {
  return total > 0 ? Math.round((part / total) * 100) : 0
}

/** Opening line, tuned to what matters for the position. */
function summary(p: Player, d: DetailedStats | null): string {
  const s = p.stats
  const role = `${positionLabel(p)} van ${p.club.name}`
  const apps = d?.appearances ?? s.appearances
  if (apps === 0) return `${p.name} is ${role} en kwam dit Eredivisie-seizoen nog niet in actie.`
  const club = p.club.shortName
  const base = d
    ? `${p.name} is ${role} en speelde dit seizoen ${plural(apps, 'Eredivisie-wedstrijd', 'Eredivisie-wedstrijden')} (${d.starts} keer in de basis, ${d.minutes} minuten).`
    : `${p.name} is ${role} en speelde dit seizoen ${plural(apps, 'Eredivisie-wedstrijd', 'Eredivisie-wedstrijden')}${s.subIns ? ` (${s.subIns} keer als invaller)` : ''}.`
  const goals = (g: number, a: number) => `${plural(g, 'doelpunt', 'doelpunten')} en ${plural(a, 'assist', 'assists')}`

  if (p.position === 'Keeper') {
    if (!d) return `${base} Hij kwam tot ${plural(s.saves, 'redding', 'reddingen')} en kreeg ${s.goalsConceded} tegengoals.`
    const savePct = pct(d.saves, d.saves + d.goalsConceded)
    return `${base} Hij hield ${d.cleanSheets ? `${d.cleanSheets} keer` : 'nog niet'} de nul, kwam tot ${plural(d.saves, 'redding', 'reddingen')}${savePct ? ` (${savePct}% van de schoten op doel)` : ''} en kreeg ${d.goalsConceded} tegengoals.`
  }
  if (p.position === 'Verdediger') {
    if (!d) return `${base}${s.goals ? ` Hij scoorde ${s.goals} keer.` : ''}`
    const parts = [d.cleanSheets ? `${club} hield met hem in het veld ${d.cleanSheets} keer de nul.` : `${club} hield met hem in het veld nog niet de nul.`]
    if (d.duels > 0) parts.push(`Hij won ${d.duelsWon} van zijn ${d.duels} duels (${pct(d.duelsWon, d.duels)}%) en kwam tot ${d.clearances} clearances en ${plural(d.interceptions, 'onderschepping', 'onderscheppingen')}.`)
    if (d.goals > 0 || d.assists > 0) parts.push(`Daarnaast was hij goed voor ${goals(d.goals, d.assists)}.`)
    return `${base} ${parts.join(' ')}`
  }
  if (p.position === 'Middenvelder' && d) {
    const parts = [`Hij was goed voor ${goals(d.goals, d.assists)} en creëerde ${plural(d.chancesCreated, 'kans', 'kansen')}.`]
    if (d.passes > 0) parts.push(`${d.passPct}% van zijn passes kwam aan, en hij heroverde ${d.recoveries} keer de bal.`)
    return `${base} ${parts.join(' ')}`
  }
  const g = d?.goals ?? s.goals
  const a = d?.assists ?? s.assists
  const minsPerGoal = d && g > 0 ? Math.round(d.minutes / g) : 0
  return `${base} Hij was goed voor ${goals(g, a)}${minsPerGoal ? `, gemiddeld een doelpunt per ${minsPerGoal} minuten` : ''}.`
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const result = await findPlayer(slug)
  if (!result) return { title: 'Speler niet gevonden | Eredivisie.tv' }
  const { player } = result
  const title = `${player.name} (${player.club.shortName}): statistieken en wedstrijden | Eredivisie.tv`
  const full = `${summary(player, null)} Bekijk zijn statistieken en wanneer ${player.club.shortName} weer op TV is.`
  const description = full.length <= 160 ? full : summary(player, null)
  const url = `${SITE_URL}/speler/${player.slug}`
  return {
    title,
    description,
    alternates: { canonical: url, languages: languageAlternates(`/speler/${player.slug}`, `/en/player/${player.slug}`) },
    // Players without a minute this season stay out of the index until their debut
    robots: player.stats.appearances > 0 ? undefined : { index: false, follow: true },
    openGraph: { title, description, url, type: 'profile', locale: 'nl_NL', siteName: 'Eredivisie.tv', images: player.headshot ? [player.headshot] : undefined },
    twitter: { card: 'summary', title, description },
  }
}

type Tile = { label: string; value: number | string }

function Stat({ label, value }: Tile) {
  return (
    <div className="rounded-xl bg-card px-4 py-3 shadow-sm ring-1 ring-border">
      <p className="text-2xl font-extrabold tabular-nums text-foreground">{value}</p>
      <p className="text-xs font-semibold text-muted">{label}</p>
    </div>
  )
}

/** One line under a teammate: playing time plus what counts for the position. */
function tileDetail(p: Player, d: DetailedStats): string {
  const base = `${d.appearances} wed. · ${d.minutes} min`
  if (p.position === 'Keeper') return `${base} · ${d.cleanSheets} clean sheets`
  if (p.position === 'Verdediger') return `${base} · ${d.cleanSheets} clean sheets`
  return `${base} · ${d.goals} goal${d.goals === 1 ? '' : 's'} · ${d.assists} assist${d.assists === 1 ? '' : 's'}`
}

/** Stat tiles per position: what a keeper, defender, midfielder or forward is judged on. */
function tilesFor(p: Player, d: DetailedStats | null): Tile[] {
  const s = p.stats
  if (!d) {
    return p.position === 'Keeper'
      ? [
          { label: 'Wedstrijden', value: s.appearances },
          { label: 'Reddingen', value: s.saves },
          { label: 'Tegengoals', value: s.goalsConceded },
          { label: 'Gele kaarten', value: s.yellowCards },
        ]
      : [
          { label: 'Wedstrijden', value: s.appearances },
          { label: 'Doelpunten', value: s.goals },
          { label: 'Assists', value: s.assists },
          { label: 'Schoten (op doel)', value: `${s.shots} (${s.shotsOnTarget})` },
          { label: 'Invalbeurten', value: s.subIns },
          { label: 'Gele kaarten', value: s.yellowCards },
          { label: 'Rode kaarten', value: s.redCards },
        ]
  }
  const games: Tile = { label: 'Wedstrijden (basis)', value: `${d.appearances} (${d.starts})` }
  const minutes: Tile = { label: 'Minuten', value: d.minutes }
  const duels: Tile = { label: 'Duels gewonnen', value: d.duels ? `${d.duelsWon} (${pct(d.duelsWon, d.duels)}%)` : 0 }
  const passes: Tile = { label: 'Passes aangekomen', value: d.passes ? `${d.passPct}%` : '-' }
  const cards: Tile = { label: 'Kaarten (geel/rood)', value: `${d.yellowCards}/${d.redCards}` }
  switch (p.position) {
    case 'Keeper':
      return [
        games,
        minutes,
        { label: 'Clean sheets', value: d.cleanSheets },
        { label: 'Reddingen', value: d.saves },
        { label: 'Tegengoals', value: d.goalsConceded },
        { label: 'Reddingspercentage', value: d.saves + d.goalsConceded ? `${pct(d.saves, d.saves + d.goalsConceded)}%` : '-' },
        { label: "Penalty's gestopt", value: `${d.penaltiesSaved}/${d.penaltiesFaced}` },
        passes,
      ]
    case 'Verdediger':
      return [
        games,
        minutes,
        { label: 'Clean sheets', value: d.cleanSheets },
        duels,
        { label: 'Clearances', value: d.clearances },
        { label: 'Onderscheppingen', value: d.interceptions },
        { label: 'Tackles (gewonnen)', value: `${d.tackles} (${d.tacklesWon})` },
        { label: 'Geblokte schoten', value: d.blockedShots },
        { label: 'Balveroveringen', value: d.recoveries },
        passes,
        { label: 'Doelpunten / assists', value: `${d.goals}/${d.assists}` },
        cards,
      ]
    case 'Middenvelder':
      return [
        games,
        minutes,
        { label: 'Doelpunten', value: d.goals },
        { label: 'Assists', value: d.assists },
        { label: 'Kansen gecreëerd', value: d.chancesCreated },
        passes,
        duels,
        { label: 'Balveroveringen', value: d.recoveries },
        { label: 'Tackles (gewonnen)', value: `${d.tackles} (${d.tacklesWon})` },
        { label: 'Onderscheppingen', value: d.interceptions },
        { label: 'Schoten (op doel)', value: `${d.shots} (${d.shotsOnTarget})` },
        cards,
      ]
    default:
      return [
        games,
        minutes,
        { label: 'Doelpunten', value: d.goals },
        { label: 'Assists', value: d.assists },
        { label: 'Schoten (op doel)', value: `${d.shots} (${d.shotsOnTarget})` },
        { label: 'Minuten per doelpunt', value: d.goals ? Math.round(d.minutes / d.goals) : '-' },
        { label: 'Kansen gecreëerd', value: d.chancesCreated },
        duels,
      ]
  }
}

export default async function PlayerPage({ params }: Params) {
  const { slug } = await params
  const [result, data] = await Promise.all([findPlayer(slug), fetchEredivisieData()])
  if (!result) notFound()
  const { player, players } = result
  const { club } = player
  const theme = clubTheme(club.color)

  const sameLine = players.filter((p) => p.club.id === club.id && p.id !== player.id && p.position === player.position)
  const [detailed, lineStats, europe] = await Promise.all([
    fetchDetailedStats(player.id, data.seasonYear),
    Promise.all(sameLine.map((p) => fetchDetailedStats(p.id, data.seasonYear))),
    fetchEuropeData().catch(() => null),
  ])
  const ownRole = roleOf(player, detailed)
  const maxMinutes = Math.max(1, ...lineStats.map((d) => d?.minutes ?? 0))
  // Most relevant first: same role (centre-back next to centre-back), then playing time
  const teammates = sameLine
    .map((p, i) => {
      const d = lineStats[i]
      const minutes = d?.minutes ?? p.stats.appearances * 60
      const sameRole = ownRole !== undefined && roleOf(p, d) === ownRole ? 1 : 0
      return { p, d, score: sameRole * 0.6 + (minutes / maxMinutes) * 0.4 + (d?.starts ?? 0) * 0.001 }
    })
    .sort((x, y) => y.score - x.score || x.p.name.localeCompare(y.p.name, 'nl'))
    .slice(0, 6)
    .map(({ p, d }) => ({ p, detail: d ? tileDetail(p, d) : undefined }))

  const isClub = (m: { homeTeam: { id: string }; awayTeam: { id: string } }) => m.homeTeam.id === club.id || m.awayTeam.id === club.id
  const upcoming: Array<{ match: Match; label?: string; europe: boolean }> = [
    ...data.allMatches.filter((m) => m.status !== 'finished' && isClub(m)).map((m) => ({ match: m, label: undefined, europe: false })),
    ...(europe?.dutch ?? []).filter((m) => m.status !== 'finished' && isClub(m)).map((m) => ({ match: m as Match, label: `${competitionName(m.competition)}, ${formatDutchDate(m.date)}`, europe: true })),
  ]
    .sort((x, y) => new Date(x.match.date).getTime() - new Date(y.match.date).getTime())
    .slice(0, 3)
  const hasEurope = upcoming.some((u) => u.europe)
  const goalsRank = [...players].sort((a, b) => b.stats.goals - a.stats.goals).findIndex((p) => p.id === player.id) + 1
  const last = surname(player)
  const statTiles = tilesFor(player, detailed)

  const facts: Array<[string, string | undefined]> = [
    ['Club', club.name],
    ['Positie', player.position],
    ['Rugnummer', player.jersey],
    ['Leeftijd', player.age ? `${player.age} jaar` : undefined],
    ['Geboortedatum', player.dateOfBirth ? new Date(player.dateOfBirth).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : undefined],
    ['Nationaliteit', player.nationality],
    ['Lengte', player.heightCm ? `${player.heightCm} cm` : undefined],
  ]

  return (
    <PageShell
      data={data}
      breadcrumbs={[
        { label: club.name, href: `/club/${club.slug}` },
        { label: player.name, href: `/speler/${player.slug}` },
      ]}
      sidebarOptions={{ highlightClubIds: [club.id] }}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(playerStructuredData(player)) }} />

      <section className="w-full pt-4">
        <div
          className="relative overflow-hidden rounded-2xl p-6 shadow-md sm:p-8"
          style={{ background: `linear-gradient(135deg, ${theme.heroFrom} 0%, ${theme.heroTo} 100%)`, color: theme.onHero }}
        >
          <Image src={club.logo} alt="" width={320} height={320} aria-hidden="true" className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 opacity-10" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
            <span className="block self-start rounded-full bg-white/90 p-1 shadow-lg">
              <PlayerAvatar player={player} size={104} eager />
            </span>
            <div className="min-w-0 flex-1">
              <Link href={`/club/${club.slug}`} className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest hover:underline" style={{ color: theme.onHeroMuted }}>
                <Image src={club.logo} alt="" width={18} height={18} className="h-[18px] w-[18px] rounded-full bg-white p-0.5" />
                {club.name}
              </Link>
              <h1 className="mt-1 text-[2rem] font-extrabold leading-[1.05] sm:text-5xl">
                {player.jersey && <span className="mr-2 opacity-60">{player.jersey}</span>}
                {player.name}
              </h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm" style={{ color: theme.onHeroMuted }}>
                <span>{player.position}</span>
                {player.nationality && (
                  <span className="inline-flex items-center gap-1.5">
                    {player.flag && <Image src={player.flag} alt="" width={16} height={16} className="h-3.5 w-3.5 rounded-sm object-cover" />}
                    {player.nationality}
                  </span>
                )}
                {player.age && <span>{player.age} jaar</span>}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full py-8">
        <h2 className="mb-2 text-3xl font-extrabold leading-tight text-foreground">Eredivisie {data.standingsSeason?.label ?? ''}</h2>
        <p className="mb-4 max-w-2xl text-sm text-muted">
          {summary(player, detailed)}
          {player.position !== 'Verdediger' && player.position !== 'Keeper' && player.stats.goals > 0 && goalsRank > 0 && goalsRank <= 25 && (
            <> Daarmee staat hij {goalsRank}e op de <Link href="/topscorers" className="font-semibold text-accent hover:underline">topscorerslijst</Link>.</>
          )}
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {statTiles.map((t) => (
            <Stat key={t.label} label={t.label} value={t.value} />
          ))}
        </div>
      </section>

      <section className="w-full py-8">
        <h2 className="mb-4 text-3xl font-extrabold leading-tight text-foreground">Profiel</h2>
        <dl className="divide-y divide-border rounded-xl bg-card shadow-sm ring-1 ring-border">
          {facts
            .filter(([, v]) => v)
            .map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 px-4 py-2.5 text-sm">
                <dt className="text-muted">{k}</dt>
                <dd className="text-right font-semibold text-foreground">{v}</dd>
              </div>
            ))}
        </dl>
      </section>

      <section className="w-full py-8">
        <h2 className="mb-3 text-3xl font-extrabold leading-tight text-foreground">Vergelijk {last}</h2>
        <ComparePicker initialA={player.name} />
      </section>

      {upcoming.length > 0 && (
        <section className="w-full py-8">
          <h2 className="mb-2 text-3xl font-extrabold leading-tight text-foreground">Wanneer speelt {last}?</h2>
          <p className="mb-4 max-w-2xl text-sm text-muted">
            De volgende wedstrijden van {club.name}{hasEurope ? ' in de Eredivisie en Europa' : ' in de Eredivisie'}, met de zender. Of {last} speelt, hangt af van de opstelling.
          </p>
          <MatchGrid>
            {upcoming.map(({ match, label, europe: eu }) => (
              <MatchCard key={match.id} match={match} showDate label={label} {...(eu ? { link: false, watchNote: 'Ook in Ziggo GO' } : {})} />
            ))}
          </MatchGrid>
        </section>
      )}

      {teammates.length > 0 && (
        <section className="w-full py-8">
          <h2 className="mb-4 text-3xl font-extrabold leading-tight text-foreground">Andere {positionLabel(player)}s van {club.shortName}</h2>
          <p className="-mt-2 mb-4 text-sm text-muted">Op speeltijd, spelers met een vergelijkbare rol eerst.</p>
          <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
            {teammates.map(({ p, detail }) => (
              <li key={p.id}>
                <PlayerTile player={p} detail={detail} />
              </li>
            ))}
          </ul>
          <Link href={`/club/${club.slug}`} className="mt-4 inline-block text-sm font-semibold text-accent hover:underline">
            Hele selectie van {club.name} →
          </Link>
        </section>
      )}
    </PageShell>
  )
}
