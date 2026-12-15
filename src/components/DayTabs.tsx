import Link from 'next/link'
import { tabLink, tabRow } from '@/lib/tabs'

const DAYS = [
  { label: 'Vandaag', href: '/eredivisie-op-tv-vandaag' },
  { label: 'Morgen', href: '/eredivisie-op-tv-morgen' },
  { label: 'Dit weekend', href: '/eredivisie-dit-weekend' },
  { label: 'Programma', href: '/programma' },
]

export function DayTabs({ active }: { active: string }) {
  return (
    <nav aria-label="Dag" className={`${tabRow} mt-5`}>
      {DAYS.map((d) => (
        <Link
          key={d.href}
          href={d.href}
          aria-current={d.href === active ? 'page' : undefined}
          className={tabLink(d.href === active)}
        >
          {d.label}
        </Link>
      ))}
    </nav>
  )
}
