/**
 * Network footer shared by eredivisie.tv, seizoenkaartwinnen.nl and
 * voetbalstijl.nl. Each site keeps its own copy (no shared package), so a
 * site can be sold or moved on its own. Keep SITES in sync by hand; only
 * SELF differs per site. Colours are inline, so the strip looks the same on
 * every site, whatever its theme. Links to other network sites always open
 * in a new window (Nick, 29 nov 2026).
 */
const SELF = 'eredivisie.tv'

const SITES = [
  { domain: 'eredivisie.tv', tagline: 'Welke wedstrijd is vandaag op TV?', color: '#e4002b', ink: '#ffffff' },
  { domain: 'seizoenkaartwinnen.nl', tagline: 'Win een seizoenkaart van je club', color: '#ff5420', ink: '#ffffff' },
  { domain: 'voetbalstijl.nl', tagline: 'Alle nieuwe clubshirts en waar je ze koopt', color: '#c8ff00', ink: '#0d0d0d' },
]

export function NetworkFooter() {
  return (
    <nav aria-label="Het voetbalnetwerk" className="py-5">
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center sm:gap-5">
        <p className="text-[10px] font-bold uppercase tracking-[0.25em] opacity-50">Voetbalnetwerk</p>
        <ul className="flex flex-wrap justify-center gap-2">
          {SITES.map((s) => {
            const pill = 'inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[13px] font-bold tracking-tight transition-all'
            return (
              <li key={s.domain}>
                {s.domain === SELF ? (
                  <span aria-current="page" title={s.tagline} className={pill} style={{ background: s.color, color: s.ink }}>
                    {s.domain}
                    <span className="text-[9px] font-black uppercase tracking-widest opacity-70">hier</span>
                  </span>
                ) : (
                  <a
                    href={`https://${s.domain}/?utm_source=${SELF}&utm_medium=network_footer`}
                    target="_blank"
                    rel="noopener"
                    title={s.tagline}
                    className={`group ${pill} bg-[#111114] text-white/75 ring-1 ring-white/15 hover:text-white hover:ring-[var(--nf)]`}
                    style={{ ['--nf' as string]: s.color }}
                  >
                    {s.domain}
                    <span aria-hidden="true" className="text-white/40 transition-transform group-hover:-translate-y-px group-hover:translate-x-px group-hover:text-[var(--nf)]">
                      ↗
                    </span>
                    <span className="sr-only">(opent in nieuw venster)</span>
                  </a>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </nav>
  )
}
