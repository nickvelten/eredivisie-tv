'use client'

import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'

type FavoriteClubContextType = {
  favoriteSlug: string | null
  setFavoriteSlug: (slug: string | null) => void
}

const FavoriteClubContext = createContext<FavoriteClubContextType>({
  favoriteSlug: null,
  setFavoriteSlug: () => {},
})

export function useFavoriteClub() {
  return useContext(FavoriteClubContext)
}

const STORAGE_KEY = 'eredivisie-favorite-club'

export function FavoriteClubProvider({ children }: { children: ReactNode }) {
  const [favoriteSlug, setFavoriteSlugState] = useState<string | null>(null)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored) setFavoriteSlugState(stored)
    setLoaded(true)
  }, [])

  function setFavoriteSlug(slug: string | null) {
    setFavoriteSlugState(slug)
    if (slug) {
      localStorage.setItem(STORAGE_KEY, slug)
    } else {
      localStorage.removeItem(STORAGE_KEY)
    }
  }

  if (!loaded) {
    return <FavoriteClubContext.Provider value={{ favoriteSlug: null, setFavoriteSlug }}>
      {children}
    </FavoriteClubContext.Provider>
  }

  return (
    <FavoriteClubContext.Provider value={{ favoriteSlug, setFavoriteSlug }}>
      {children}
    </FavoriteClubContext.Provider>
  )
}
