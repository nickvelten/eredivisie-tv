/**
 * Network strip shared by eredivisie.tv, seizoenkaartwinnen.nl and
 * voetbalstijl.nl. Each site keeps its own copy (no shared package), so a
 * site can be sold or moved on its own. Keep the list in sync by hand.
 */
const SELF = 'eredivisie.tv'

const SITES = [
  { domain: 'eredivisie.tv', tagline: 'Eredivisie op TV vandaag' },
  { domain: 'seizoenkaartwinnen.nl', tagline: 'Win een seizoenkaart' },
  { domain: 'voetbalstijl.nl', tagline: 'Shirtgids per club' },
]

export function NetworkFooter() {
  return (
    <nav aria-label="Het voetbalnetwerk" className="border-t border-border py-6">
      <p className="mb-3 text-center text-xs font-bold uppercase tracking-widest text-muted">Het voetbalnetwerk</p>
      <ul className="flex flex-wrap justify-center gap-x-8 gap-y-3 text-sm">
        {SITES.map((s) => (
          <li key={s.domain} className="text-center">
            {s.domain === SELF ? (
              <span aria-current="page" className="font-bold text-foreground">{s.domain}</span>
            ) : (
              <a
                href={`https://${s.domain}/?utm_source=${SELF}&utm_medium=network_footer`}
                className="font-bold text-foreground transition-colors hover:text-accent"
              >
                {s.domain}
              </a>
            )}
            <span className="block text-xs text-muted">{s.tagline}</span>
          </li>
        ))}
      </ul>
    </nav>
  )
}
