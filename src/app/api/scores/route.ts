import { fetchLiveScores } from '@/lib/espn-fetchers'

export const dynamic = 'force-dynamic'

export async function GET() {
  const scores = await fetchLiveScores()
  return Response.json({ scores }, {
    headers: {
      'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=10',
    },
  })
}
