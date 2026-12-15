/**
 * Shared look for sub-navigation (stand variants, days, seasons, months,
 * channels): text tabs with an accent underline, like the main nav. Replaces
 * the old pill rows (Nick, 15 dec 2026: no pill badges).
 */
export const tabRow = 'no-scrollbar -mx-1 flex gap-1 overflow-x-auto border-b border-border px-1'

export function tabLink(active: boolean, quiet = false): string {
  const size = quiet ? 'px-2.5 py-1.5 text-xs' : 'px-3 py-2 text-sm'
  return `relative inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap ${size} transition-colors after:absolute after:inset-x-2.5 after:-bottom-px after:h-[3px] after:rounded-t-sm ${
    active ? 'font-bold text-foreground after:bg-accent' : 'font-medium text-muted hover:text-foreground hover:after:bg-border'
  }`
}
