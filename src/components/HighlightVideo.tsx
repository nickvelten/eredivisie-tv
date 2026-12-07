import { Match } from '@/data/types'
import { Highlight } from '@/lib/highlights'
import { HighlightPlayer } from './HighlightPlayer'

/**
 * The ESPN summary of a finished match. Shows a still first and only loads
 * YouTube's player after a tap (no cookies or player script until then).
 */
export function HighlightVideo({ highlight, match }: { highlight: Highlight; match: Match }) {
  const name = `${match.homeTeam.shortName} – ${match.awayTeam.shortName}`
  const thumb = `https://i.ytimg.com/vi/${highlight.videoId}/hqdefault.jpg`
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: `Samenvatting ${match.homeTeam.name} – ${match.awayTeam.name}`,
    description: highlight.title,
    thumbnailUrl: [thumb],
    uploadDate: highlight.published,
    embedUrl: `https://www.youtube-nocookie.com/embed/${highlight.videoId}`,
    contentUrl: `https://www.youtube.com/watch?v=${highlight.videoId}`,
    publisher: { '@type': 'Organization', name: 'ESPN Nederland', url: 'https://www.espn.nl' },
  }

  return (
    <section className="w-full py-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <h2 className="mb-3 text-3xl font-extrabold leading-tight text-foreground">Samenvatting {name}</h2>
      <HighlightPlayer videoId={highlight.videoId} thumb={thumb} label={`Speel de samenvatting van ${name} af`} />
      <p className="mt-2 text-xs text-muted">Video van ESPN via YouTube. Pas na het afspelen laadt YouTube.</p>
    </section>
  )
}
