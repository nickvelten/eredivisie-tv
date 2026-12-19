import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { EnShell } from '@/components/en/EnShell'
import { EnMatchList } from '@/components/en/EnMatchList'
import { PlayerAvatar } from '@/components/PlayerAvatar'
import { fetchEredivisieDataHourly } from '@/lib/espn'
import { englishNationality, englishPosition, findPlayer, sortSquad } from '@/lib/players'
import { enMetadata, ordinal, plural } from '@/lib/i18n'
import { clubTheme } from '@/lib/color'
import { playerStructuredData, SITE_URL } from '@/lib/structured-data'
import { Player } from '@/data/types'
import { isUpcoming } from '@/lib/utils'

type Params = { params: Promise<{ slug: string }> }

export const revalidate = 3600

// Rendered on first visit, then cached (ISR), like the Dutch player pages
export async function generateStaticParams() {
  return []
}

function summary(p: Player): string {
  const s = p.stats
  const role = `${englishPosition(p.position).toLowerCase()} for ${p.club.name}`
  if (s.appearances === 0) return `${p.name} is a ${role} and has not played in the Eredivisie yet this season.`
  if (p.position === 'Keeper')
    return `${p.name} is a ${role} with ${plural(s.appearances, 'Eredivisie appearance')} this season, ${plural(s.saves, 'save')} and ${plural(s.goalsConceded, 'goal')} conceded.`
  return `${p.name} is a ${role} with ${plural(s.appearances, 'Eredivisie appearance')} this season${s.subIns ? ` (${s.subIns} off the bench)` : ''}, ${plural(s.goals, 'goal')} and ${plural(s.assists, 'assist')}.`
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params
  const result = await findPlayer(slug)
  if (!result) return { title: 'Player not found | Eredivisie.tv' }
  const { player } = result
  const meta = enMetadata({
    title: `${player.name} (${player.club.shortName}): stats and matches | Eredivisie.tv`,
    description: summary(player).slice(0, 160),
    enPath: `/en/player/${player.slug}`,
    nlPath: `/speler/${player.slug}`,
    ownImage: true,
  })
  // Same rule as the Dutch page: no minutes this season, no index
  return player.stats.appearances > 0 ? meta : { ...meta, robots: { index: false, follow: true } }
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="rounded-xl bg-card px-4 py-3 shadow-sm ring-1 ring-border">
      <p className="text-2xl font-extrabold tabular-nums text-foreground">{value}</p>
      <p className="text-xs font-semibold text-muted">{label}</p>
    </div>
  )
}

export default async function EnPlayer({ params }: Params) {
  const { slug } = await params
  const [result, data] = await Promise.all([findPlayer(slug), fetchEredivisieDataHourly()])
  if (!result) notFound()
  const { player, players } = result
  const { club, stats } = player
  const theme = clubTheme(club.color)
  const nationality = englishNationality(player.nationality)
  const position = englishPosition(player.position)

  const teammates = sortSquad(players.filter((p) => p.club.id === club.id && p.id !== player.id && p.position === player.position)).slice(0, 6)
  const nextMatches = data.allMatches
    .filter((m) => isUpcoming(m) && (m.homeTeam.id === club.id || m.awayTeam.id === club.id))
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3)
  const goalsRank = [...players].sort((a, b) => b.stats.goals - a.stats.goals).findIndex((p) => p.id === player.id) + 1

  const tiles: Array<{ label: string; value: number | string }> =
    player.position === 'Keeper'
      ? [
          { label: 'Appearances', value: stats.appearances },
          { label: 'Saves', value: stats.saves },
          { label: 'Goals conceded', value: stats.goalsConceded },
          { label: 'Yellow cards', value: stats.yellowCards },
        ]
      : [
          { label: 'Appearances', value: stats.appearances },
          { label: 'Goals', value: stats.goals },
          { label: 'Assists', value: stats.assists },
          { label: 'Shots (on target)', value: `${stats.shots} (${stats.shotsOnTarget})` },
          { label: 'Off the bench', value: stats.subIns },
          { label: 'Yellow cards', value: stats.yellowCards },
          { label: 'Red cards', value: stats.redCards },
        ]

  const facts: Array<[string, string | undefined]> = [
    ['Club', club.name],
    ['Position', position],
    ['Shirt number', player.jersey],
    ['Age', player.age ? String(player.age) : undefined],
    ['Date of birth', player.dateOfBirth ? new Date(player.dateOfBirth).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : undefined],
    ['Nationality', nationality],
    ['Height', player.heightCm ? `${player.heightCm} cm` : undefined],
  ]

  const jsonLd = playerStructuredData(player, { url: `${SITE_URL}/en/player/${player.slug}`, clubUrl: `${SITE_URL}/en/club/${club.slug}`, nationality })

  return (
    <EnShell nlHref={`/speler/${player.slug}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <section className="pt-6">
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
              <Link href={`/en/club/${club.slug}`} className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest hover:underline" style={{ color: theme.onHeroMuted }}>
                <Image src={club.logo} alt="" width={18} height={18} className="h-[18px] w-[18px] rounded-full bg-white p-0.5" />
                {club.name}
              </Link>
              <h1 className="mt-1 text-[2rem] font-extrabold leading-[1.05] sm:text-5xl">
                {player.jersey && <span className="mr-2 opacity-60">{player.jersey}</span>}
                {player.name}
              </h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm" style={{ color: theme.onHeroMuted }}>
                <span>{position}</span>
                {nationality && (
                  <span className="inline-flex items-center gap-1.5">
                    {player.flag && <Image src={player.flag} alt="" width={16} height={16} className="h-3.5 w-3.5 rounded-sm object-cover" />}
                    {nationality}
                  </span>
                )}
                {player.age && <span>{player.age} years old</span>}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="pt-8">
        <h2 className="mb-2 text-3xl font-extrabold leading-tight text-foreground">Season {data.standingsSeason?.label ?? ''}</h2>
        <p className="mb-4 max-w-2xl text-sm text-muted">
          {summary(player)}
          {stats.goals > 0 && goalsRank > 0 && goalsRank <= 25 && (
            <> That puts him {ordinal(goalsRank)} in the <Link href="/en/top-scorers" className="font-semibold text-accent hover:underline">top scorers</Link>.</>
          )}
        </p>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {tiles.map((t) => (
            <Stat key={t.label} label={t.label} value={t.value} />
          ))}
        </div>
      </section>

      <section className="pt-8">
        <h2 className="mb-4 text-3xl font-extrabold leading-tight text-foreground">Profile</h2>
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

      {nextMatches.length > 0 && (
        <section className="pt-8">
          <h2 className="mb-4 text-3xl font-extrabold leading-tight text-foreground">Next matches on TV</h2>
          <EnMatchList matches={nextMatches} />
        </section>
      )}

      {teammates.length > 0 && (
        <section className="pt-8">
          <h2 className="mb-4 text-3xl font-extrabold leading-tight text-foreground">Other {position.toLowerCase()}s at {club.shortName}</h2>
          <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {teammates.map((p) => (
              <li key={p.id}>
                <Link href={`/en/player/${p.slug}`} className="flex items-center gap-3 rounded-xl bg-card px-3 py-2 shadow-sm ring-1 ring-border hover:ring-accent/40">
                  <PlayerAvatar player={p} size={36} />
                  <span className="min-w-0 flex-1 truncate text-sm font-semibold text-foreground">{p.name}</span>
                  {p.jersey && <span className="text-xs tabular-nums text-muted">#{p.jersey}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </EnShell>
  )
}
