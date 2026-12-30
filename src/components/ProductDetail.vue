<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import AppIcon from './AppIcon.vue'
import Product from './Product.vue'
import KreasiAiLanding from './KreasiAiLanding.vue'
import { useMarketplace } from '@/composables/useMarketplace'
import { handleInternalClick } from '@/lib/router'
import { productPath, resolveProductBySlug, shortProductId } from '@/lib/productRoute'
import { applyPageMeta } from '@/lib/meta'
import { trackEvent } from '@/lib/analytics'
import type { Composition } from '@/types'

const props = defineProps<{ slug: string }>()

/** Products with a dedicated, hard-coded landing page are matched by UUID. */
const KREASI_AI_UUID = '32cf5c3b-8464-4b80-a98d-9377ea63dde0'

const { products, isLoading, loadError, loadProducts } = useMarketplace()

const product = computed(() => resolveProductBySlug(products.value, props.slug))

const isKreasiAi = computed(() => product.value?.uuid === KREASI_AI_UUID)

const requestedPath = computed(() => `/product/${props.slug}`)

const breadcrumbLabel = computed(() => {
  if (product.value) return product.value.title
  if (isLoading.value) return 'Memuat...'
  if (loadError.value) return 'Gagal memuat produk'
  return 'Produk tidak ditemukan'
})

const formatNumber = (value: number) => value.toLocaleString('id-ID')

interface StageTone {
  label: string
  badgeClass: string
  dotClass: string
}

const getStage = (stage?: string): StageTone => {
  const key = (stage ?? '').toLowerCase()
  if (key === 'core offer') {
    return {
      label: 'Paket Utama',
      badgeClass:
        'border-teal-500/25 bg-teal-500/10 text-teal-700 dark:border-teal-400/25 dark:text-teal-300',
      dotClass: 'bg-teal-500',
    }
  }
  if (key === 'tripwire') {
    return {
      label: 'Modul',
      badgeClass:
        'border-cyan-500/25 bg-cyan-500/10 text-cyan-700 dark:border-cyan-400/25 dark:text-cyan-300',
      dotClass: 'bg-cyan-500',
    }
  }
  if (key.includes('lead')) {
    return {
      label: 'Gratis',
      badgeClass:
        'border-violet-500/25 bg-violet-500/10 text-violet-700 dark:border-violet-400/25 dark:text-violet-300',
      dotClass: 'bg-violet-500',
    }
  }
  return {
    label: stage || 'Produk Digital',
    badgeClass:
      'border-zinc-300/70 bg-zinc-500/10 text-zinc-700 dark:border-zinc-700 dark:text-zinc-300',
    dotClass: 'bg-zinc-500',
  }
}

const stage = computed(() => getStage(product.value?.stage))

const isLeadMagnet = computed(() => {
  const key = product.value?.stage?.toLowerCase() ?? ''
  return key === 'lead magnet' || key === 'lead magnets'
})

const summaryText = computed(() => {
  const key = product.value?.stage?.toLowerCase() ?? ''
  if (key === 'core offer') {
    return 'Paket utama yang paling lengkap untuk mendalami materi ini dari nol sampai siap praktik.'
  }
  if (key === 'tripwire') {
    return 'Modul praktis yang fokus pada satu topik agar kamu bisa langsung menerapkannya.'
  }
  if (key.includes('lead')) {
    return 'Produk gratis untuk kamu coba dan mulai terapkan hari ini.'
  }
  return 'Produk digital siap pakai dari Agung Sundoro Digital.'
})

const composition = computed<Composition>(
  () => product.value?.composition ?? { image: 0, video: 0, text: 0, application: 0 },
)

const totalFiles = computed(
  () =>
    (composition.value.image || 0) +
    (composition.value.video || 0) +
    (composition.value.text || 0) +
    (composition.value.application || 0),
)

const compItems = computed(() => [
  {
    key: 'text',
    label: 'Materi',
    caption: 'Modul & Panduan',
    icon: 'book-open',
    count: composition.value.text || 0,
    barClass: 'bg-cyan-500',
    tileClass: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
    textClass: 'text-cyan-600 dark:text-cyan-400',
  },
  {
    key: 'image',
    label: 'Gambar',
    caption: 'Aset & Visual',
    icon: 'image',
    count: composition.value.image || 0,
    barClass: 'bg-blue-500',
    tileClass: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    textClass: 'text-blue-600 dark:text-blue-400',
  },
  {
    key: 'video',
    label: 'Video',
    caption: 'Tutorial & FX',
    icon: 'film',
    count: composition.value.video || 0,
    barClass: 'bg-indigo-500',
    tileClass: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
    textClass: 'text-indigo-600 dark:text-indigo-400',
  },
  {
    key: 'application',
    label: 'Aplikasi',
    caption: 'Software & Bot',
    icon: 'cubes',
    count: composition.value.application || 0,
    barClass: 'bg-violet-500',
    tileClass: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
    textClass: 'text-violet-600 dark:text-violet-400',
  },
])

const sharePct = (count: number) => (totalFiles.value ? (count / totalFiles.value) * 100 : 0)
const roundedPct = (count: number) => Math.round(sharePct(count))

const rankingBadgeClass = computed(() => {
  const ranking = product.value?.ranking
  if (ranking === 1) {
    return 'bg-gradient-to-r from-teal-400/90 to-cyan-500/90 shadow-teal-500/20'
  }
  if (ranking === 2) {
    return 'bg-gradient-to-r from-cyan-400/90 to-blue-500/90 shadow-cyan-500/20'
  }
  if (ranking === 3) {
    return 'bg-gradient-to-r from-blue-400/90 to-indigo-500/90 shadow-blue-500/20'
  }
  return 'bg-zinc-800/80 shadow-zinc-900/30'
})

const affiliateUrl = computed(() => {
  if (!product.value) return ''
  return `https://lynk.id/admin/affiliate-add?search=AS-${shortProductId(product.value)}`
})

const relatedProducts = computed(() => {
  const current = product.value
  if (!current) return []

  const others = products.value.filter((item) => item.uuid !== current.uuid)
  const sameStage = others.filter(
    (item) => (item.stage ?? '').toLowerCase() === (current.stage ?? '').toLowerCase(),
  )
  const rest = others.filter((item) => !sameStage.includes(item))

  const byRank = (list: typeof others) =>
    [...list].sort((a, b) => {
      const featured = Number(Boolean(b.featured)) - Number(Boolean(a.featured))
      if (featured !== 0) return featured
      return (a.ranking ?? Number.MAX_SAFE_INTEGER) - (b.ranking ?? Number.MAX_SAFE_INTEGER)
    })

  return [...byRank(sameStage), ...byRank(rest)].slice(0, 4)
})

const imgError = ref(false)
watch(
  () => product.value?.uuid,
  () => {
    imgError.value = false
  },
)

const copied = ref(false)
let copyTimeout: ReturnType<typeof setTimeout> | undefined

const copyText = async (text: string) => {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text)
    return
  }
  const area = document.createElement('textarea')
  area.value = text
  area.setAttribute('readonly', '')
  area.style.position = 'fixed'
  area.style.opacity = '0'
  document.body.appendChild(area)
  area.select()
  document.execCommand('copy')
  area.remove()
}

const copyLink = async () => {
  if (!product.value) return
  try {
    await copyText(`${window.location.origin}${productPath(product.value)}`)
    copied.value = true
    if (copyTimeout) clearTimeout(copyTimeout)
    copyTimeout = setTimeout(() => {
      copied.value = false
    }, 2000)
  } catch {
    // Clipboard can be blocked (permissions / insecure context) — ignore silently.
  }
}

const handleBuyClick = () => {
  if (!product.value) return
  trackEvent('begin_checkout', {
    currency: 'IDR',
    items: [{ item_id: product.value.uuid, item_name: product.value.title }],
  })
}

const handleAffiliateClick = () => {
  if (!product.value) return
  trackEvent('affiliate_click', {
    product_uuid: product.value.uuid,
    product_title: product.value.title,
  })
}

// Keep title / description / canonical / robots in sync with the current route.
watch(
  () => [product.value, isLoading.value, loadError.value] as const,
  ([current, loading, error]) => {
    if (current) {
      if (current.uuid === KREASI_AI_UUID) {
        applyPageMeta({
          title: 'Kreasi AI: Cuan Gila-Gilaan dari Konten, Iklan & Avatar AI | Agung Sundoro Digital',
          description:
            'Kelas AI lengkap dari nol sampai mahir: 5 modul inti, 211 materi, 7.500+ prompt, 6.000+ aset visual, dan 23 modul aset siap pakai. Hemat 78% — Rp399.000 dari Rp1.793.000.',
          robots: 'index, follow',
          path: productPath(current),
          image: current.coverImage || undefined,
        })
        return
      }

      const total = totalFiles.value
      const description = `${current.title} — ${getStage(current.stage).label} di Agung Sundoro Digital.${
        total > 0 ? ` ${formatNumber(total)} file siap pakai.` : ''
      }`
      applyPageMeta({
        title: `${current.title} | Agung Sundoro Digital`,
        description,
        robots: 'index, follow',
        path: productPath(current),
        image: current.coverImage || undefined,
      })
      return
    }

    if (loading) {
      applyPageMeta({
        title: 'Memuat Produk... | Agung Sundoro Digital',
        robots: 'noindex, follow',
        path: requestedPath.value,
      })
      return
    }

    if (error) {
      applyPageMeta({
        title: 'Gagal Memuat Produk | Agung Sundoro Digital',
        description: error,
        robots: 'noindex, follow',
        path: requestedPath.value,
      })
      return
    }

    applyPageMeta({
      title: 'Produk Tidak Ditemukan | Agung Sundoro Digital',
      description: 'Produk yang kamu cari tidak ditemukan di Agung Sundoro Digital.',
      robots: 'noindex, follow',
      path: requestedPath.value,
    })
  },
  { immediate: true },
)

// GA4 view_item — fires once per product, including when moving between details.
watch(
  () => product.value?.uuid,
  (uuid) => {
    const current = product.value
    if (!uuid || !current) return
    trackEvent('view_item', {
      currency: 'IDR',
      items: [
        {
          item_id: current.uuid,
          item_name: current.title,
          item_category: current.stage ?? '',
        },
      ],
    })
  },
  { immediate: true },
)

onMounted(() => {
  loadProducts()
})

onUnmounted(() => {
  if (copyTimeout) clearTimeout(copyTimeout)
})
</script>

<template>
  <KreasiAiLanding v-if="product && isKreasiAi" :product="product" />

  <section v-else id="product-detail" class="relative overflow-hidden pt-28 pb-16 sm:pt-36 sm:pb-20">
    <!-- Ambient Spotlight Glow -->
    <div
      class="pointer-events-none absolute top-8 left-1/2 -z-10 h-[320px] w-[340px] -translate-x-1/2 rounded-full bg-gradient-to-tr from-teal-500/10 via-cyan-500/10 to-blue-500/5 blur-[120px] sm:h-[480px] sm:w-[680px]"
      aria-hidden="true"
    ></div>

    <div class="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <!-- Breadcrumb -->
      <nav
        aria-label="Breadcrumb"
        class="mb-6 flex items-center gap-2 overflow-hidden text-xs font-medium text-zinc-500 dark:text-zinc-400 sm:mb-8 sm:text-sm"
      >
        <a
          href="/"
          class="inline-flex shrink-0 items-center gap-1.5 transition-colors hover:text-teal-600 dark:hover:text-teal-400"
          @click="handleInternalClick($event, '/')"
        >
          <AppIcon name="house" class="text-[11px]" />
          <span>Beranda</span>
        </a>
        <span class="text-zinc-300 dark:text-zinc-700" aria-hidden="true">/</span>
        <a
          href="/#products"
          class="shrink-0 transition-colors hover:text-teal-600 dark:hover:text-teal-400"
          @click="handleInternalClick($event, '/#products')"
        >
          Katalog Produk
        </a>
        <span class="text-zinc-300 dark:text-zinc-700" aria-hidden="true">/</span>
        <span class="truncate text-zinc-700 dark:text-zinc-300">
          {{ breadcrumbLabel }}
        </span>
      </nav>

      <!-- Loading skeleton -->
      <div
        v-if="isLoading && !product"
        class="grid items-start gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-12"
        aria-busy="true"
        aria-label="Memuat produk"
      >
        <div
          class="aspect-square w-full animate-pulse rounded-3xl border border-white/60 bg-white/60 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/60"
        ></div>
        <div class="space-y-5">
          <div class="h-6 w-28 animate-pulse rounded-full bg-zinc-200/70 dark:bg-zinc-800/70"></div>
          <div class="h-10 w-full animate-pulse rounded-xl bg-zinc-200/70 dark:bg-zinc-800/70"></div>
          <div class="h-10 w-3/4 animate-pulse rounded-xl bg-zinc-200/70 dark:bg-zinc-800/70"></div>
          <div class="h-16 w-full animate-pulse rounded-2xl bg-zinc-200/70 dark:bg-zinc-800/70"></div>
          <div class="h-52 w-full animate-pulse rounded-3xl bg-zinc-200/70 dark:bg-zinc-800/70"></div>
          <div class="h-14 w-full animate-pulse rounded-2xl bg-zinc-200/70 dark:bg-zinc-800/70"></div>
        </div>
      </div>

      <!-- Load error -->
      <div
        v-else-if="loadError && !product"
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

      <!-- Product not found -->
      <div
        v-else-if="!product"
        class="mx-auto flex max-w-lg flex-col items-center rounded-3xl border border-zinc-200/80 bg-white/70 px-6 py-14 text-center shadow-xl shadow-zinc-900/5 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-900/70 dark:shadow-black/40"
      >
        <div
          class="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-zinc-500/10 text-zinc-500 dark:text-zinc-400"
        >
          <AppIcon name="box-open" class="text-2xl" />
        </div>
        <h1 class="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-2xl">
          Produk tidak ditemukan
        </h1>
        <p class="mt-2 max-w-sm text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          Produk yang kamu cari mungkin sudah dihapus, dipindahkan, atau tautannya tidak valid.
        </p>
        <div class="mt-6 flex flex-col gap-3 sm:flex-row">
          <a
            href="/#products"
            class="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-teal-500 via-teal-600 to-cyan-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-500/25 transition-all hover:-translate-y-0.5 hover:shadow-teal-500/40"
            @click="handleInternalClick($event, '/#products')"
          >
            <AppIcon name="box-open" class="text-xs" />
            <span>Kembali ke Katalog</span>
          </a>
          <a
            href="/"
            class="inline-flex items-center justify-center gap-2 rounded-full border border-zinc-200/80 bg-white/80 px-6 py-3 text-sm font-medium text-zinc-700 transition-all hover:bg-white dark:border-zinc-700/80 dark:bg-zinc-800/80 dark:text-zinc-200 dark:hover:bg-zinc-800"
            @click="handleInternalClick($event, '/')"
          >
            <AppIcon name="house" class="text-xs" />
            <span>Ke Beranda</span>
          </a>
        </div>
      </div>

      <!-- Product content -->
      <template v-else>
        <div
          class="grid items-start gap-8 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)] lg:gap-12"
        >
          <!-- Cover -->
          <div class="vault-card-animate lg:sticky lg:top-28">
            <div class="relative">
              <div
                class="pointer-events-none absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-tr from-teal-500/20 via-cyan-500/10 to-blue-500/10 blur-3xl"
                aria-hidden="true"
              ></div>

              <div
                class="relative overflow-hidden rounded-3xl border border-white/60 bg-white/60 p-2.5 shadow-2xl shadow-zinc-900/10 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/60 dark:shadow-black/40 sm:p-3"
              >
                <div
                  class="relative aspect-square overflow-hidden rounded-2xl bg-zinc-200/40 dark:bg-zinc-800/40"
                >
                  <img
                    v-if="product.coverImage && !imgError"
                    :src="product.coverImage"
                    :alt="product.title"
                    width="1000"
                    height="1000"
                    loading="eager"
                    fetchpriority="high"
                    decoding="async"
                    class="h-full w-full object-cover"
                    @error="imgError = true"
                  />
                  <div
                    v-else
                    class="flex h-full w-full items-center justify-center text-zinc-300 dark:text-zinc-600"
                  >
                    <AppIcon name="box" class="text-7xl" />
                  </div>

                  <div
                    class="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/30 to-transparent"
                    aria-hidden="true"
                  ></div>

                  <!-- Featured badge -->
                  <div
                    v-if="product.featured"
                    class="absolute left-3 top-3 z-10 flex items-center gap-1.5 rounded-full border border-white/20 bg-teal-500/90 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg shadow-teal-500/20 backdrop-blur-md"
                  >
                    <AppIcon name="star" class="text-[10px]" />
                    Unggulan
                  </div>

                  <!-- Ranking badge -->
                  <div
                    v-if="product.ranking !== undefined && product.ranking !== null"
                    class="absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-full border border-white/20 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg backdrop-blur-md"
                    :class="rankingBadgeClass"
                  >
                    <AppIcon :name="product.ranking <= 3 ? 'trophy' : 'medal'" class="text-[10px]" />
                    Top {{ product.ranking }}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Info -->
          <div class="vault-card-animate space-y-6" style="animation-delay: 100ms">
            <div>
              <div class="flex flex-wrap items-center gap-2">
                <span
                  class="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold sm:text-xs"
                  :class="stage.badgeClass"
                >
                  <span class="h-1.5 w-1.5 rounded-full" :class="stage.dotClass"></span>
                  {{ stage.label }}
                </span>
                <span
                  v-if="product.featured"
                  class="inline-flex items-center gap-1.5 rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1 text-[11px] font-semibold text-amber-700 dark:border-amber-400/25 dark:text-amber-300 sm:text-xs"
                >
                  <AppIcon name="star" class="text-[10px]" />
                  Produk Unggulan
                </span>
              </div>

              <h1
                class="mt-4 text-2xl font-extrabold leading-tight tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl lg:text-4xl"
              >
                {{ product.title }}
              </h1>

              <p class="mt-4 max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-base">
                {{ summaryText }}
              </p>
            </div>

            <!-- Key stats -->
            <div
              class="grid grid-cols-2 gap-3"
              :class="product.score !== undefined && product.score !== null ? 'sm:grid-cols-3' : ''"
            >
              <div
                class="rounded-2xl border border-teal-500/15 bg-teal-500/5 p-3.5 transition-transform hover:scale-[1.02] dark:border-teal-500/20 dark:bg-teal-500/10"
              >
                <div
                  class="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-teal-600 dark:text-teal-400"
                >
                  <AppIcon name="box-open" class="text-[10px]" />
                  <span>Total File</span>
                </div>
                <div class="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-2xl">
                  {{ formatNumber(totalFiles) }}
                </div>
                <div class="mt-0.5 text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                  Siap pakai
                </div>
              </div>

              <div
                class="rounded-2xl border border-cyan-500/15 bg-cyan-500/5 p-3.5 transition-transform hover:scale-[1.02] dark:border-cyan-500/20 dark:bg-cyan-500/10"
              >
                <div
                  class="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-400"
                >
                  <AppIcon name="trophy" class="text-[10px]" />
                  <span>Peringkat</span>
                </div>
                <div class="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-2xl">
                  {{
                    product.ranking !== undefined && product.ranking !== null
                      ? `Top ${product.ranking}`
                      : '—'
                  }}
                </div>
                <div class="mt-0.5 text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                  {{
                    product.ranking !== undefined && product.ranking !== null
                      ? 'Produk terlaris'
                      : 'Belum ada peringkat'
                  }}
                </div>
              </div>

              <div
                v-if="product.score !== undefined && product.score !== null"
                class="col-span-2 rounded-2xl border border-blue-500/15 bg-blue-500/5 p-3.5 transition-transform hover:scale-[1.02] dark:border-blue-500/20 dark:bg-blue-500/10 sm:col-span-1"
              >
                <div
                  class="mb-1 flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-blue-600 dark:text-blue-400"
                >
                  <AppIcon name="star" class="text-[10px]" />
                  <span>Rating Score</span>
                </div>
                <div class="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-2xl">
                  {{ product.score }}<span class="text-sm font-bold text-zinc-400">/100</span>
                </div>
                <div class="mt-0.5 text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                  Penilaian otomatis
                </div>
              </div>
            </div>

            <!-- Composition card -->
            <div
              class="rounded-2xl border border-zinc-200/80 bg-white/70 p-5 shadow-xl shadow-zinc-900/5 backdrop-blur-xl dark:border-zinc-800/80 dark:bg-zinc-900/70 dark:shadow-black/30 sm:p-6"
            >
              <div class="mb-4 flex items-start justify-between gap-4">
                <div class="flex items-center gap-3">
                  <span
                    class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500/10 text-teal-600 dark:text-teal-400"
                  >
                    <AppIcon name="cubes" class="text-sm" />
                  </span>
                  <div>
                    <h2 class="text-sm font-bold text-zinc-900 dark:text-zinc-100">Isi Produk</h2>
                    <p class="text-xs font-medium text-zinc-500 dark:text-zinc-400">
                      Rincian berkas yang kamu dapatkan
                    </p>
                  </div>
                </div>
                <div class="text-right">
                  <div class="text-lg font-extrabold leading-none text-zinc-900 dark:text-zinc-50">
                    {{ formatNumber(totalFiles) }}
                  </div>
                  <div class="mt-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                    File
                  </div>
                </div>
              </div>

              <template v-if="totalFiles > 0">
                <!-- Stacked composition bar -->
                <div
                  class="flex h-2.5 w-full overflow-hidden rounded-full bg-zinc-200/60 dark:bg-zinc-700/40"
                  aria-hidden="true"
                >
                  <div
                    v-for="item in compItems.filter((entry) => entry.count > 0)"
                    :key="item.key"
                    class="h-full transition-all duration-500"
                    :class="item.barClass"
                    :style="{ width: `${sharePct(item.count)}%` }"
                    :title="`${item.label}: ${formatNumber(item.count)} file`"
                  ></div>
                </div>

                <div class="mt-4 grid grid-cols-2 gap-3">
                  <div
                    v-for="item in compItems"
                    :key="item.key"
                    class="rounded-xl border border-zinc-200/60 bg-zinc-50/60 p-3 dark:border-zinc-800/60 dark:bg-zinc-800/30"
                  >
                    <div class="flex items-center gap-2.5">
                      <span
                        class="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                        :class="item.tileClass"
                      >
                        <AppIcon :name="item.icon" class="text-xs" />
                      </span>
                      <div class="min-w-0">
                        <div class="text-xs font-bold text-zinc-800 dark:text-zinc-100">
                          {{ item.label }}
                        </div>
                        <div class="truncate text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                          {{ item.caption }}
                        </div>
                      </div>
                    </div>
                    <div class="mt-3 flex items-baseline justify-between gap-2">
                      <span class="text-base font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50">
                        {{ formatNumber(item.count) }}
                        <span class="text-[10px] font-medium text-zinc-500 dark:text-zinc-400">
                          file
                        </span>
                      </span>
                      <span class="text-[11px] font-semibold" :class="item.textClass">
                        {{ roundedPct(item.count) }}%
                      </span>
                    </div>
                  </div>
                </div>
              </template>

              <p v-else class="text-sm text-zinc-500 dark:text-zinc-400">
                Rincian komposisi belum tersedia untuk produk ini.
              </p>
            </div>

            <!-- CTA -->
            <div class="space-y-3">
              <a
                :href="product.url"
                target="_blank"
                rel="noopener noreferrer"
                :aria-label="
                  isLeadMagnet
                    ? `Unduh ${product.title} secara gratis`
                    : `Beli ${product.title}`
                "
                class="group flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-teal-500 via-teal-600 to-cyan-600 px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-teal-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:from-teal-400 hover:via-teal-500 hover:to-cyan-500 hover:shadow-teal-500/40 active:translate-y-0 sm:text-base"
                @click="handleBuyClick"
              >
                <AppIcon :name="isLeadMagnet ? 'download' : 'bag-shopping'" class="text-sm" />
                <span>{{ isLeadMagnet ? 'Unduh Gratis Sekarang' : 'Beli Sekarang' }}</span>
                <AppIcon
                  name="up-right-from-square"
                  class="text-[10px] opacity-80 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                />
              </a>

              <div class="flex flex-col gap-3 sm:flex-row">
                <a
                  v-if="!isLeadMagnet"
                  :href="affiliateUrl"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Lihat tautan afiliasi"
                  class="flex flex-1 items-center justify-center gap-2 rounded-2xl border border-zinc-200/80 bg-white/70 px-5 py-3 text-xs font-semibold text-zinc-700 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-cyan-500/50 hover:bg-white hover:text-cyan-700 hover:shadow-md dark:border-zinc-700/60 dark:bg-zinc-900/60 dark:text-zinc-200 dark:hover:border-cyan-400/50 dark:hover:bg-zinc-900 dark:hover:text-cyan-300"
                  @click="handleAffiliateClick"
                >
                  <AppIcon name="link" class="text-sm" />
                  <span>Affiliate</span>
                </a>

                <button
                  type="button"
                  class="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-2xl border border-zinc-200/80 bg-white/70 px-5 py-3 text-xs font-semibold text-zinc-700 shadow-sm backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-teal-500/50 hover:bg-white hover:text-teal-700 hover:shadow-md dark:border-zinc-700/60 dark:bg-zinc-900/60 dark:text-zinc-200 dark:hover:border-teal-400/50 dark:hover:bg-zinc-900 dark:hover:text-teal-300"
                  @click="copyLink"
                >
                  <AppIcon
                    :name="copied ? 'circle-check' : 'copy'"
                    class="text-sm"
                    :class="copied ? 'text-teal-500' : 'text-teal-500 dark:text-teal-400'"
                  />
                  <span>{{ copied ? 'Tautan Tersalin' : 'Salin Tautan' }}</span>
                </button>
              </div>

              <p class="text-center text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                Transaksi &amp; akses produk diproses melalui halaman resmi Lynk.id.
              </p>
            </div>

            <!-- Trust signals -->
            <div
              class="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-500 dark:text-zinc-400"
            >
              <div class="inline-flex items-center gap-1.5">
                <AppIcon name="circle-check" class="text-xs text-teal-500" />
                <span>Akses Sekali untuk Selamanya</span>
              </div>
              <div class="inline-flex items-center gap-1.5">
                <AppIcon name="circle-check" class="text-xs text-teal-500" />
                <span>Update Materi &amp; Prompt Rutin</span>
              </div>
              <div class="inline-flex items-center gap-1.5">
                <AppIcon name="circle-check" class="text-xs text-teal-500" />
                <span>Grup Diskusi &amp; Bimbingan</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Related products -->
        <section v-if="relatedProducts.length" class="mt-20 sm:mt-24" aria-labelledby="related-title">
          <div class="mb-6 flex items-end justify-between gap-4">
            <div class="flex items-center gap-3">
              <div
                class="h-px w-8 bg-gradient-to-r from-transparent to-zinc-300 dark:to-zinc-700 sm:w-12"
              ></div>
              <h2
                id="related-title"
                class="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-widest text-zinc-400 dark:text-zinc-500 sm:text-xs"
              >
                <AppIcon name="bolt" class="text-[10px] text-teal-500" />
                Produk Lainnya
              </h2>
            </div>
            <a
              href="/#products"
              class="group inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-teal-600 transition-colors hover:text-teal-500 dark:text-teal-400 dark:hover:text-teal-300 sm:text-sm"
              @click="handleInternalClick($event, '/#products')"
            >
              <span>Lihat Semua</span>
              <AppIcon
                name="arrow-left"
                class="rotate-180 text-[10px] transition-transform group-hover:translate-x-0.5"
              />
            </a>
          </div>

          <div class="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <div
              v-for="(item, index) in relatedProducts"
              :key="item.uuid"
              class="vault-card-animate"
              :style="{ animationDelay: `${index * 0.08}s` }"
            >
              <Product :product="item" :is-featured="item.featured" />
            </div>
          </div>
        </section>
      </template>
    </div>
  </section>
</template>
