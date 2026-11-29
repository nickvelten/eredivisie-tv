import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { EnShell } from '@/components/en/EnShell'
import { fetchAllPlayers } from '@/lib/players'
import { enMetadata } from '@/lib/i18n'
import { Player, PlayerStats } from '@/data/types'

export const revalidate = 3600

export const metadata: Metadata = enMetadata({
  title: 'Eredivisie stats: goals, assists, cards and saves | Eredivisie.tv',
  description: 'Eredivisie player stats this season: most goals, assists, shots on target, yellow and red cards, substitute appearances and saves.',
  enPath: '/en/stats',
  nlPath: '/statistieken',
})

const CATEGORIES: Array<{ id: string; title: string; stat: keyof PlayerStats; keepersOnly?: boolean }> = [
  { id: 'goals', title: 'Goals', stat: 'goals' },
  { id: 'assists', title: 'Assists', stat: 'assists' },
  { id: 'shots-on-target', title: 'Shots on target', stat: 'shotsOnTarget' },
  { id: 'saves', title: 'Saves (goalkeepers)', stat: 'saves', keepersOnly: true },
  { id: 'yellow-cards', title: 'Yellow cards', stat: 'yellowCards' },
  { id: 'red-cards', title: 'Red cards', stat: 'redCards' },
  { id: 'sub-appearances', title: 'Substitute appearances', stat: 'subIns' },
  { id: 'appearances', title: 'Most appearances', stat: 'appearances' },
]

function ranked(players: Player[], stat: keyof PlayerStats, keepersOnly = false, limit = 10) {
  return players
    .filter((p) => (!keepersOnly || p.position === 'Keeper') && p.stats[stat] > 0)
    .sort((a, b) => b.stats[stat] - a.stats[stat] || a.stats.appearances - b.stats.appearances)
    .slice(0, limit)
}

export default async function EnStats() {
  const players = await fetchAllPlayers()
  return (
    <EnShell nlHref="/statistieken" active="/en/stats">
      <h1 className="pt-6 text-[2rem] font-extrabold leading-[1.05] text-foreground sm:text-5xl">Eredivisie stats</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted">
        Leaderboards from this season&apos;s player stats. See also the{' '}
        <Link href="/en/top-scorers" className="font-semibold text-accent hover:underline">top scorers</Link>.
      </p>
      <nav aria-label="Categories" className="no-scrollbar mt-5 flex gap-1 overflow-x-auto">
        {CATEGORIES.map((c) => (
          <a key={c.id} href={`#${c.id}`} className="shrink-0 rounded-full bg-card px-3 py-1 text-xs font-semibold text-muted ring-1 ring-border hover:text-accent">
            {c.title}
          </a>
        ))}
      </nav>
      {players.length === 0 && <p className="pt-8 text-sm text-muted">Player stats are not available right now.</p>}
      <div className="grid gap-5 py-8 md:grid-cols-2">
        {CATEGORIES.map((c) => {
          const list = ranked(players, c.stat, c.keepersOnly)
          if (list.length === 0) return null
          return (
            <section key={c.id} id={c.id} className="overflow-hidden rounded-xl bg-card shadow-sm ring-1 ring-border">
              <h2 className="border-b border-border px-4 py-3 text-lg font-extrabold leading-tight text-foreground">{c.title}</h2>
              <ol>
                {list.map((p, i) => (
                  <li key={p.id} className="flex items-center gap-3 border-t border-border px-4 py-2 text-sm first:border-t-0">
                    <span className="w-5 font-bold tabular-nums text-muted">{i + 1}</span>
                    <Image src={p.club.logo} alt="" width={18} height={18} className="h-[18px] w-[18px] shrink-0" />
                    <Link href={`/en/player/${p.slug}`} className="min-w-0 flex-1 truncate font-semibold text-foreground hover:text-accent">
                      {p.name}
                    </Link>
                    <span className="text-xs text-muted">{p.club.shortName}</span>
                    <span className="w-8 text-right font-extrabold tabular-nums text-foreground">{p.stats[c.stat]}</span>
                  </li>
                ))}
              </ol>
            </section>
          )
        })}
      </div>
    </EnShell>
  )
}
