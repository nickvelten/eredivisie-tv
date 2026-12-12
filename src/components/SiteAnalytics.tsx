'use client'

import { Analytics, type BeforeSendEvent } from '@vercel/analytics/next'

// A device that keeps reloading one page (an Android webview on /club/feyenoord,
// a cable-TV screen showing the widget) is not a reader: after this many views
// of the same path within the window, further pageviews are dropped.
const MAX_VIEWS = 4
const WINDOW_MS = 60 * 60 * 1000
const KEY = 'et-pv'

function isRepeatReload(path: string): boolean {
  try {
    const now = Date.now()
    const log: Record<string, number[]> = JSON.parse(localStorage.getItem(KEY) ?? '{}')
    for (const p of Object.keys(log)) {
      log[p] = log[p].filter((t) => now - t < WINDOW_MS)
      if (log[p].length === 0) delete log[p]
    }
    const seen = log[path] ?? []
    const repeat = seen.length >= MAX_VIEWS
    if (!repeat) log[path] = [...seen, now]
    localStorage.setItem(KEY, JSON.stringify(log))
    return repeat
  } catch {
    return false
  }
}

function beforeSend(event: BeforeSendEvent): BeforeSendEvent | null {
  if (event.type !== 'pageview') return event
  try {
    return isRepeatReload(new URL(event.url).pathname) ? null : event
  } catch {
    return event
  }
}

export function SiteAnalytics() {
  return <Analytics beforeSend={beforeSend} />
}
