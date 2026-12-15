import { Broadcast } from '@/data/types'
import { TvIcon } from './Icons'

// One channel style everywhere (cards, hero, sidebar): a small square-cornered tag, TV in the
// foreground colour with a green screen icon, streams quieter. No coloured pills.
const styles = {
  tv: 'bg-foreground/[0.06] text-foreground ring-foreground/10',
  online: 'text-muted ring-border',
  app: 'text-muted ring-border',
}

export function BroadcastBadge({ broadcast }: { broadcast: Broadcast }) {
  const isTv = broadcast.type === 'tv'

  const inner = (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-md px-2 py-0.5 ring-1 ${styles[broadcast.type]} ${
        isTv ? 'text-xs font-bold sm:text-[13px]' : 'text-[11px] font-semibold'
      }`}
    >
      {isTv && <TvIcon className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />}
      {broadcast.name}
    </span>
  )

  if (broadcast.url) {
    return (
      <a href={broadcast.url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-6 items-center transition-opacity hover:opacity-70">
        {inner}
      </a>
    )
  }
  return inner
}
