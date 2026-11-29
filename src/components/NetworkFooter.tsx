/**
 * Network footer shared by eredivisie.tv, seizoenkaartwinnen.nl and
 * voetbalstijl.nl. Each site keeps its own copy (no shared package), so a
 * site can be sold or moved on its own. Keep SITES in sync by hand; only
 * SELF differs per site. Colours are inline, so the cards look the same on
 * every site, whatever its theme.
 */
const SELF = 'eredivisie.tv'

const SITES = [
  { domain: 'eredivisie.tv', tagline: 'Welke wedstrijd is vandaag op TV?', mark: 'TV', color: '#e4002b', ink: '#ffffff' },
  { domain: 'seizoenkaartwinnen.nl', tagline: 'Win een seizoenkaart van je club', mark: 'SK', color: '#ff5420', ink: '#ffffff' },
  { domain: 'voetbalstijl.nl', tagline: 'Alle nieuwe clubshirts en waar je ze koopt', mark: 'VS', color: '#c8ff00', ink: '#0d0d0d' },
]

export function NetworkFooter() {
  return (
    <nav aria-label="Het voetbalnetwerk" className="py-8">
      <p className="mb-4 text-center text-xs font-bold uppercase tracking-[0.2em] opacity-60">Het voetbalnetwerk</p>
      <ul className="grid gap-3 sm:grid-cols-3">
        {SITES.map((s) => {
          const here = s.domain === SELF
          const body = (
            <>
              <span
                aria-hidden="true"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-black tracking-tight"
                style={{ background: s.color, color: s.ink }}
              >
                {s.mark}
              </span>
              <span className="min-w-0 flex-1">
                {here && (
                  <span
                    className="mb-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                    style={{ background: s.color, color: s.ink }}
                  >
                    Je bent hier
                  </span>
                )}
                <span className="block break-words text-base font-bold text-white">{s.domain}</span>
                <span className="block text-xs leading-snug text-white/60">{s.tagline}</span>
              </span>
              {!here && (
                <span aria-hidden="true" className="shrink-0 text-lg text-white/50 transition-transform group-hover:translate-x-1 group-hover:text-white">
                  →
                </span>
              )}
            </>
          )
          const cls = 'group flex h-full items-center gap-3 rounded-2xl p-4 transition-all'
          const bg = `radial-gradient(120% 160% at 0% 0%, ${s.color}59 0%, transparent 60%), #111114`
          return (
            <li key={s.domain}>
              {here ? (
                <div aria-current="page" className={cls} style={{ background: bg, boxShadow: `inset 0 0 0 2px ${s.color}` }}>
                  {body}
                </div>
              ) : (
                <a
                  href={`https://${s.domain}/?utm_source=${SELF}&utm_medium=network_footer`}
                  className={`${cls} hover:-translate-y-0.5`}
                  style={{ background: bg, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.12)' }}
                >
                  {body}
                </a>
              )}
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
