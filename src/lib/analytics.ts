'use client'

import { sendGAEvent } from '@next/third-parties/google'
import { track as vercelTrack } from '@vercel/analytics'

/**
 * Sends an event to Vercel Web Analytics (cookieless, so it counts every
 * visitor) and to GA4 when Google Analytics is loaded (NEXT_PUBLIC_GA_ID set
 * and consent given). Events: club_select, search, search_select,
 * calendar_add, odds_click, compare, widget_embed, winactie_banner, ...
 */
export function track(event: string, params: Record<string, string | number | undefined> = {}) {
  if (typeof window === 'undefined') return
  try {
    // Vercel Pro keeps two custom properties per event: send the first two that are set
    const props = Object.fromEntries(Object.entries(params).filter(([, v]) => v !== undefined && v !== '').slice(0, 2)) as Record<string, string | number>
    vercelTrack(event, props)
  } catch {}
  try {
    if (!('gtag' in window || 'dataLayer' in window)) return
    sendGAEvent('event', event, params)
  } catch {}
}
