import Link from 'next/link'
import { ReactNode } from 'react'
import { EN_NAV } from '@/lib/i18n'
import { LanguageSwitch } from '../LanguageSwitch'
import { ThemeToggle } from '../ThemeToggle'

/** Chrome for the English edition: a lean header, English footer, no betting and no Dutch-only widgets. */
export function EnShell({ nlHref, active, children }: { nlHref: string; active?: string; children: ReactNode }) {
  return (
    <div lang="en" className="flex min-h-full flex-1 flex-col">
      <header className="site-header sticky top-0 z-50 border-b border-border shadow-sm">
        <div className="topbar">
          <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-2.5 sm:px-5 sm:py-3.5">
            <Link href="/en" className="flex shrink-0 items-center gap-2.5" aria-label="Eredivisie.tv, English home">
              <span aria-hidden="true" className="brand-mark h-8 w-8 shrink-0 sm:h-10 sm:w-10" />
              <span className="whitespace-nowrap text-lg font-extrabold tracking-tight sm:text-2xl">
                eredivisie<span className="font-bold opacity-70">.tv</span>
              </span>
            </Link>
            <div className="flex items-center gap-1">
              <ThemeToggle english />
              <LanguageSwitch />
            </div>
          </div>
        </div>
        <div className="bg-card/95 backdrop-blur-md">
          <nav aria-label="Main" className="no-scrollbar mx-auto flex max-w-5xl gap-0.5 overflow-x-auto px-2 sm:px-3">
            {EN_NAV.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={item.href === active ? 'page' : undefined}
                className={`relative shrink-0 whitespace-nowrap px-3 py-2.5 text-sm after:absolute after:inset-x-3 after:bottom-0 after:h-[3px] after:rounded-t-sm ${
                  item.href === active ? 'font-semibold text-foreground after:bg-accent' : 'font-medium text-muted hover:text-foreground'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-12 sm:px-5">{children}</main>
      <footer className="border-t border-border py-8 text-center text-sm text-muted">
        <p>
          <strong className="text-foreground">eredivisie.tv</strong> · Independent guide to the Dutch Eredivisie. Not affiliated with the Eredivisie or ESPN.
        </p>
        <p className="mt-2">
          All times are Amsterdam time (CET/CEST). <Link href={nlHref} hrefLang="nl" className="underline hover:text-foreground">Nederlandse versie</Link> ·{' '}
          <Link href="/privacy" className="underline hover:text-foreground">Privacy (Dutch)</Link>
        </p>
      </footer>
    </div>
  )
}
