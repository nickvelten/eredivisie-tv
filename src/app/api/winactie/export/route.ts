import { timingSafeEqual } from 'node:crypto'
import { exportEntries } from '@/lib/winactie'

export const dynamic = 'force-dynamic'

function authorized(key: string | null): boolean {
  const secret = process.env.WINACTIE_EXPORT_KEY
  if (!secret || !key) return false
  const a = Buffer.from(key)
  const b = Buffer.from(secret)
  return a.length === b.length && timingSafeEqual(a, b)
}

const cell = (v: unknown) => {
  const s = String(v ?? '')
  // Quote everything; a leading = + - @ would run as a formula in Excel
  return `"${(/^[=+\-@]/.test(s) ? `'${s}` : s).replace(/"/g, '""')}"`
}

/** GET ?key=<WINACTIE_EXPORT_KEY>: all entries as CSV (semicolons, for Dutch Excel). */
export async function GET(req: Request) {
  if (!authorized(new URL(req.url).searchParams.get('key'))) return new Response('Niet toegestaan', { status: 401 })
  const rows = await exportEntries()
  const header = ['datum', 'naam', 'e-mail', 'woonplaats', 'leeftijd', 'club', 'nieuwsbrief', 'deelcode', 'via code', 'vrienden', 'kansen']
  const lines = rows.map((r) =>
    [r.createdAt, r.name, r.email, r.city, r.age, r.club, r.newsletter ? 'ja' : 'nee', r.code, r.ref ?? '', r.friends, r.chances].map(cell).join(';')
  )
  return new Response('﻿' + [header.map(cell).join(';'), ...lines].join('\r\n'), {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="winactie-${new Date().toISOString().slice(0, 10)}.csv"`,
      'Cache-Control': 'no-store',
      'X-Robots-Tag': 'noindex',
    },
  })
}
