import { Club } from '@/data/types'
import { KITS, kitBands } from '@/lib/kits'

const SHIRT = 'M22 6 L12 9.5 L2.5 19 L9.5 29 L15 25.5 L15 59 L49 59 L49 25.5 L54.5 29 L61.5 19 L52 9.5 L42 6 C40 10 36.5 12 32 12 C27.5 12 24 10 22 6 Z'

const gradientId = (slug: string) => `kit-${slug}`

/**
 * The shirt outline and one gradient per patterned kit, rendered once in the
 * root layout. Every KitShirt points at these with <use> and url(#kit-…), so a
 * page with fifty shirts carries the patterns once instead of fifty times.
 * Zero-sized but rendered: a gradient inside display:none does not paint.
 */
export function KitDefs() {
  const patterned = Object.keys(KITS).filter((slug) => kitBands(slug).length > 1)
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}>
      <defs>
        <path id="kit-shape" d={SHIRT} />
        {patterned.map((slug) => (
          <linearGradient key={slug} id={gradientId(slug)} x1="0" x2="1" y1="0" y2="0">
            {kitBands(slug).flatMap((b) => [
              <stop key={`${b.from}a`} offset={`${b.from}%`} stopColor={b.color} />,
              <stop key={`${b.from}b`} offset={`${b.to}%`} stopColor={b.color} />,
            ])}
          </linearGradient>
        ))}
      </defs>
    </svg>
  )
}

/**
 * Small shirt in the club's home kit, with an outline (see .kit-shirt in
 * globals.css) so white kits stay visible on white cards and dark kits on
 * dark ones. No image requests.
 */
export function KitShirt({ club, size = 18 }: { club: Pick<Club, 'slug' | 'color' | 'shortName'>; size?: number }) {
  const bands = kitBands(club.slug, club.color)
  const fill = bands.length === 1 ? bands[0].color : `url(#${gradientId(club.slug)})`
  return (
    <svg viewBox="0 0 64 64" width={size} height={size} className="kit-shirt" aria-hidden="true">
      <use href="#kit-shape" fill={fill} strokeWidth="3" strokeLinejoin="round" />
    </svg>
  )
}
