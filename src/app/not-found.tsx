import type { Metadata } from 'next'
import Link from 'next/link'
import { Header } from '@/components/Header'

export const metadata: Metadata = {
  title: 'Pagina niet gevonden | Eredivisie.tv',
}

// Next.js sends this root not-found with every page's payload, so it stays
// light: no ESPN data, no live bar or sidebar. Just the header, a search box
// and a few entry points.
const POPULAR = [
  { label: 'Op TV vandaag', href: '/eredivisie-op-tv-vandaag' },
  { label: 'Programma', href: '/programma' },
  { label: 'Stand', href: '/stand' },
  { label: 'Alle clubs', href: '/clubs' },
  { label: 'English', href: '/en' },
]

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 sm:px-5">
        <div className="flex flex-col items-center justify-center pb-16 pt-16 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-accent">404</p>
          <h1 className="mt-2 text-3xl font-extrabold text-foreground">Buitenspel</h1>
          <p className="mt-2 max-w-md text-sm text-muted">Deze pagina bestaat niet of de wedstrijd staat niet meer in het programma. Zoek een club, speler of wedstrijd:</p>
          <form action="/zoeken" className="mt-5 flex w-full max-w-md gap-2">
            <input
              type="search"
              name="q"
              placeholder="Bijvoorbeeld Ajax of Feyenoord"
              aria-label="Zoekterm"
              className="h-11 min-w-0 flex-1 rounded-lg bg-card px-4 text-sm text-foreground ring-1 ring-border outline-none focus:ring-2 focus:ring-accent"
            />
            <button type="submit" className="rounded-lg bg-accent px-5 text-sm font-bold text-white hover:bg-accent/90">Zoek</button>
          </form>
          <ul className="mt-6 flex flex-wrap justify-center gap-2">
            {POPULAR.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="inline-flex rounded-full bg-card px-3 py-1.5 text-sm font-semibold text-foreground shadow-sm ring-1 ring-border hover:text-accent">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
      {/* No full footer: this component rides along in every page's payload */}
      <footer className="border-t border-border py-8 text-center text-sm text-muted">
        <Link href="/" className="font-semibold text-foreground hover:text-accent">eredivisie.tv</Link> · Onafhankelijke gids voor de Eredivisie op TV
      </footer>
    </>
  )
}
