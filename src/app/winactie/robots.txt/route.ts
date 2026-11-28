import { WINACTIE_URL } from '@/lib/winactie-config'

/** robots.txt for seizoenkaartwinnen.nl (rewritten from /robots.txt on that host). */
export function GET() {
  return new Response(`User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${WINACTIE_URL}/sitemap.xml\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
