import { AsyncLocalStorage } from 'node:async_hooks'
import { cache } from 'react'
import { unstable_cache } from 'next/cache'

/**
 * One cached copy of a processed dataset, shared by every page.
 *
 * Without this each page render read and parsed dozens of raw ESPN responses.
 * Now a render reads one small entry; the ESPN feeds are only fetched when
 * that entry expires. React's cache() shares the result between the layout,
 * the metadata and the page of a single render.
 *
 * Things to know:
 * - The lifetime also caps the lifetime of the page that reads it, so a page
 *   that may be an hour old has to read hourly data.
 * - fetch caching is off inside the loader (Next does this), so an expired
 *   entry always means fresh ESPN data.
 * - An incomplete result (a feed that was down or rate limited) is never
 *   stored: the previous copy stays in use until a complete one is loaded.
 * - Pages that miss the cache at the same moment share one load, and so do
 *   datasets with the same loader. The result is kept in memory for half a
 *   minute, which also stops a failing feed from being retried on every render.
 */

const loading = new AsyncLocalStorage<{ incomplete: boolean }>()

/** Call this when a feed fails. Pass the HTTP status if there was one: a 400 or 404 means "no data", not a failure. */
export function reportFeedFailure(status?: number): void {
  if (status === 400 || status === 404) return
  const current = loading.getStore()
  if (current) current.incomplete = true
}

class IncompleteDataError extends Error {
  constructor(name: string, readonly data: unknown) {
    super(`Incomplete data for "${name}", not cached`)
  }
}

type Loaded = { data: unknown; incomplete: boolean }

const MEMORY_MS = 30_000
const inMemory = new Map<unknown, Map<string, Promise<Loaded>>>()

function loadOnce<A extends Array<string | number>, T>(load: (...args: A) => Promise<T>, args: A): Promise<Loaded> {
  const byArgs = inMemory.get(load) ?? new Map<string, Promise<Loaded>>()
  inMemory.set(load, byArgs)
  const key = JSON.stringify(args)
  const running = byArgs.get(key)
  if (running) return running
  const state = { incomplete: false }
  const result = loading.run(state, () => load(...args)).then((data) => ({ data, incomplete: state.incomplete }))
  byArgs.set(key, result)
  const forget = () => byArgs.delete(key)
  result.then(() => setTimeout(forget, MEMORY_MS).unref(), forget)
  return result
}

// Entries outlive a deployment, so a new version of the code gets its own
const VERSION = process.env.VERCEL_GIT_COMMIT_SHA ?? 'local'

// Reading this entry limits the page that does so to one minute
const expireSoon = unstable_cache(async () => true, ['expire-soon'], { revalidate: 60 })

export function sharedData<A extends Array<string | number>, T>(name: string, seconds: number, load: (...args: A) => Promise<T>): (...args: A) => Promise<T> {
  const cached = unstable_cache(
    async (...args: A): Promise<T> => {
      const { data, incomplete } = await loadOnce(load, args)
      if (incomplete) throw new IncompleteDataError(name, data)
      return data as T
    },
    [name, String(seconds), VERSION],
    { revalidate: seconds }
  )
  return cache(async (...args: A): Promise<T> => {
    try {
      return await cached(...args)
    } catch (error) {
      if (!(error instanceof IncompleteDataError)) throw error
      // Nothing cached yet: show what we have, but not for long, and tell an enclosing loader
      await expireSoon()
      reportFeedFailure()
      return error.data as T
    }
  })
}
