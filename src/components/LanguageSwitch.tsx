'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { enPathFor, nlPathFor } from '@/lib/i18n'

/**
 * NL | EN switch for both headers. Goes to the twin of the current page, or
 * to the other edition's homepage when the page exists in one language only.
 * On phones only the other language is shown, to save room.
 */
export function LanguageSwitch() {
  const path = usePathname() ?? '/'
  const english = path === '/en' || path.startsWith('/en/')
  const nlHref = english ? (nlPathFor(path) ?? '/') : path
  const enHref = english ? path : (enPathFor(path) ?? '/en')
  const items = [
    { code: 'nl', label: 'NL', href: nlHref, active: !english, title: 'Nederlands' },
    { code: 'en', label: 'EN', href: enHref, active: english, title: 'English' },
  ]

  return (
    <nav aria-label={english ? 'Language' : 'Taal'} className="flex shrink-0 items-center rounded-full p-0.5 ring-1 ring-border">
      {items.map((item) =>
        item.active ? (
          <span
            key={item.code}
            lang={item.code}
            aria-current="true"
            title={item.title}
            className="hidden rounded-full bg-accent px-2.5 py-1 text-xs font-bold text-(--bar) sm:inline"
          >
            {item.label}
          </span>
        ) : (
          <Link
            key={item.code}
            href={item.href}
            hrefLang={item.code}
            lang={item.code}
            title={item.title}
            aria-label={item.title}
            className="rounded-full px-2.5 py-1 text-xs font-bold text-muted transition-colors hover:text-accent"
          >
            {item.label}
          </Link>
        )
      )}
    </nav>
  )
}
