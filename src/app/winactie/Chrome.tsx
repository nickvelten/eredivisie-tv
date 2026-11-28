import { ReactNode } from 'react'
import { ACTIE, CONTACT } from '@/lib/winactie-config'

/** Brand row on top of every winactie page. */
export function WinactieTop({ home = false }: { home?: boolean }) {
  return (
    <div className="relative z-10 mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
      <a href={home ? '#' : '/winactie'} className="font-display text-xl uppercase tracking-wide text-white">
        Seizoenkaart<span className="text-[var(--wa)]">winnen</span>.nl
      </a>
      <a href="https://eredivisie.tv" className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold text-white/80 ring-1 ring-white/15 hover:bg-white/15">
        <span className="hidden sm:inline">Een actie van </span>eredivisie.tv
      </a>
    </div>
  )
}

const NETWORK = [
  { domain: 'eredivisie.tv', label: 'Eredivisie op TV vandaag' },
  { domain: 'seizoenkaartwinnen.nl', label: 'Win een seizoenkaart' },
  { domain: 'voetbalstijl.nl', label: 'Shirtgids per club' },
]

/** Strip shared by the sites in the network; each site keeps its own copy. */
function NetworkFooter() {
  return (
    <div className="border-t border-white/10">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-5 sm:flex-row sm:items-center sm:gap-6 sm:px-6">
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/40">Het voetbalnetwerk</p>
        <ul className="flex flex-wrap gap-x-6 gap-y-2 text-xs">
          {NETWORK.map((n) =>
            n.domain === 'seizoenkaartwinnen.nl' ? (
              <li key={n.domain} aria-current="page" className="text-white/80">
                <span className="font-bold">{n.domain}</span> <span className="text-white/45">{n.label}</span>
              </li>
            ) : (
              <li key={n.domain}>
                <a
                  href={`https://${n.domain}/?utm_source=seizoenkaartwinnen.nl&utm_medium=network_footer`}
                  className="text-white/70 hover:text-white"
                >
                  <span className="font-bold">{n.domain}</span> <span className="text-white/45">{n.label}</span>
                </a>
              </li>
            )
          )}
        </ul>
      </div>
    </div>
  )
}

export function WinactieFooter() {
  return (
    <footer className="border-t border-white/10 bg-black/30">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 text-xs text-white/50 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <p className="max-w-xl">
          Gratis promotionele actie van eredivisie.tv, volgens de Gedragscode Promotionele Kansspelen. Niet gelieerd aan de Eredivisie of aan de clubs.
          Meedoen vanaf {ACTIE.minAge} jaar.
        </p>
        <nav className="flex flex-wrap gap-x-5 gap-y-2 font-semibold text-white/70">
          <a href="/winactie/voorwaarden" className="hover:text-white">Actievoorwaarden</a>
          <a href="/winactie/privacy" className="hover:text-white">Privacy</a>
          <a href={`mailto:${CONTACT}`} className="hover:text-white">Contact</a>
          <a href="https://eredivisie.tv" className="hover:text-white">Eredivisie.tv</a>
        </nav>
      </div>
      <NetworkFooter />
    </footer>
  )
}

/** Plain text page (terms, privacy) in the same dark style. */
export function WinactieTextPage({ title, intro, sections }: { title: string; intro?: ReactNode; sections: { title: string; body: ReactNode[] }[] }) {
  return (
    <div className="wa-page flex min-h-screen flex-col">
      <div className="wa-hero">
        <WinactieTop />
        <div className="mx-auto max-w-3xl px-4 pb-10 pt-6 sm:px-6">
          <h1 className="font-display text-5xl uppercase leading-none text-white sm:text-6xl">{title}</h1>
          {intro && <div className="mt-3 text-sm text-white/70">{intro}</div>}
        </div>
      </div>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
        <ol className="space-y-8">
          {sections.map((s, i) => (
            <li key={s.title}>
              <h2 className="font-display text-2xl uppercase text-white">
                <span className="mr-2 text-[var(--wa)]">{i + 1}.</span>
                {s.title}
              </h2>
              <div className="mt-2 space-y-2 text-[15px] leading-relaxed text-white/75">
                {s.body.map((b, j) => (
                  <p key={j}>{b}</p>
                ))}
              </div>
            </li>
          ))}
        </ol>
        <a href="/winactie" className="wa-cta mt-12 inline-block rounded-2xl px-6 py-3 font-display text-xl uppercase">
          Naar de actie
        </a>
      </main>
      <WinactieFooter />
    </div>
  )
}
