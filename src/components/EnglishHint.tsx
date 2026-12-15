'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import { enPathFor } from '@/lib/i18n'

const KEY = 'enHintDismissed'

/** Shown in the competition strip: a dismissible "View in English" hint for visitors whose browser does not ask for Dutch. No redirect. */
export function EnglishHint() {
  const path = usePathname() ?? '/'
  const [show, setShow] = useState(false)
  const en = enPathFor(path)

  useEffect(() => {
    try {
      const langs = navigator.languages?.length ? navigator.languages : [navigator.language]
      const dutch = langs.some((l) => /^(nl|fy|li)\b/i.test(l))
      // eslint-disable-next-line react-hooks/set-state-in-effect -- browser languages are only known after mount
      if (!dutch && !localStorage.getItem(KEY)) setShow(true)
    } catch {
      // Storage unavailable: stay quiet
    }
  }, [])

  if (!show || !en) return null

  const dismiss = () => {
    setShow(false)
    try {
      localStorage.setItem(KEY, '1')
    } catch {}
  }

  return (
    // One quiet line under the competition strip instead of a card on top of every page
    <div lang="en" className="border-t border-border">
      <div className="mx-auto flex max-w-7xl items-center justify-end gap-3 px-4 py-1 text-xs sm:px-5">
        <Link href={en} hrefLang="en" className="font-semibold text-foreground underline decoration-1 underline-offset-2 hover:no-underline">
          View this page in English →
        </Link>
        <button type="button" onClick={dismiss} aria-label="Dismiss" className="px-1 text-muted-light hover:text-foreground">✕</button>
      </div>
    </div>
  )
}
