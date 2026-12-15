import { SITE_URL } from '@/lib/structured-data'

/**
 * IndexNow: tells Bing, Yandex, Seznam and others (and through Bing also
 * ChatGPT search) that a page changed, so a new result is crawled within
 * minutes. Google does not take part. The key file lives in public/.
 */
export const INDEXNOW_KEY = '2f4249800c098d50f34d30b48b182d0e'

export async function pingIndexNow(paths: string[]): Promise<number | undefined> {
  if (paths.length === 0 || process.env.VERCEL_ENV !== 'production') return undefined
  const host = new URL(SITE_URL).host
  try {
    const res = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host,
        key: INDEXNOW_KEY,
        keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
        urlList: [...new Set(paths)].map((p) => `${SITE_URL}${p}`),
      }),
    })
    return res.status
  } catch {
    return undefined
  }
}
