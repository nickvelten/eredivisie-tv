import Image from 'next/image'
import { Player } from '@/data/types'
import { luminance } from '@/lib/color'

function initials(name: string): string {
  const parts = name.split(/\s+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

/**
 * Round player photo. ESPN has photos for roughly half the squad; the rest
 * get a shirt in the club colour with their squad number (initials when the
 * number is unknown).
 */
export function PlayerAvatar({ player, size, eager = false }: { player: Player; size: number; eager?: boolean }) {
  const style = { width: size, height: size }
  if (player.headshot) {
    return (
      <span className="block shrink-0 overflow-hidden rounded-full bg-background ring-1 ring-border" style={style}>
        <Image
          src={player.headshot}
          alt={player.name}
          width={size * 2}
          height={size * 2}
          loading={eager ? 'eager' : 'lazy'}
          className="h-full w-full object-cover object-top"
        />
      </span>
    )
  }
  const shirt = player.club.color ? `#${player.club.color.replace('#', '')}` : '#c8102e'
  const light = luminance(shirt) > 0.55
  const label = player.jersey ?? initials(player.name)
  return (
    <span
      aria-hidden="true"
      className="block shrink-0 overflow-hidden rounded-full ring-1 ring-border"
      style={{ ...style, background: `color-mix(in srgb, ${shirt} 14%, var(--card))` }}
    >
      <svg viewBox="0 0 64 64" className="h-full w-full">
        <path
          d="M23 9 L14 12 L3 22 L10 32 L16 28 L16 64 L48 64 L48 28 L54 32 L61 22 L50 12 L41 9 C39 13 36 15 32 15 C28 15 25 13 23 9 Z"
          fill={shirt}
          stroke={light ? 'rgba(0,0,0,0.25)' : 'rgba(255,255,255,0.35)'}
          strokeWidth="1.5"
        />
        <text
          x="32"
          y={label.length > 2 ? 47 : 49}
          textAnchor="middle"
          fontWeight="700"
          style={{ fontFamily: 'var(--font-display)' }}
          fontSize={label.length > 2 ? 15 : 22}
          fill={light ? '#111827' : '#ffffff'}
        >
          {label}
        </text>
      </svg>
    </span>
  )
}
