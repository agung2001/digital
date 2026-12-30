import { nextTick, ref } from 'vue'

/** Client-side navigation for the static SPA (home, product detail, 404). */

const normalizePath = (pathname: string) => pathname.replace(/\/+$/, '') || '/'

const initialLocation = () => {
  if (typeof window === 'undefined') {
    return { pathname: '/', search: '', hash: '' }
  }
  return {
    pathname: window.location.pathname,
    search: window.location.search,
    hash: window.location.hash,
  }
}

const initial = initialLocation()

export const currentPath = ref(normalizePath(initial.pathname))
export const currentSearch = ref(initial.search)
export const currentHash = ref(initial.hash)

/** Set the route before server-side rendering (no-op on the client). */
export function setCurrentPath(pathname: string, search = '', hash = ''): void {
  currentPath.value = normalizePath(pathname)
  currentSearch.value = search
  currentHash.value = hash
}

const syncFromLocation = () => {
  currentPath.value = normalizePath(window.location.pathname)
  currentSearch.value = window.location.search
  currentHash.value = window.location.hash
}

const scrollToHash = (hash: string): boolean => {
  if (!hash) return false
  let id = hash.slice(1)
  try {
    id = decodeURIComponent(id)
  } catch {
    // Keep the raw fragment when it contains malformed escapes.
  }
  if (!id) return false
  const el = document.getElementById(id)
  if (!el) return false
  el.scrollIntoView({ block: 'start' })
  return true
}

const saveCurrentScroll = () => {
  try {
    window.history.replaceState({ ...(window.history.state ?? {}), scrollY: window.scrollY }, '')
  } catch {
    // History state can be unavailable in sandboxed frames.
  }
}

export function navigate(to: string, options: { replace?: boolean } = {}): void {
  if (typeof window === 'undefined') return
  const url = new URL(to, window.location.origin)
  const target = `${normalizePath(url.pathname)}${url.search}${url.hash}`

  if (options.replace) {
    window.history.replaceState(
      { ...(window.history.state ?? {}), scrollY: window.scrollY },
      '',
      target,
    )
  } else {
    saveCurrentScroll()
    window.history.pushState({ scrollY: 0 }, '', target)
  }

  syncFromLocation()

  if (options.replace) return

  void nextTick(() => {
    if (url.hash && scrollToHash(url.hash)) return
    window.scrollTo(0, 0)
  })
}

/**
 * Intercepts plain left-clicks on internal <a> elements so they navigate via
 * history.pushState. Modifier clicks keep the browser's native behaviour
 * (open in a new tab, copy link, etc.).
 */
export function handleInternalClick(event: MouseEvent, to: string): void {
  if (typeof window === 'undefined') return
  if (event.defaultPrevented || event.button !== 0) return
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return

  const url = new URL(to, window.location.origin)
  if (url.origin !== window.location.origin) return

  event.preventDefault()
  navigate(to)
}

const handlePopState = (event: PopStateEvent) => {
  syncFromLocation()
  const state = event.state as { scrollY?: number } | null
  const hash = window.location.hash

  void nextTick(() => {
    if (hash && scrollToHash(hash)) return
    const y = typeof state?.scrollY === 'number' ? state.scrollY : 0
    window.scrollTo(0, y)
  })
}

let started = false

export function initRouter(): void {
  if (started) return
  started = true

  if ('scrollRestoration' in window.history) {
    window.history.scrollRestoration = 'manual'
  }
  window.addEventListener('popstate', handlePopState)
  saveCurrentScroll()

  if (window.location.hash) {
    void nextTick(() => {
      requestAnimationFrame(() => scrollToHash(window.location.hash))
    })
  }
}
