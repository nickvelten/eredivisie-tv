'use client'

import Image from 'next/image'
import { useState } from 'react'
import { track } from '@/lib/analytics'

export function HighlightPlayer({ videoId, thumb, label }: { videoId: string; thumb: string; label: string }) {
  const [playing, setPlaying] = useState(false)

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-sm ring-1 ring-border">
      {playing ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${videoId}?autoplay=1&rel=0`}
          title={label}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button
          type="button"
          onClick={() => {
            setPlaying(true)
            track('highlight_play', { video: videoId })
          }}
          aria-label={label}
          className="group absolute inset-0 h-full w-full"
        >
          <Image src={thumb} alt="" fill unoptimized sizes="(min-width: 1024px) 720px, 100vw" className="object-cover transition-opacity group-hover:opacity-90" />
          <span className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#c8102e] text-white shadow-xl transition-transform group-hover:scale-110 sm:h-20 sm:w-20">
            <svg viewBox="0 0 24 24" fill="currentColor" className="ml-1 h-8 w-8" aria-hidden="true">
              <path d="M8 5.14v13.72a1 1 0 001.5.86l11.24-6.86a1 1 0 000-1.72L9.5 4.28A1 1 0 008 5.14z" />
            </svg>
          </span>
        </button>
      )}
    </div>
  )
}
