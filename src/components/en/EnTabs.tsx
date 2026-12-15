import Link from 'next/link'
import { tabLink, tabRow } from '@/lib/tabs'

type Tab = { label: string; href: string }

export const EN_DAY_TABS: Tab[] = [
  { label: 'Today', href: '/en/today' },
  { label: 'Tomorrow', href: '/en/tomorrow' },
  { label: 'This weekend', href: '/en/this-weekend' },
  { label: 'Fixtures', href: '/en/fixtures' },
]

export const EN_TABLE_TABS: Tab[] = [
  { label: 'Overall', href: '/en/table' },
  { label: 'Home', href: '/en/table/home' },
  { label: 'Away', href: '/en/table/away' },
  { label: 'Form', href: '/en/table/form' },
]

/** Pill tabs between related English pages. */
export function EnTabs({ tabs, active, label }: { tabs: Tab[]; active: string; label: string }) {
  return (
    <nav aria-label={label} className={`${tabRow} mt-5`}>
      {tabs.map((t) => (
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
