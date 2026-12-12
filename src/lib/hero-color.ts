import type { Club } from '@/data/types'
import { darken, heroColor } from './color'
import { KITS } from './kits'

/** Dark enough hero colour for a club: its kit, else the ESPN colour. */
export function clubHeroColor(club: Pick<Club, 'slug' | 'color'>): string {
  return heroColor(KITS[club.slug]?.colors, club.color)
}

/** Hard-edged gradient across the clubs' colours, like two halves of a stand. */
export function heroBackground(clubs: Pick<Club, 'slug' | 'color'>[]): string {
  const colors = distinctColors(clubs.map(clubHeroColor))
  if (colors.length === 1) return colors[0]
  if (colors.length === 2) return `linear-gradient(110deg, ${colors[0]} 0%, ${colors[0]} 36%, ${colors[1]} 64%, ${colors[1]} 100%)`
  const step = 100 / colors.length
  return `linear-gradient(110deg, ${colors.map((c, i) => `${c} ${Math.round(i * step + step * 0.25)}%, ${c} ${Math.round((i + 1) * step - step * 0.25)}%`).join(', ')})`
}


const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.replace('#', '').padEnd(6, '0').slice(i - 1, i + 1), 16))

/** Two red clubs (Ajax – Feyenoord) would melt into one flag: deepen each colour that repeats an earlier one. */
export function distinctColors(colors: string[]): string[] {
  const out: string[] = []
  for (const c of colors) {
    const close = out.some((o) => {
      const [a, b] = [rgb(o), rgb(c)]
      return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 60
    })
    out.push(close ? darken(c, 0.5) : c)
  }
  return out
}
