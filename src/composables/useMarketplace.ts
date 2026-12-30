import { ref } from 'vue'
import { setProductCatalog } from '@/lib/productRoute'
import type { MarketplaceData, MarketplaceStats, Product } from '@/types'

const products = ref<Product[]>([])
const stats = ref<MarketplaceStats>({ image: 0, video: 0, text: 0, application: 0 })
const notification = ref('')
const isLoading = ref(true)
const loadError = ref<string | null>(null)
let fetchPromise: Promise<void> | null = null
let hasHydratedData = false

const toStats = (composition: MarketplaceData['composition']): MarketplaceStats => ({
  image: typeof composition?.image === 'number' ? composition.image : 0,
  video: typeof composition?.video === 'number' ? composition.video : 0,
  text: typeof composition?.text === 'number' ? composition.text : 0,
  application: typeof composition?.application === 'number' ? composition.application : 0,
})

const applyMarketplaceData = (data: MarketplaceData): void => {
  products.value = Array.isArray(data.products) ? data.products : []
  setProductCatalog(products.value)
  notification.value = typeof data.notification === 'string' ? data.notification : ''
  if (data.composition) {
    stats.value = toStats(data.composition)
  }
}

/**
 * Seed the store synchronously (used during SSR and client hydration from the
 * data embedded in the prerendered HTML) so the first render matches the markup.
 */
export function hydrateMarketplace(data: MarketplaceData): void {
  applyMarketplaceData(data)
  isLoading.value = false
  loadError.value = null
  hasHydratedData = true
}

const loadProducts = async (): Promise<void> => {
  if (fetchPromise) return fetchPromise

  const promise = (async () => {
    try {
      // When the page was prerendered with embedded data, refresh silently in
      // the background instead of flashing a loading skeleton over content.
      if (!hasHydratedData) {
        isLoading.value = true
        loadError.value = null
      }

      const res = await fetch('/marketplace.json')

      if (!res.ok) {
        throw new Error('Gagal memuat produk')
      }

      const data = (await res.json()) as MarketplaceData
      applyMarketplaceData(data)
      hasHydratedData = true
    } catch (err) {
      // Keep prerendered/hydrated content if a background refresh fails.
      if (!hasHydratedData) {
        loadError.value = err instanceof Error ? err.message : String(err)
        products.value = []
      }
    } finally {
      isLoading.value = false
    }
  })()

  // Keep the promise cached only while the request is in flight, so a failed
  // load can be retried (previously the cached promise made "Try Again" a no-op).
  fetchPromise = promise
  try {
    await promise
  } finally {
    if (fetchPromise === promise) fetchPromise = null
  }
}

export function useMarketplace() {
  return { products, stats, notification, isLoading, loadError, loadProducts }
}
