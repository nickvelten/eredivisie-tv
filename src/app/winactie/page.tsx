import type { Metadata } from 'next'
import { KitShirt } from '@/components/KitShirt'
import { ACTIE, actieOpen, WINACTIE_URL } from '@/lib/winactie-config'
import { winactieClubs } from '@/lib/winactie'
import { WinactieForm } from './WinactieForm'
import { WinactieFooter, WinactieTop } from './Chrome'

const DESCRIPTION = `Kies je Eredivisie-club en maak gratis kans op een seizoenkaart ${ACTIE.season} (tot €${ACTIE.maxValue}). Meedoen kan tot en met ${ACTIE.endLabel}.`

export const metadata: Metadata = {
  title: `Win een seizoenkaart van je club | Seizoenkaartwinnen.nl`,
  description: DESCRIPTION,
  alternates: { canonical: `${WINACTIE_URL}/` },
  openGraph: { title: 'Win een seizoenkaart van je club', description: DESCRIPTION, url: `${WINACTIE_URL}/` },
  twitter: { card: 'summary_large_image', title: 'Win een seizoenkaart van je club', description: DESCRIPTION },
}

// Days left and the club list refresh hourly
export const revalidate = 3600

const STEPS = [
  { title: 'Kies je club', body: 'Alle 18 Eredivisie-clubs doen mee. Je kiest de club waarvan je de seizoenkaart wilt.' },
  { title: 'Vul je gegevens in', body: 'Naam, e-mail, woonplaats en leeftijd. Zo kunnen we de winnaar bereiken. Gratis, zonder aankoop.' },
  { title: 'Deel voor extra kansen', body: `Je krijgt een eigen link. Elke vriend die via die link meedoet, geeft jou een extra kans, tot ${ACTIE.maxExtraChances} extra.` },
]

const FAQ = [
  { q: 'Kost meedoen iets?', a: 'Nee. Meedoen is gratis en je hoeft niets te kopen.' },
  {
    q: 'Wat win ik precies?',
    a: `Een seizoenkaart voor seizoen ${ACTIE.season} van de club die je kiest, tot een waarde van €${ACTIE.maxValue}. We regelen de kaart samen met jou bij de club.`,
  },
  {
    q: 'Wanneer is de trekking?',
    a: `Meedoen kan tot en met ${ACTIE.endLabel}. Uiterlijk ${ACTIE.drawLabel} trekken we de winnaar willekeurig en krijgt die bericht per e-mail.`,
  },
  { q: 'Mag ik vaker meedoen?', a: 'Eén keer per persoon. Extra kansen verdien je door je link te delen.' },
  {
    q: 'Wat doen jullie met mijn gegevens?',
    a: 'We gebruiken ze voor de actie. Alleen als je dat aanvinkt, krijg je ook onze wekelijkse mail. We verkopen je gegevens niet. Zie de privacyverklaring.',
  },
]

function daysLeft(): number {
  return Math.max(0, Math.ceil((Date.parse(ACTIE.end) - Date.now()) / 86_400_000))
}

export default async function WinactiePage() {
  const clubs = await winactieClubs()
  const open = actieOpen()
  const days = daysLeft()
  const ticker = [...clubs, ...clubs]

  return (
    <div className="wa-page flex min-h-screen flex-col">
      {/* Hero */}
      <section className="wa-hero relative overflow-hidden">
        <PitchLines />
        <WinactieTop home />
        <div className="relative z-10 mx-auto max-w-6xl px-4 pb-10 pt-8 text-center sm:px-6 sm:pb-14 sm:pt-14">
          <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-white/85 ring-1 ring-white/15">
            <span className="h-2 w-2 animate-pulse rounded-full bg-[var(--wa)]" />
            {open ? `Nog ${days} ${days === 1 ? 'dag' : 'dagen'} meedoen` : 'Actie gesloten'}
          </p>
          <h1 className="mt-6 font-display uppercase leading-[0.82] text-white">
            <span className="block text-[2.2rem] tracking-wide text-white/80 sm:text-6xl">Win een</span>
            <span className="wa-headline block text-[clamp(3.4rem,16vw,10.5rem)] tracking-tight">Seizoenkaart</span>
            <span className="block text-[2.2rem] tracking-wide sm:text-6xl">
              van <span className="text-[var(--wa)] transition-colors duration-500">jouw club</span>
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base text-white/75 sm:text-lg">
            Kies je Eredivisie-club en maak gratis kans op een seizoenkaart {ACTIE.season} ter waarde van maximaal €{ACTIE.maxValue}.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a href="#meedoen" className="wa-cta rounded-2xl px-8 py-4 font-display text-2xl uppercase tracking-wide transition">
              Kies je club
            </a>
            <span className="text-sm text-white/60">Gratis · 1 minuut · tot en met {ACTIE.endLabel}</span>
          </div>
        </div>

        {/* All 18 kits rolling by */}
        <div className="relative z-10 overflow-hidden border-y border-white/10 bg-black/30 py-4" aria-hidden="true">
          <div className="wa-marquee flex w-max gap-8">
            {ticker.map((c, i) => (
              <div key={`${c.slug}-${i}`} className="flex items-center gap-2.5 opacity-90">
                <KitShirt club={c} size={34} />
                <span className="font-display text-lg uppercase tracking-wide text-white/70">{c.shortName}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Prize facts */}
      <section className="mx-auto grid w-full max-w-6xl grid-cols-3 gap-2 px-4 pt-8 sm:gap-4 sm:px-6">
        {[
          { big: `€${ACTIE.maxValue}`, small: 'maximale waarde' },
          { big: ACTIE.season, small: 'seizoen' },
          { big: '€0', small: 'om mee te doen' },
        ].map((f) => (
          <div key={f.small} className="rounded-2xl bg-white/[0.04] px-3 py-4 text-center ring-1 ring-white/10">
            <p className="font-display text-3xl text-white sm:text-5xl">{f.big}</p>
            <p className="mt-1 text-[11px] font-bold uppercase tracking-wider text-white/50 sm:text-xs">{f.small}</p>
          </div>
        ))}
      </section>

      {/* Enter */}
      <main id="meedoen" className="mx-auto w-full max-w-6xl scroll-mt-4 px-4 py-12 sm:px-6 sm:py-16">
        <WinactieForm clubs={clubs} open={open} />
      </main>

      {/* How it works */}
      <section className="border-t border-white/10 bg-white/[0.02]">
        <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
          <h2 className="font-display text-4xl uppercase text-white sm:text-5xl">Zo werkt het</h2>
          <ol className="mt-8 grid gap-4 sm:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.title} className="relative overflow-hidden rounded-3xl bg-white/[0.04] p-6 ring-1 ring-white/10">
                <span className="pointer-events-none absolute -right-2 -top-6 font-display text-[7rem] leading-none text-white/[0.06]">{i + 1}</span>
                <h3 className="font-display text-2xl uppercase text-white">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-white/70">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto w-full max-w-3xl px-4 py-14 sm:px-6">
        <h2 className="font-display text-4xl uppercase text-white sm:text-5xl">Vragen</h2>
        <div className="mt-6 divide-y divide-white/10 rounded-3xl bg-white/[0.04] ring-1 ring-white/10">
          {FAQ.map((f) => (
            <details key={f.q} className="group px-5 py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-bold text-white">
                {f.q}
                <span className="text-xl text-[var(--wa)] transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed text-white/70">{f.a}</p>
            </details>
          ))}
        </div>
        <p className="mt-6 text-sm text-white/60">
          Alles staat in de{' '}
          <a href="/winactie/voorwaarden" className="font-semibold text-white underline underline-offset-2">
            actievoorwaarden
          </a>
          .
        </p>
      </section>

      <WinactieFooter />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'WebPage',
            name: 'Win een seizoenkaart van je club',
            description: DESCRIPTION,
            url: `${WINACTIE_URL}/`,
            publisher: { '@type': 'Organization', name: 'Eredivisie.tv', url: 'https://eredivisie.tv' },
          }),
        }}
      />
    </div>
  )
}

/** Faint centre circle and halfway line behind the hero. */
function PitchLines() {
  return (
    <svg className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.07]" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <g fill="none" stroke="white" strokeWidth="3">
        <line x1="0" y1="560" x2="1200" y2="560" />
        <circle cx="600" cy="560" r="150" />
        <circle cx="600" cy="560" r="6" fill="white" />
        <rect x="40" y="40" width="1120" height="1040" />
      </g>
    </svg>
  )
}
