import { useLayoutEffect, useRef } from 'react'
import type { Entry } from './path'
import type { SelectionState } from '../Selection'

export type Destination =
  | 'home'
  | 'map'
  | 'classic'
  | 'family'
  | 'composer'
  | 'cottage'
  | 'lake'
  | 'library'
  | 'workshop'
  | 'studio'
  | 'academy'
  | 'karaoke'
  | 'select'
  | 'trail'
  | 'conduct'
export type Page = {
  view: Destination
  entry?: Entry
  guided: boolean
  fromMap: boolean
  category: number
  choice: SelectionState
  loadId?: string
}

function writePage(view: Destination, session: number, index: number, push = false) {
  const marker = { orchestra: session, page: index }
  const url = new URL(location.href)
  if (view === 'map') url.searchParams.set('map', '')
  else url.searchParams.delete('map')
  try {
    if (push) history.pushState(marker, '', url)
    else history.replaceState(marker, '', url)
  } catch {
    // Some file:// browsers reject even query-only URL changes.
    if (push) history.pushState(marker, '')
    else history.replaceState(marker, '')
  }
}

// Only restore stable screens, never a running clock or an audio transport.
// Keep all data in this tab. URLs only store the original public map flag.
export function useTravel(page: Page, restore: (page: Page) => void, enabled: boolean, profile = 'solo') {
  const pages = useRef<Page[]>([])
  const index = useRef(-1)
  const session = useRef(Date.now())
  const current = useRef(restore)
  useLayoutEffect(() => {
    // A profile switch starts a new navigation session. Back must never
    // restore another child's open score, active tour or unlocked scene.
    session.current++
    pages.current = []
    index.current = -1
  }, [profile])
  useLayoutEffect(() => {
    current.current = restore
  })
  useLayoutEffect(() => {
    if (!enabled) return
    const { view, category, entry } = page
    const before = pages.current[index.current]
    const first = !before
    const push =
      !first &&
      (view !== before.view ||
        (view === 'home' && category < 0 !== before.category < 0) ||
        JSON.stringify(entry) !== JSON.stringify(before.entry))
    if (push || first) pages.current.splice(++index.current)
    pages.current[index.current] = page
    writePage(view, session.current, index.current, push)
  }, [
    enabled,
    profile,
    page.view,
    page.entry,
    page.guided,
    page.category,
    page.choice,
    page.fromMap,
    page.loadId,
  ])
  useLayoutEffect(() => {
    if (!enabled) return
    function pop(e: PopStateEvent) {
      if (e.state?.orchestra !== session.current) {
        // Back across a profile boundary can leave the prior map query
        // in the address bar. Keep reloads consistent with the visible page.
        const visible = pages.current[index.current]
        if (e.state?.orchestra && visible) writePage(visible.view, session.current, index.current)
        return
      }
      const next = pages.current[e.state.page]
      if (!next) return
      index.current = e.state.page
      current.current(next)
    }
    window.addEventListener('popstate', pop)
    return () => window.removeEventListener('popstate', pop)
  }, [enabled])
  return (fallback: () => void) => (index.current > 0 ? history.back() : fallback())
}
