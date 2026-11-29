import Image from 'next/image'
import { PRICES_CHECKED, providers } from '@/data/providers'

export function Providers() {
  return (
    <section id="providers" className="w-full py-10">
      <h2 className="mb-2 text-3xl font-extrabold leading-tight text-foreground">Waar kijk je de Eredivisie?</h2>
      <p className="mb-8 text-sm text-muted">
        ESPN zendt alle Eredivisie-wedstrijden uit. Een los ESPN-abonnement bestaat niet: je kijkt via je tv-provider,
        en online via de ESPN Watch-app of de app van je provider.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {providers.map((provider) => (
          <a
            key={provider.name}
            href={provider.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col justify-between rounded-xl bg-card p-5 shadow-sm ring-1 ring-border transition-all hover:shadow-md hover:ring-accent/20"
          >
            <div>
              <div className="mb-3 flex items-center gap-3">
                <span className="flex h-10 w-[88px] shrink-0 items-center justify-center rounded-lg bg-white p-1.5 ring-1 ring-border">
                  <Image src={provider.logo} alt={provider.name} width={80} height={28} className="max-h-7 w-auto max-w-full" />
                </span>
                <h3 className="text-xl font-bold leading-tight text-foreground">{provider.name}</h3>
              </div>
              <p className="text-sm text-muted">{provider.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {provider.channels.map((ch) => (
                  <span key={ch} className="rounded-full bg-background px-2.5 py-0.5 text-[11px] font-medium text-muted">{ch}</span>
                ))}
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-border pt-4">
              <span className="text-lg font-extrabold text-accent">{provider.price}</span>
              <span className="rounded-full bg-accent px-3 py-1 text-xs font-bold text-white opacity-0 transition-opacity group-hover:opacity-100">Bekijk →</span>
            </div>
          </a>
        ))}
      </div>
      <p className="mt-4 text-xs text-muted-light">
        Prijzen gecontroleerd in {PRICES_CHECKED}. Acties en pakketprijzen wisselen; kijk voor de actuele prijs bij de provider.
      </p>
    </section>
  )
}
