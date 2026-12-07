import { revalidateTag } from 'next/cache'
import { fetchEredivisieData } from '@/lib/espn'
import { HIGHLIGHTS_TAG, syncHighlights } from '@/lib/highlights'

export const dynamic = 'force-dynamic'

/**
 * Called on a schedule (GitHub Actions, with the push run). Stores the links
 * to new ESPN summaries so match pages keep them once they drop off the feed.
 */
export async function GET() {
  const { allMatches } = await fetchEredivisieData()
  const added = await syncHighlights(allMatches)
  if (added.length > 0) revalidateTag(HIGHLIGHTS_TAG, 'max')
  return Response.json({ added })
}
