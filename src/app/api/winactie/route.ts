import { ACTIE, actieOpen } from '@/lib/winactie-config'
import { saveEntry, validCode, winactieClubs, winactieConfigured } from '@/lib/winactie'

const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[a-z]{2,24}$/i
const clean = (v: unknown, max: number) => (typeof v === 'string' ? v.replace(/\s+/g, ' ').trim().slice(0, max) : '')

/** Body: { name, email, city, age, club, terms, newsletter, ref?, website (honeypot), t (ms the form was open) }. */
export async function POST(req: Request) {
  if (!winactieConfigured()) return Response.json({ error: 'Meedoen is tijdelijk niet mogelijk. Probeer het later nog eens.' }, { status: 503 })
  if (!actieOpen()) return Response.json({ error: `Deze actie is gesloten. Meedoen kon tot en met ${ACTIE.endLabel}.` }, { status: 410 })

  const body = (await req.json().catch(() => null)) as Record<string, unknown> | null
  if (!body) return Response.json({ error: 'Ongeldige aanvraag' }, { status: 400 })
  // Bots fill the hidden field or submit instantly; pretend it worked
  if (clean(body.website, 200) || (typeof body.t === 'number' && body.t < 2500)) return Response.json({ ok: true, code: null })

  const name = clean(body.name, 80)
  const email = clean(body.email, 254).toLowerCase()
  const city = clean(body.city, 80)
  const age = Number(body.age)
  const clubSlug = clean(body.club, 60)

  const clubs = await winactieClubs()
  const club = clubs.find((c) => c.slug === clubSlug)
  const errors: string[] = []
  if (!club) errors.push('Kies je club.')
  if (name.length < 2) errors.push('Vul je naam in.')
  if (!EMAIL.test(email)) errors.push('Vul een geldig e-mailadres in.')
  if (city.length < 2) errors.push('Vul je woonplaats in.')
  if (!Number.isInteger(age) || age > 110) errors.push('Vul je leeftijd in.')
  else if (age < ACTIE.minAge) errors.push(`Meedoen kan vanaf ${ACTIE.minAge} jaar.`)
  if (body.terms !== true) errors.push('Ga akkoord met de actievoorwaarden.')
  if (errors.length || !club) return Response.json({ error: errors.join(' ') }, { status: 400 })

  try {
    const { code, existing } = await saveEntry({
      name,
      email,
      city,
      age,
      club: club.shortName,
      newsletter: body.newsletter === true,
      ref: validCode(body.ref) ? body.ref : undefined,
    })
    return Response.json({ ok: true, code, existing })
  } catch {
    return Response.json({ error: 'Er ging iets mis bij het opslaan. Probeer het nog eens.' }, { status: 500 })
  }
}
