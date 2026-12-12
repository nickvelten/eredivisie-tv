import Image from 'next/image'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { Club } from '@/data/types'
import { heroBackground } from '@/lib/hero-color'

export type HeroSide = { club: Club; note?: string }

/**
 * The coloured top of a match, duel or rivalry page: club crests on the
 * clubs' own colours, with the score, kickoff or record in the middle.
 * Two clubs sit left and right of the centre; three or more sit in a row.
 */
export function ClubsHero({
  sides,
  centre,
  footer,
  clubHref = (c) => `/club/${c.slug}`,
}: {
  sides: HeroSide[]
  centre?: ReactNode
  footer?: ReactNode
  clubHref?: (club: Club) => string
}) {
  const crest = (side: HeroSide, small = false) => (
    <Link key={side.club.id} href={clubHref(side.club)} className="group flex min-w-0 flex-col items-center gap-2.5 text-center">
      <span className={`flex items-center justify-center rounded-full bg-white shadow-lg ring-4 ring-white/20 transition-transform group-hover:scale-105 ${small ? 'h-16 w-16 sm:h-20 sm:w-20' : 'h-20 w-20 sm:h-24 sm:w-24'}`}>
        <Image src={side.club.logo} alt={`Logo ${side.club.name}`} width={72} height={72} loading="eager" className={`object-contain ${small ? 'h-11 w-11 sm:h-14 sm:w-14' : 'h-14 w-14 sm:h-16 sm:w-16'}`} />
      </span>
      <span className="text-sm font-extrabold leading-tight sm:text-lg">{small ? side.club.shortName : side.club.name}</span>
      {side.note && <span className="text-xs text-muted">{side.note}</span>}
    </Link>
  )
  return (
    <div className="overflow-hidden rounded-2xl bg-card shadow-sm ring-1 ring-border">
      <div className="match-hero relative px-4 py-6 sm:px-8 sm:py-8" style={{ background: heroBackground(sides.map((s) => s.club)) }}>
        {/* Soft light from the top so the colours read as a floodlit pitch, not a flat flag */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_70%_90%_at_50%_0%,rgba(255,255,255,0.16),transparent_70%)] dark:bg-black/25" />
        {sides.length === 2 ? (
          <div className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-3 sm:gap-4">
            {crest(sides[0])}
            <div className="flex min-w-[6rem] flex-col items-center text-center">{centre}</div>
            {crest(sides[1])}
          </div>
        ) : (
          <div className="relative flex flex-col items-center gap-5">
            <div className="flex flex-wrap items-start justify-center gap-5 sm:gap-10">{sides.map((s) => crest(s, true))}</div>
            {centre}
          </div>
        )}
      </div>
      {footer && <div className="px-5 pb-5 sm:px-8">{footer}</div>}
    </div>
  )
}
