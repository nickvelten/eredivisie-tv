import { ReactNode } from 'react'

/**
 * Long lists on phones: everything is in the HTML (and visible from the sm
 * breakpoint), but on a phone the part wrapped in <MoreRest> stays folded
 * until the toggle is tapped. Pure CSS (see [data-more] in globals.css), so
 * no extra JavaScript on the page. The section that holds both needs
 * the data-more attribute.
 */
export function MoreRest({ children }: { children: ReactNode }) {
  return <div className="more-rest">{children}</div>
}

export function MoreToggle({ label }: { label: string }) {
  return (
    <label className="more-label mt-3 flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-card px-4 py-2.5 text-sm font-semibold text-accent shadow-sm ring-1 ring-border">
      <input type="checkbox" className="more-toggle sr-only" />
      {label}
      <span aria-hidden="true">↓</span>
    </label>
  )
}
