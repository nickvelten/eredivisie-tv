import Link from 'next/link'
import { tabLink, tabRow } from '@/lib/tabs'

const TABS = [
  { label: 'Totaal', href: '/stand' },
  { label: 'Thuis', href: '/stand/thuis' },
  { label: 'Uit', href: '/stand/uit' },
  { label: 'Vorm', href: '/stand/vorm' },
  { label: 'Restprogramma', href: '/restprogramma' },
  { label: 'Calculator', href: '/standcalculator' },
]

export function StandTabs({ active }: { active: string }) {
  return (
    <nav aria-label="Standen" className={`${tabRow} mt-4`}>
      {TABS.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.href === active ? 'page' : undefined}
          className={tabLink(t.href === active)}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  )
}
