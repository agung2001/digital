<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted } from 'vue'
import AppIcon from './AppIcon.vue'
import NotFound from './NotFound.vue'
import { useMarketplace } from '@/composables/useMarketplace'
import { handleInternalClick } from '@/lib/router'
import { resolveProductBySlug } from '@/lib/productRoute'
import { isHardcodedProduct } from '@/lib/productLinks'

// The landing page is large and only used on this route; load it on demand so
// the homepage bundle stays lean.
const KreasiAiLanding = defineAsyncComponent(() => import('./KreasiAiLanding.vue'))

const props = defineProps<{ slug: string }>()

const { products, isLoading, loadError, loadProducts } = useMarketplace()

// Only products with a dedicated, hard-coded landing page are served here.
// Every other product links straight to its Lynk checkout from the catalog.
const landingProduct = computed(() => {
  const product = resolveProductBySlug(products.value, props.slug)
  return product && isHardcodedProduct(product) ? product : undefined
})

onMounted(() => {
  loadProducts()
})
</script>

<template>
  <KreasiAiLanding v-if="landingProduct" :product="landingProduct" />

  <div
    v-else-if="isLoading && !loadError"
    class="mx-auto flex min-h-[70vh] w-full max-w-6xl items-center justify-center px-4 pt-28 sm:px-6 sm:pt-36"
    aria-busy="true"
    aria-label="Memuat produk"
  >
    <div
      class="skeleton-shimmer h-72 w-full max-w-xl rounded-3xl border border-white/60 dark:border-white/10"
    ></div>
  </div>

  <section
    v-else-if="loadError"
    class="relative flex min-h-[70vh] items-center justify-center overflow-hidden px-4 pt-28 pb-16 sm:px-6 sm:pt-36"
  >
    <div
      class="mx-auto flex max-w-lg flex-col items-center rounded-3xl border border-zinc-200/80 bg-white/70 px-6 py-14 text-center shadow-xl shadow-zinc-900/5 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-900/70 dark:shadow-black/40"
    >
      <div
        class="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-500/10 text-rose-500 dark:text-rose-400"
      >
        <AppIcon name="triangle-exclamation" class="text-2xl" />
      </div>
      <h1 class="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-2xl">
        Gagal memuat produk
      </h1>
      <p class="mt-2 text-sm text-zinc-600 dark:text-zinc-400">{{ loadError }}</p>
      <div class="mt-6 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          class="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-teal-500 via-teal-600 to-cyan-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-500/25 transition-all hover:-translate-y-0.5 hover:shadow-teal-500/40"
          @click="loadProducts"
        >
          <AppIcon name="rotate-right" class="text-xs" />
          <span>Coba Lagi</span>
        </button>
        <a
          href="/#products"
          class="inline-flex items-center justify-center gap-2 rounded-full border border-zinc-200/80 bg-white/80 px-6 py-3 text-sm font-medium text-zinc-700 transition-all hover:bg-white dark:border-zinc-700/80 dark:bg-zinc-800/80 dark:text-zinc-200 dark:hover:bg-zinc-800"
          @click="handleInternalClick($event, '/#products')"
        >
          <span>Kembali ke Katalog</span>
        </a>
      </div>
    </div>
  </section>

  <NotFound v-else />
</template>
