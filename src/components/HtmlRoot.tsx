'use client'

import { useSelectedLayoutSegment } from 'next/navigation'
import { ReactNode } from 'react'

/**
 * The <html> element, with lang="en" under /en and lang="nl" elsewhere. The
 * segment is known during server rendering, so the HTML is correct before any
 * JavaScript runs and every page stays static.
 */
export function HtmlRoot({ className, children }: { className: string; children: ReactNode }) {
  const segment = useSelectedLayoutSegment()
  return (
    <html lang={segment === 'en' ? 'en' : 'nl'} className={className} data-scroll-behavior="smooth" suppressHydrationWarning>
      {children}
    </html>
  )
}
