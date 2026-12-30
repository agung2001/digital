import { createSSRApp } from 'vue'
import { renderToString } from 'vue/server-renderer'

import App from './App.vue'
import { hydrateMarketplace } from '@/composables/useMarketplace'
import { setCurrentPath } from '@/lib/router'
import { renderSeoHead } from '@/lib/meta'
import { prerenderPaths, routeSeo, type SeoData } from '@/lib/seo'
import type { MarketplaceData } from '@/types'

export interface RenderResult {
  html: string
  seo: SeoData
  head: string
  /** Teleported markup (e.g. modals/palette targeting <body>), injected at body start. */
  teleports: string
}

/** Render a route to static HTML for the prerender build step. */
export async function render(path: string, data: MarketplaceData): Promise<RenderResult> {
  setCurrentPath(path)
  hydrateMarketplace(data)

  const app = createSSRApp(App)
  const context: Record<string, unknown> = {}
  const html = await renderToString(app, context)
  const teleports = (context.teleports as Record<string, string> | undefined)?.body ?? ''
  const seo = routeSeo(path, data.products ?? [])
  const head = renderSeoHead(seo)

  return { html, seo, head, teleports }
}

/** Indexable routes to prerender (home + hard-coded landing pages). */
export function getPrerenderRoutes(data: MarketplaceData): string[] {
  return prerenderPaths(data.products ?? [])
}
