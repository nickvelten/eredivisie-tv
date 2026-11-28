'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useId, useState } from 'react'
import type { SearchItem } from '@/lib/search-shared'
import { track } from '@/lib/analytics'

/** Two player inputs with suggestions; navigates to /vergelijk/a-vs-b. */
export function ComparePicker({ initialA = '', initialB = '' }: { initialA?: string; initialB?: string }) {
  const router = useRouter()
  const listId = useId()
  const [players, setPlayers] = useState<SearchItem[]>([])
  const [a, setA] = useState(initialA)
  const [b, setB] = useState(initialB)

  useEffect(() => {
    fetch('/api/zoek-index')
      .then((r) => (r.ok ? r.json() : []))
      .then((items: SearchItem[]) => setPlayers(items.filter((i) => i.type === 'speler')))
      .catch(() => {})
  }, [])

  const find = (name: string) => players.find((p) => p.title.toLowerCase() === name.trim().toLowerCase())
  const pa = find(a)
  const pb = find(b)
  const sa = pa?.href.replace('/speler/', '')
  const sb = pb?.href.replace('/speler/', '')
  const ready = !!sa && !!sb && sa !== sb

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault()
        if (!ready) return
        track('compare', { players: [sa, sb].sort().join(' vs ') })
        router.push(`/vergelijk/${[sa, sb].sort().join('-vs-')}`)
      }}
      className="flex flex-col gap-3"
    >
      <datalist id={listId}>
        {players.map((p) => (
          <option key={p.href} value={p.title}>{p.subtitle}</option>
        ))}
      </datalist>
      <div className="relative flex flex-col gap-2 sm:flex-row sm:items-stretch sm:gap-3">
        <Slot n={1} value={a} onChange={setA} player={pa} listId={listId} />
        <span
          aria-hidden="true"
          className="z-10 mx-auto -my-5 flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-foreground font-display text-lg font-bold text-background shadow-md ring-4 ring-background sm:mx-0 sm:-mx-6 sm:my-auto"
        >
          VS
        </span>
        <Slot n={2} value={b} onChange={setB} player={pb} listId={listId} />
      </div>
      <button
        type="submit"
        disabled={!ready}
        className="h-14 rounded-2xl bg-accent px-6 font-display text-xl font-bold uppercase tracking-wide text-white shadow-sm transition-all hover:shadow-md hover:brightness-110 disabled:cursor-not-allowed disabled:bg-muted/20 disabled:text-muted disabled:shadow-none"
      >
        {ready ? 'Vergelijk' : 'Kies twee spelers'}
      </button>
    </form>
  )
}

/** One player slot: club logo (or the slot number) on the left, the name field beside it. */
function Slot({ n, value, onChange, player, listId }: { n: number; value: string; onChange: (v: string) => void; player?: SearchItem; listId: string }) {
  return (
    <label className="flex min-w-0 flex-1 cursor-text items-center gap-3 rounded-2xl bg-card px-3 py-2.5 shadow-sm ring-2 ring-border transition-shadow focus-within:ring-accent">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-accent-light font-display text-xl font-bold text-accent">
        {player?.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={player.image} alt="" width={44} height={44} className="h-full w-full bg-white object-contain p-1.5" />
        ) : (
          n
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
          {player ? player.subtitle : `Speler ${n}`}
        </span>
        <input
          list={listId}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Typ een naam"
          aria-label={`Speler ${n}`}
          className="w-full min-w-0 appearance-none bg-transparent text-base font-semibold text-foreground outline-none placeholder:font-normal placeholder:text-muted-light"
        />
      </span>
    </label>
  )
}
