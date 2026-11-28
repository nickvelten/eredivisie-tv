import { useId } from 'react'
import { Club } from '@/data/types'
import { kitBands } from '@/lib/kits'

const SHIRT = 'M22 6 L12 9.5 L2.5 19 L9.5 29 L15 25.5 L15 59 L49 59 L49 25.5 L54.5 29 L61.5 19 L52 9.5 L42 6 C40 10 36.5 12 32 12 C27.5 12 24 10 22 6 Z'

/**
 * Small shirt in the club's home kit: an inline SVG with hard colour stops
 * and an outline (see .kit-shirt in globals.css), so white kits stay visible
 * on white cards and dark kits on dark ones. No image requests.
 */
export function KitShirt({ club, size = 18 }: { club: Pick<Club, 'slug' | 'color' | 'shortName'>; size?: number }) {
  // Unique per instance: a gradient defined inside a hidden copy of the card
  // (phone row vs. desktop layout) would otherwise break the visible one
  const id = useId()
  const bands = kitBands(club.slug, club.color)
  const fill = bands.length === 1 ? bands[0].color : `url(#${id})`
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className="kit-shirt" aria-hidden="true">
      <title>{`Tenue ${club.shortName}`}</title>
      {bands.length > 1 && (
        <defs>
          <linearGradient id={id} x1="0" x2="1" y1="0" y2="0">
            {bands.flatMap((b) => [
              <stop key={`${b.from}a`} offset={`${b.from}%`} stopColor={b.color} />,
              <stop key={`${b.from}b`} offset={`${b.to}%`} stopColor={b.color} />,
            ])}
          </linearGradient>
        </defs>
      )}
      <path d={SHIRT} fill={fill} strokeWidth="3" strokeLinejoin="round" />
    </svg>
  )
}
