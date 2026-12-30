import './assets/main.css'

import { createApp, createSSRApp } from 'vue'

import App from './App.vue'
import { hydrateMarketplace } from '@/composables/useMarketplace'
import { initRouter } from '@/lib/router'
import type { MarketplaceData } from '@/types'

declare global {
  interface Window {
    __MARKETPLACE__?: MarketplaceData
  }
}

const container = document.getElementById('app')
if (container) {
  // Prerendered pages embed the marketplace data so the first client render
  // matches the static HTML and can be hydrated without a loading flash.
  const embedded = window.__MARKETPLACE__
  if (embedded) hydrateMarketplace(embedded)

  const isPrerendered = container.firstElementChild !== null
  const app = isPrerendered ? createSSRApp(App) : createApp(App)
  app.mount(container)
}

initRouter()
