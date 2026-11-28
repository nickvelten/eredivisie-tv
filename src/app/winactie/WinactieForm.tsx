'use client'

import { FormEvent, useEffect, useMemo, useRef, useState } from 'react'
import { KitShirt } from '@/components/KitShirt'
import { kitBands } from '@/lib/kits'
import { track } from '@/lib/analytics'
import { ACTIE, WinactieClub } from '@/lib/winactie-config'

type Done = { code: string | null; club: string; existing?: boolean }
const STORE = 'winactie-deelname'

/** Main colour of a kit for accents: the first band that is not white. */
function kitAccent(club: WinactieClub): string {
  const bands = kitBands(club.slug, club.color)
  const pick = bands.find((b) => !/^#?f{3,6}$/i.test(b.color.replace('#', ''))) ?? bands[0]
  return pick.color
}

function onColor(hex: string): string {
  const h = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.6 ? '#0b0f1a' : '#ffffff'
}

export function WinactieForm({ clubs, open }: { clubs: WinactieClub[]; open: boolean }) {
  const [club, setClub] = useState<WinactieClub | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState<Done | null>(null)
  const [ref, setRef] = useState<string | undefined>()
  const [copied, setCopied] = useState(false)
  const openedAt = useRef(0)
  const formRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    openedAt.current = Date.now()
    const params = new URLSearchParams(window.location.search)
    const v = params.get('v')
    // eslint-disable-next-line react-hooks/set-state-in-effect -- URL, localStorage and the favourite club are only readable after mount
    if (v && /^[a-z2-9]{8}$/.test(v)) setRef(v)
    try {
      const saved = localStorage.getItem(STORE)
       
      if (saved) setDone(JSON.parse(saved) as Done)
    } catch {}
    // ?club= from a banner on a club page, else the favourite club from eredivisie.tv
    // (set by the theme script in the root layout)
    const wanted = params.get('club') || document.documentElement.dataset.club
    const match = wanted && clubs.find((c) => c.slug === wanted)
     
    if (match) setClub(match)
  }, [clubs])

  // The whole page takes on the colours of the chosen club
  useEffect(() => {
    if (!club) return
    const accent = kitAccent(club)
    const root = document.documentElement.style
    root.setProperty('--wa', accent)
    root.setProperty('--wa-on', onColor(accent))
  }, [club])

  const shareUrl = useMemo(() => {
    if (!done?.code || typeof window === 'undefined') return ''
    const base = window.location.pathname.startsWith('/winactie') ? '/winactie' : '/'
    return `${window.location.origin}${base}?v=${done.code}`
  }, [done])

  function choose(c: WinactieClub) {
    setClub(c)
    setError('')
    track('winactie_club', { club: c.shortName })
    if (window.matchMedia('(max-width: 1023px)').matches) {
      requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    }
  }

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!club) {
      setError('Kies eerst je club.')
      return
    }
    const f = new FormData(e.currentTarget)
    setBusy(true)
    setError('')
    try {
      const res = await fetch('/api/winactie', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: f.get('name'),
          email: f.get('email'),
          city: f.get('city'),
          age: Number(f.get('age')),
          club: club.slug,
          terms: f.get('terms') === 'on',
          newsletter: f.get('newsletter') === 'on',
          website: f.get('website'),
          ref,
          t: Date.now() - openedAt.current,
        }),
      })
      const data = (await res.json().catch(() => ({}))) as { error?: string; code?: string | null; existing?: boolean }
      if (!res.ok) throw new Error(data.error || 'Er ging iets mis. Probeer het nog eens.')
      const result: Done = { code: data.code ?? null, club: club.shortName, existing: data.existing }
      setDone(result)
      try {
        localStorage.setItem(STORE, JSON.stringify(result))
      } catch {}
      track('winactie_entry', { club: club.shortName, via: ref ? 'deellink' : 'direct', newsletter: f.get('newsletter') === 'on' ? 1 : 0 })
      requestAnimationFrame(() => formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Er ging iets mis.')
    } finally {
      setBusy(false)
    }
  }

  async function share() {
    const text = `Ik doe mee om een seizoenkaart van mijn club te winnen. Gratis meedoen, kies je club:`
    if (navigator.share) {
      try {
        await navigator.share({ title: 'Win een seizoenkaart', text, url: shareUrl })
        track('winactie_share', { method: 'native' })
        return
      } catch {
        return
      }
    }
    copy()
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(shareUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
      track('winactie_share', { method: 'copy' })
    } catch {}
  }

  const whatsapp = `https://wa.me/?text=${encodeURIComponent(`Win een seizoenkaart van je club! Gratis meedoen: ${shareUrl}`)}`

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_26rem] lg:gap-10">
      {/* Step 1: club */}
      <div>
        <StepTitle n={1} title="Kies je club" />
        <ul className="mt-5 grid grid-cols-3 gap-2.5 sm:grid-cols-4 sm:gap-3 xl:grid-cols-6" role="list">
          {clubs.map((c) => {
            const active = club?.slug === c.slug
            return (
              <li key={c.slug}>
                <button
                  type="button"
                  onClick={() => choose(c)}
                  aria-pressed={active}
                  className={`wa-club group relative flex h-full w-full flex-col items-center gap-2 rounded-2xl px-2 pb-3 pt-4 text-center transition duration-200 ${
                    active ? 'wa-club-active' : ''
                  }`}
                >
                  <span className="transition duration-300 group-hover:-translate-y-1 group-hover:scale-105">
                    <KitShirt club={{ slug: c.slug, color: c.color, shortName: c.shortName }} size={56} />
                  </span>
                  <span className="text-[13px] font-bold leading-tight text-white/90 sm:text-sm">{c.shortName}</span>
                  {active && (
                    <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-[var(--wa)] text-[11px] font-black text-[var(--wa-on)]">
                      ✓
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      </div>

      {/* Step 2 and 3: details, then share */}
      <div ref={formRef} className="scroll-mt-6 lg:sticky lg:top-6 lg:self-start">
        <div className="wa-card relative overflow-hidden rounded-3xl p-5 sm:p-7">
          <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-[var(--wa)] opacity-30 blur-3xl" />
          {done ? (
            <div className="relative">
              <p className="font-display text-sm uppercase tracking-[0.2em] text-[var(--wa)]">{done.existing ? 'Je deed al mee' : 'Je doet mee'}</p>
              <h3 className="mt-1 font-display text-4xl uppercase leading-none text-white">
                Succes, {done.club}-fan!
              </h3>
              <p className="mt-3 text-sm text-white/75">
                Je maakt kans op een seizoenkaart {ACTIE.season}. De trekking is uiterlijk {ACTIE.drawLabel}; de winnaar krijgt bericht per e-mail.
              </p>
              {done.code && (
                <>
                  <div className="mt-6 rounded-2xl bg-white/5 p-4 ring-1 ring-white/10">
                    <StepTitle n={3} title="Vergroot je kans" small />
                    <p className="mt-2 text-sm text-white/75">
                      Elke vriend die via jouw link meedoet, geeft jou een extra kans. Tot {ACTIE.maxExtraChances} extra kansen.
                    </p>
                    <div className="mt-3 flex items-center gap-2 rounded-xl bg-black/40 px-3 py-2.5 ring-1 ring-white/10">
                      <span className="min-w-0 flex-1 truncate font-mono text-xs text-white/80">{shareUrl}</span>
                      <button type="button" onClick={copy} className="shrink-0 text-xs font-bold text-[var(--wa)] hover:underline">
                        {copied ? 'Gekopieerd' : 'Kopieer'}
                      </button>
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <a
                        href={whatsapp}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => track('winactie_share', { method: 'whatsapp' })}
                        className="flex items-center justify-center gap-2 rounded-xl bg-[#25d366] px-3 py-3 text-sm font-bold text-[#0b0f1a] transition hover:brightness-110"
                      >
                        WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={share}
                        className="rounded-xl bg-white/10 px-3 py-3 text-sm font-bold text-white ring-1 ring-white/15 transition hover:bg-white/15"
                      >
                        Delen
                      </button>
                    </div>
                  </div>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  setDone(null)
                  try {
                    localStorage.removeItem(STORE)
                  } catch {}
                }}
                className="mt-5 text-xs font-semibold text-white/50 underline-offset-2 hover:text-white/80 hover:underline"
              >
                Iemand anders laten meedoen op dit apparaat
              </button>
            </div>
          ) : !open ? (
            <div className="relative">
              <h3 className="font-display text-3xl uppercase text-white">Deze actie is gesloten</h3>
              <p className="mt-2 text-sm text-white/75">
                Meedoen kon tot en met {ACTIE.endLabel}. De winnaar krijgt persoonlijk bericht. Houd eredivisie.tv in de gaten voor de volgende actie.
              </p>
            </div>
          ) : (
            <form onSubmit={submit} className="relative" noValidate={false}>
              <StepTitle n={2} title="Vul je gegevens in" />
              <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
                {club ? (
                  <>
                    <KitShirt club={{ slug: club.slug, color: club.color, shortName: club.shortName }} size={40} />
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-white/50">Seizoenkaart {ACTIE.season}</p>
                      <p className="truncate font-display text-xl uppercase leading-tight text-white">{club.shortName}</p>
                    </div>
                  </>
                ) : (
                  <p className="px-1 py-2 text-sm text-white/60">Kies eerst je club.</p>
                )}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <Field name="name" label="Naam" autoComplete="name" className="col-span-2" />
                <Field name="email" label="E-mailadres" type="email" autoComplete="email" inputMode="email" className="col-span-2" />
                <Field name="city" label="Woonplaats" autoComplete="address-level2" />
                <Field name="age" label="Leeftijd" type="number" inputMode="numeric" min={ACTIE.minAge} max={110} />
              </div>
              {/* Honeypot: hidden from people, filled in by bots */}
              <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

              <label className="mt-4 flex items-start gap-3 text-sm text-white/80">
                <input type="checkbox" name="terms" required className="wa-check mt-0.5" />
                <span>
                  Ik ben {ACTIE.minAge} jaar of ouder en ga akkoord met de{' '}
                  <a href="/winactie/voorwaarden" target="_blank" className="font-semibold text-white underline underline-offset-2">
                    actievoorwaarden
                  </a>{' '}
                  en de{' '}
                  <a href="/winactie/privacy" target="_blank" className="font-semibold text-white underline underline-offset-2">
                    privacyverklaring
                  </a>
                  .
                </span>
              </label>
              <label className="mt-3 flex items-start gap-3 text-sm text-white/80">
                <input type="checkbox" name="newsletter" className="wa-check mt-0.5" />
                <span>Stuur me ook de wekelijkse mail met de Eredivisie-wedstrijden op TV. Afmelden kan altijd. (Niet verplicht.)</span>
              </label>

              {error && (
                <p role="alert" className="mt-4 rounded-xl bg-red-500/15 px-3 py-2 text-sm font-semibold text-red-200 ring-1 ring-red-400/30">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="wa-cta mt-5 w-full rounded-2xl px-5 py-4 font-display text-2xl uppercase tracking-wide transition disabled:opacity-60"
              >
                {busy ? 'Even geduld…' : club ? `Ik doe mee voor ${club.shortName}` : 'Ik doe mee'}
              </button>
              <p className="mt-3 text-center text-xs text-white/50">Gratis meedoen. Geen aankoop nodig.</p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}

function StepTitle({ n, title, small }: { n: number; title: string; small?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <span
        className={`flex shrink-0 items-center justify-center rounded-full bg-[var(--wa)] font-display text-[var(--wa-on)] ${
          small ? 'h-7 w-7 text-base' : 'h-9 w-9 text-xl'
        }`}
      >
        {n}
      </span>
      <h2 className={`font-display uppercase leading-none text-white ${small ? 'text-xl' : 'text-3xl sm:text-4xl'}`}>{title}</h2>
    </div>
  )
}

function Field({
  name,
  label,
  className = '',
  ...rest
}: { name: string; label: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-xs font-bold uppercase tracking-wider text-white/55">{label}</span>
      <input
        name={name}
        required
        {...rest}
        className="w-full rounded-xl bg-white/[0.07] px-3.5 py-3 text-base text-white outline-none ring-1 ring-white/15 transition placeholder:text-white/30 focus:bg-white/10 focus:ring-2 focus:ring-[var(--wa)]"
      />
    </label>
  )
}
