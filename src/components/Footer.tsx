import Image from 'next/image'
import Link from 'next/link'
import { Club } from '@/data/types'
import { CONTACT_EMAIL } from './SiteNotices'
import { ConsentSettingsButton } from './ConsentBanner'
import { NetworkFooter } from './NetworkFooter'

type FooterLink = { label: string; href: string; hrefLang?: string }

// Grouped so the links sit in tidy columns, two side by side on phones
const FOOTER_GROUPS: { title: string; links: FooterLink[] }[] = [
  {
    title: 'Op TV',
    links: [
      { label: 'Op TV vandaag', href: '/eredivisie-op-tv-vandaag' },
      { label: 'Dit weekend', href: '/eredivisie-dit-weekend' },
      { label: 'Toppers', href: '/toppers' },
      { label: 'Europees voetbal', href: '/europees-voetbal' },
      { label: 'Programma', href: '/programma' },
      { label: 'Zenders', href: '/zender/espn-1' },
      { label: 'Eredivisie kijken', href: '/gids' },
    ],
  },
  {
    title: 'Competitie',
    links: [
      { label: 'Uitslagen', href: '/uitslagen' },
      { label: 'Stand', href: '/stand' },
      { label: 'Topscorers', href: '/topscorers' },
      { label: 'Statistieken', href: '/statistieken' },
      { label: 'Clubs', href: '/clubs' },
    ],
  },
  {
    title: 'Tools',
    links: [
      { label: 'Restprogramma', href: '/restprogramma' },
      { label: 'Standcalculator', href: '/standcalculator' },
      { label: 'Vergelijken', href: '/vergelijk' },
      { label: 'Widget', href: '/widget-insluiten' },
    ],
  },
  {
    title: 'Meer',
    links: [
      { label: 'Eerste divisie', href: '/eerste-divisie' },
      { label: 'Beker', href: '/knvb-beker' },
      { label: 'English', href: '/en', hrefLang: 'en' },
      { label: 'Website te koop', href: '/te-koop' },
    ],
  },
]

export function Footer({ clubs = [] }: { clubs?: Club[] }) {
  return (
    <footer className="border-t border-border bg-card py-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-5">
        {clubs.length > 0 && (
          <nav aria-label="Clubs" className="mb-10">
            <p className="mb-4 text-xs font-bold uppercase tracking-widest text-muted">Eredivisie-clubs op TV</p>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 sm:grid-cols-3 lg:grid-cols-6">
              {clubs.map((club) => (
                <li key={club.id}>
                  <Link href={`/club/${club.slug}`} className="flex items-center gap-2 text-sm text-muted transition-colors hover:text-accent">
                    <Image src={club.logo} alt="" width={16} height={16} className="h-4 w-4 shrink-0" />
                    <span className="truncate">{club.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-8 border-t border-border pt-8 sm:grid-cols-4">
          {FOOTER_GROUPS.map((group) => (
            <div key={group.title}>
              <p className="mb-3 text-xs font-bold uppercase tracking-widest text-muted">{group.title}</p>
              <ul className="space-y-2 text-sm font-medium text-muted">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} hrefLang={link.hrefLang} className="transition-colors hover:text-foreground">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <div className="mt-10 flex flex-col items-center gap-4 border-t border-border pt-8 text-center">
          <p className="text-base font-extrabold tracking-tight text-foreground">
            eredivisie<span className="text-accent">.tv</span>
          </p>
          <div className="space-y-1.5 text-xs text-muted-light">
            <p>Niet officieel gelieerd aan de Eredivisie. Uitzendinformatie kan wijzigen; raadpleeg je provider.</p>
            <p>Vragen, ideeën of interesse in overname: <a href={`mailto:${CONTACT_EMAIL}`} className="underline transition-colors hover:text-foreground">{CONTACT_EMAIL}</a></p>
            <p>
              <Link href="/privacy" className="underline transition-colors hover:text-foreground">Privacy</Link>
              {process.env.NEXT_PUBLIC_GA_ID && (
                <>
                  {' · '}
                  <ConsentSettingsButton />
                </>
              )}
            </p>
            <p>18+ | Wat kost gokken jou? Stop op tijd. <a href="https://www.loketkansspel.nl" target="_blank" rel="noopener noreferrer" className="underline transition-colors hover:text-foreground">loketkansspel.nl</a></p>
          </div>
        </div>
        <div className="mt-8">
          <NetworkFooter />
        </div>
      </div>
    </footer>
  )
}
