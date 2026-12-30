<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import AppIcon from './AppIcon.vue'
import type { Composition, Product } from '@/types'
import { trackEvent } from '@/lib/analytics'
import { handleInternalClick, navigate } from '@/lib/router'
import {
  isExternalProductAction,
  isLeadMagnetProduct,
  productActionUrl,
} from '@/lib/productLinks'

const props = defineProps<{
  product: Product
  isFeatured?: boolean
  /** Marks above-the-fold cards so their cover image is fetched eagerly at high priority. */
  priority?: boolean
}>()

const emit = defineEmits<{
  (e: 'show-rating', score: number): void
  (e: 'show-ranking', ranking: number): void
  (e: 'show-composition', composition: Composition): void
}>()

const imageError = ref(false)
const isImageLoaded = ref(false)

watch(
  () => props.product.coverImage,
  () => {
    imageError.value = false
    isImageLoaded.value = false
  },
)

const hasComposition = computed(() => {
  const comp = props.product.composition
  if (!comp) return false
  return (comp.image || 0) + (comp.video || 0) + (comp.text || 0) + (comp.application || 0) > 0
})

const compositionStats = computed(() => {
  const comp = props.product.composition
  if (!comp) return { imagePct: 0, videoPct: 0, textPct: 0, appPct: 0, total: 0 }
  const img = comp.image || 0
  const vid = comp.video || 0
  const txt = comp.text || 0
  const app = comp.application || 0
  const total = img + vid + txt + app
  if (total === 0) return { imagePct: 0, videoPct: 0, textPct: 0, appPct: 0, total: 0 }
  return {
    imagePct: (img / total) * 100,
    videoPct: (vid / total) * 100,
    textPct: (txt / total) * 100,
    appPct: (app / total) * 100,
    total,
  }
})

const actionUrl = computed(() => productActionUrl(props.product))
const isExternalAction = computed(() => isExternalProductAction(props.product))

const handleCardClick = (event: MouseEvent) => {
  // Let links (thumbnail, title, Affiliate, Buy) and buttons handle their own clicks.
  if ((event.target as HTMLElement).closest('a, button')) return
  if (isExternalAction.value) {
    window.open(actionUrl.value, '_blank', 'noopener,noreferrer')
    return
  }
  navigate(actionUrl.value)
}

const handleActionClick = (event: MouseEvent) => {
  if (isExternalAction.value) return
  handleInternalClick(event, actionUrl.value)
}

const affiliateUrl = computed(() => {
  const firstChunk = props.product.uuid.split('-')[0]
  return `https://lynk.id/admin/affiliate-add?search=AS-${firstChunk}`
})

const isLeadMagnet = computed(() => isLeadMagnetProduct(props.product))

const actionButtonLabel = computed(() => {
  return isLeadMagnet.value ? 'Gratis' : 'Beli'
})

const actionButtonIcon = computed(() => {
  return isLeadMagnet.value ? 'download' : 'bag-shopping'
})

const handleImageLoad = () => {
  isImageLoaded.value = true
}

const handleImageError = () => {
  imageError.value = true
  isImageLoaded.value = false
}

const handleAffiliateClick = () => {
  trackEvent('affiliate_click', {
    product_uuid: props.product.uuid,
    product_title: props.product.title,
  })
}

const handleBuyClick = (event: MouseEvent) => {
  trackEvent('begin_checkout', {
    currency: 'IDR',
    items: [{ item_id: props.product.uuid, item_name: props.product.title }],
  })
  if (!isExternalAction.value) handleInternalClick(event, actionUrl.value)
}
</script>

<template>
  <div
    class="group relative flex flex-col bg-white/30 dark:bg-white/[0.05] backdrop-blur-2xl rounded-[1.6rem] overflow-hidden border border-white/55 dark:border-white/10 shadow-[0_22px_55px_-28px_rgba(13,148,136,0.38),inset_0_1px_0_rgba(255,255,255,0.8)] dark:shadow-[0_22px_55px_-28px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.1)] hover:border-teal-400/55 dark:hover:border-teal-400/35 hover:shadow-[0_28px_65px_-24px_rgba(13,148,136,0.5),inset_0_1px_0_rgba(255,255,255,0.9)] dark:hover:shadow-[0_28px_65px_-24px_rgba(0,0,0,0.9),0_0_0_1px_rgba(45,212,191,0.1),inset_0_1px_0_rgba(255,255,255,0.16)] hover:-translate-y-2 transition-all duration-500 h-full cursor-pointer"
    @click="handleCardClick"
  >
    <div
      v-if="isFeatured"
      class="absolute top-3 left-3 z-20 flex items-center gap-1 px-2.5 py-1 rounded-full bg-teal-500/90 backdrop-blur-md text-white text-[10px] font-bold uppercase tracking-wider shadow-lg shadow-teal-500/20 border border-white/20"
    >
      <AppIcon name="star" class="text-[9px]" />
      Unggulan
    </div>

    <!-- Ranking Badge -->
    <div
      v-if="product.ranking !== undefined && product.ranking !== null"
      class="absolute top-3 right-3 z-20 flex items-center gap-1 px-2.5 py-1 rounded-full text-white text-[10px] font-bold uppercase tracking-wider shadow-lg cursor-help transition-all duration-300 hover:scale-110 active:scale-95 border border-white/20 backdrop-blur-md"
      :class="{
        'bg-gradient-to-r from-teal-400/90 to-cyan-500/90 shadow-teal-500/20':
          product.ranking === 1,
        'bg-gradient-to-r from-cyan-400/90 to-blue-500/90 shadow-cyan-500/20':
          product.ranking === 2,
        'bg-gradient-to-r from-blue-400/90 to-indigo-500/90 shadow-blue-500/20':
          product.ranking === 3,
        'bg-zinc-800/80 shadow-zinc-900/30': product.ranking > 3,
      }"
      @click.stop="emit('show-ranking', product.ranking)"
    >
      <AppIcon :name="product.ranking <= 3 ? 'trophy' : 'medal'" class="text-[9px]" />
      Top {{ product.ranking }}
    </div>

    <div
      class="absolute inset-0 bg-gradient-to-br from-teal-500/15 via-cyan-500/10 to-blue-500/15 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-[1.6rem] pointer-events-none z-10"
    ></div>

    <div
      class="w-full aspect-square relative overflow-hidden bg-zinc-200/40 dark:bg-zinc-800/40 flex-none"
    >
      <a
        :href="actionUrl"
        :target="isExternalAction ? '_blank' : undefined"
        :rel="isExternalAction ? 'noopener noreferrer' : undefined"
        class="relative z-10 block h-full w-full"
        :aria-label="
          isLeadMagnet ? `Unduh ${product.title} secara gratis` : `Beli ${product.title}`
        "
        @click="handleActionClick"
      >
        <template v-if="product.coverImage && !imageError">
          <div
            class="absolute inset-0 bg-white/10 dark:bg-black/20 transition-opacity duration-500 group-hover:bg-transparent"
            aria-hidden="true"
          />
          <div
            class="pointer-events-none absolute inset-0 z-10 transition-opacity duration-300"
            :class="isImageLoaded ? 'opacity-0' : 'opacity-100'"
            aria-hidden="true"
          >
            <div class="skeleton-shimmer absolute inset-0 flex items-center justify-center">
              <AppIcon name="image" class="text-4xl text-zinc-400/60 dark:text-zinc-500/50" />
            </div>
          </div>
          <img
            :src="product.coverImage"
            :alt="product.title"
            width="600"
            height="600"
            :loading="priority ? 'eager' : 'lazy'"
            :fetchpriority="priority ? 'high' : 'auto'"
            decoding="async"
            class="relative h-full w-full object-cover drop-shadow-md transition-all duration-300 ease-out group-hover:scale-105"
            :class="isImageLoaded ? 'scale-100 opacity-100' : 'scale-[1.02] opacity-0'"
            @load="handleImageLoad"
            @error="handleImageError"
          />
        </template>
        <div
          v-else
          class="w-full h-full flex items-center justify-center transition-transform duration-500 group-hover:scale-110"
        >
          <AppIcon name="box" class="text-6xl text-zinc-300 dark:text-zinc-600" />
        </div>

      </a>
    </div>

    <div
      class="bg-white/20 dark:bg-white/[0.03] backdrop-blur-xl border-t border-white/50 dark:border-white/10 flex flex-col justify-between flex-1"
    >
      <div class="p-4 flex-1 flex flex-col justify-between">
        <h3
          class="text-zinc-900 dark:text-white text-sm font-medium leading-snug break-words tracking-tight mb-3"
          :title="product.title"
        >
          <a
            :href="actionUrl"
            :target="isExternalAction ? '_blank' : undefined"
            :rel="isExternalAction ? 'noopener noreferrer' : undefined"
            class="rounded-sm transition-colors hover:text-teal-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-500/60 dark:hover:text-teal-400"
            @click="handleActionClick"
          >
            {{ product.title }}
          </a>
        </h3>

        <!-- Score Progress Bar -->
        <div
          v-if="product.score !== undefined && product.score !== null"
          class="mt-auto pt-2 group/score cursor-help select-none"
          @click.stop="emit('show-rating', product.score)"
        >
          <div
            class="flex items-center justify-between text-[11px] text-zinc-600 dark:text-zinc-400 mb-1 font-medium transition-colors group-hover/score:text-cyan-600 dark:group-hover/score:text-cyan-400"
          >
            <span>Rating Score</span>
            <span>{{ product.score }}/100</span>
          </div>
          <div
            class="relative h-2 w-full bg-zinc-200/60 dark:bg-zinc-700/40 rounded-full overflow-visible transition-all duration-300 group-hover/score:shadow-[0_0_12px_rgba(6,182,212,0.25)]"
          >
            <!-- Progress Line -->
            <div
              class="absolute top-0 left-0 h-full bg-gradient-to-r from-teal-500 to-cyan-400 rounded-full transition-all duration-300"
              :style="{ width: `${product.score}%` }"
            ></div>
            <!-- Sparkle Emoji Indicator -->
            <div
              class="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 text-sm z-10 drop-shadow select-none pointer-events-none transition-transform duration-300 group-hover/score:scale-130 group-hover/score:-translate-y-[65%] animate-wiggle"
              :style="{ left: `${product.score}%` }"
            >
              💎
            </div>
          </div>
        </div>

        <!-- Composition Progress Bar -->
        <div
          v-if="hasComposition"
          class="mt-2 pt-2 group/comp cursor-help select-none"
          @click.stop="emit('show-composition', product.composition!)"
        >
          <div
            class="flex items-center justify-between text-[11px] text-zinc-600 dark:text-zinc-400 mb-1 font-medium transition-colors group-hover/comp:text-teal-600 dark:group-hover/comp:text-teal-400"
          >
            <span>Komposisi</span>
            <span>{{ compositionStats.total }} File</span>
          </div>
          <div
            class="relative h-2 w-full bg-zinc-200/60 dark:bg-zinc-700/40 rounded-full overflow-visible transition-all duration-300 flex group-hover/comp:shadow-[0_0_12px_rgba(20,184,166,0.2)]"
          >
            <!-- Stacked Segments aligned with Hero stat palette (cyan = text/materi, blue = image/gambar, indigo = video, violet = application) -->
            <div
              v-if="compositionStats.textPct > 0"
              class="h-full bg-cyan-500 first:rounded-l-full last:rounded-r-full transition-all duration-300"
              :style="{ width: `${compositionStats.textPct}%` }"
              title="Text"
            ></div>
            <div
              v-if="compositionStats.imagePct > 0"
              class="h-full bg-blue-500 first:rounded-l-full last:rounded-r-full transition-all duration-300"
              :style="{ width: `${compositionStats.imagePct}%` }"
              title="Image"
            ></div>
            <div
              v-if="compositionStats.videoPct > 0"
              class="h-full bg-indigo-500 first:rounded-l-full last:rounded-r-full transition-all duration-300"
              :style="{ width: `${compositionStats.videoPct}%` }"
              title="Video"
            ></div>
            <div
              v-if="compositionStats.appPct > 0"
              class="h-full bg-violet-500 first:rounded-l-full last:rounded-r-full transition-all duration-300"
              :style="{ width: `${compositionStats.appPct}%` }"
              title="Application"
            ></div>
          </div>
        </div>
      </div>
      <div class="p-3 pt-0 flex flex-row gap-2">
        <a
          v-if="!isLeadMagnet"
          :href="affiliateUrl"
          target="_blank"
          rel="noopener noreferrer"
          @click.stop="handleAffiliateClick"
          aria-label="Lihat tautan afiliasi"
          class="flex-1 whitespace-nowrap py-2.5 px-3 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2 text-xs bg-white/35 dark:bg-white/[0.05] hover:bg-cyan-600 hover:text-white dark:hover:bg-cyan-500 dark:hover:text-zinc-950 text-zinc-700 dark:text-zinc-200 backdrop-blur-xl border border-white/55 dark:border-white/10 hover:border-cyan-400/50 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] hover:shadow-md hover:shadow-cyan-500/20 active:scale-98"
        >
          <AppIcon name="link" class="text-base flex-shrink-0" />
          Affiliate
        </a>
        <a
          :href="actionUrl"
          :target="isExternalAction ? '_blank' : undefined"
          :rel="isExternalAction ? 'noopener noreferrer' : undefined"
          @click.stop="handleBuyClick"
          :aria-label="isLeadMagnet ? 'Unduh produk ini secara gratis' : 'Beli produk ini'"
          class="flex-1 whitespace-nowrap py-2.5 px-3 rounded-xl font-semibold transition-all duration-300 flex items-center justify-center gap-2 text-xs bg-teal-500/10 dark:bg-teal-500/15 hover:bg-teal-500 hover:text-white dark:hover:bg-teal-400 dark:hover:text-zinc-950 text-teal-700 dark:text-teal-300 font-semibold backdrop-blur-md border border-teal-500/20 dark:border-teal-400/20 shadow-sm hover:shadow-md hover:shadow-teal-500/25 active:scale-98"
        >
          <AppIcon :name="actionButtonIcon" class="flex-shrink-0 text-base" />
          {{ actionButtonLabel }}
        </a>
      </div>
    </div>
  </div>
</template>

<style scoped>
@keyframes wiggle {
  0%,
  100% {
    transform: translateY(-50%) translateX(-50%) rotate(0deg);
  }
  25% {
    transform: translateY(-65%) translateX(-50%) rotate(-8deg) scale(1.3);
  }
  75% {
    transform: translateY(-65%) translateX(-50%) rotate(8deg) scale(1.3);
  }
}

.group\/score:hover .animate-wiggle {
  animation: wiggle 0.6s ease-in-out infinite alternate;
}
</style>
