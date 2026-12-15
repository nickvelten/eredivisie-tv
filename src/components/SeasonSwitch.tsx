import Link from 'next/link'
import type { SeasonOption } from '@/lib/espn'
import { tabLink } from '@/lib/tabs'

/** Season tabs: the current season lives at `basePath`, earlier ones at `basePath/2025-26`. */
export function SeasonSwitch({ options, active, basePath }: { options: SeasonOption[]; active: number; basePath: string }) {
  return (
    <nav aria-label="Seizoen" className="no-scrollbar -mx-1 mt-4 flex items-center gap-0.5 overflow-x-auto px-1">
      <span className="shrink-0 pr-1 text-xs font-semibold text-muted-light">Seizoen</span>
      {options.map((o) => {
        const isActive = o.year === active
        return (
          <Link
            key={o.year}
            href={o.isCurrent ? basePath : `${basePath}/${o.slug}`}
            aria-current={isActive ? 'page' : undefined}
            className={tabLink(isActive, true)}
          >
            {o.label}
          </Link>
        )
      })}
    </nav>
  )
}
