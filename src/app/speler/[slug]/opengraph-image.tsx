import { findPlayer } from '@/lib/players'
import { clubTheme } from '@/lib/color'
import { ogCard, OG_SIZE } from '@/lib/og'

export const alt = 'Speler op Eredivisie.tv'
export const size = OG_SIZE
export const contentType = 'image/png'

/** Player card: photo (or club logo), name, club and the headline stats of this season. */
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const result = await findPlayer(slug)
  if (!result) return ogCard({ title: 'Eredivisie op TV' })
  const { player } = result
  const s = player.stats
  const theme = clubTheme(player.club.color)
  const stats =
    s.appearances === 0
      ? 'Nog geen minuten dit seizoen'
      : player.position === 'Keeper'
        ? `${s.appearances} wedstrijden · ${s.saves} reddingen · ${s.goalsConceded} tegengoals`
        : `${s.appearances} wedstrijden · ${s.goals} goals · ${s.assists} assists`
  return ogCard({
    eyebrow: `${player.position} · ${player.club.shortName}`,
    title: player.name,
    subtitle: stats,
    logos: [player.headshot ?? player.club.logo],
    color: theme.heroFrom,
    colorTo: theme.heroTo,
  })
}
