/**
 * Network footer shared by eredivisie.tv, seizoenkaartwinnen.nl and
 * voetbalstijl.nl. Each site keeps its own copy (no shared package), so a
 * site can be sold or moved on its own. Keep SITES in sync by hand; only
 * SELF differs per site. v4 (Nick, 29 nov 2026): one quiet line of text,
 * no pills or icons, the current site left out. Links to other network
 * sites always open in a new window.
 */
const SELF = 'eredivisie.tv'

const SITES = [
  { domain: 'eredivisie.tv', tagline: 'Welke wedstrijd is vandaag op TV?' },
  { domain: 'seizoenkaartwinnen.nl', tagline: 'Win een seizoenkaart van je club' },
  { domain: 'voetbalstijl.nl', tagline: 'Alle nieuwe clubshirts en waar je ze koopt' },
]

export function NetworkFooter() {
  const others = SITES.filter((s) => s.domain !== SELF)
  return (
    <nav aria-label="Het voetbalnetwerk" className="py-4 text-center text-[13px] leading-relaxed">
      <span className="opacity-70">Ook van ons: </span>
      {others.map((s, n) => (
        <span key={s.domain}>
          {n > 0 && <span aria-hidden="true" className="mx-2 opacity-25">·</span>}
          <a
            href={`https://${s.domain}/?utm_source=${SELF}&utm_medium=network_footer`}
            target="_blank"
            rel="noopener"
            title={s.tagline}
            className="font-semibold opacity-70 underline-offset-4 transition hover:underline hover:opacity-100"
          >
            {s.domain}
            <span className="sr-only"> (opent in nieuw venster)</span>
          </a>
        </span>
      ))}
    </nav>
  )
}
