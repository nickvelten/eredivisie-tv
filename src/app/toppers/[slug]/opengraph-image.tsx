import { findTopper } from '@/data/toppers'
import { fetchEredivisieDataHourly } from '@/lib/espn'
import { clubHeroColor, distinctColors } from '@/lib/hero-color'
import { ogCard, OG_SIZE } from '@/lib/og'
import { formatDutchDate, formatTime, isUpcoming } from '@/lib/utils'

export const alt = 'Topper op Eredivisie.tv'
export const size = OG_SIZE
export const contentType = 'image/png'

export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const topper = findTopper((await params).slug)
  if (!topper) return ogCard({ title: 'Eredivisie op TV' })
  const data = await fetchEredivisieDataHourly()
  const next = data.allMatches
    .filter((m) => isUpcoming(m) && m.homeTeam.slug !== m.awayTeam.slug && topper.clubs.includes(m.homeTeam.slug) && topper.clubs.includes(m.awayTeam.slug))
    .sort((a, b) => a.date.localeCompare(b.date))[0]
  const clubs = next ? [next.homeTeam, next.awayTeam] : topper.clubs.map((s) => data.clubs.find((c) => c.slug === s)).filter((c) => !!c).slice(0, 2)
  const tv = next?.broadcasts.find((b) => b.type === 'tv')?.name ?? 'ESPN'
  const [color, colorTo] = distinctColors(clubs.map((c) => clubHeroColor(c!)))
  return ogCard({
    eyebrow: next ? `${formatDutchDate(next.date)} · ${formatTime(next.date)}` : 'Derby’s en toppers',
    title: next ? `${topper.name}: ${next.homeTeam.shortName} – ${next.awayTeam.shortName}` : topper.name,
    subtitle: next ? `Live op ${tv}` : 'Datum, zender en uitslagen',
    logos: clubs.map((c) => c!.logo),
    color,
    colorTo,
  })
}
