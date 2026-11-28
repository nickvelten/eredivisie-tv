import Link from 'next/link'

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
    <nav aria-label={label} className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1 pt-5">
      {tabs.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.href === active ? 'page' : undefined}
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${t.href === active ? 'bg-accent text-white' : 'bg-card text-muted ring-1 ring-border hover:text-accent'}`}
        >
          {t.label}
        </Link>
      ))}
    </nav>
  )
}
