'use client'

import { createContext, useContext, useEffect, useState, useCallback, type ReactNode } from 'react'

type LiveScore = {
  id: string
  status: 'scheduled' | 'live' | 'finished'
  score?: { home: number; away: number }
}

type LiveScoreContextType = {
  scores: Map<string, LiveScore>
  isPolling: boolean
}

const LiveScoreContext = createContext<LiveScoreContextType>({
  scores: new Map(),
  isPolling: false,
})

export function useLiveScores() {
  return useContext(LiveScoreContext)
}

export function useLiveScore(matchId: string) {
  const { scores } = useLiveScores()
  return scores.get(matchId)
}

export function LiveScoreProvider({
  children,
  hasLiveMatches: initialHasLive = false,
}: {
  children: ReactNode
  hasLiveMatches?: boolean
}) {
  const [scores, setScores] = useState<Map<string, LiveScore>>(new Map())
  const [isPolling, setIsPolling] = useState(false)

  const fetchScores = useCallback(async () => {
    try {
      const res = await fetch('/api/scores')
      if (!res.ok) return
      const data = await res.json()
      const map = new Map<string, LiveScore>()
      for (const s of data.scores) {
        map.set(s.id, s)
      }
      setScores(map)

      const hasLive = data.scores.some(
        (s: LiveScore) => s.status === 'live'
      )
      setIsPolling(hasLive || initialHasLive)
    } catch {
      // Silently fail — stale data is fine
    }
  }, [initialHasLive])

  useEffect(() => {
    fetchScores()
    const interval = setInterval(() => {
      fetchScores()
    }, 30_000)
    return () => clearInterval(interval)
  }, [fetchScores])

  return (
    <LiveScoreContext.Provider value={{ scores, isPolling }}>
      {children}
    </LiveScoreContext.Provider>
  )
}
