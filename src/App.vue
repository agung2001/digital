<script setup lang="ts">
import { computed, ref, watch, onUnmounted } from 'vue'
import FloatingNav from '@/components/FloatingNav.vue'
import Footer from '@/components/Footer.vue'
import SectionGrid from '@/components/SectionGrid.vue'
import ScrollProgress from '@/components/ScrollProgress.vue'
import HeroSection from '@/components/HeroSection.vue'
import AppIcon from '@/components/AppIcon.vue'
import ProductsSection from '@/components/ProductsSection.vue'
import CommandPalette from '@/components/CommandPalette.vue'
import NotFound from '@/components/NotFound.vue'
import ProductDetail from '@/components/ProductDetail.vue'
import { useMarketplace } from '@/composables/useMarketplace'
import { currentPath } from '@/lib/router'
import { parseProductPath } from '@/lib/productRoute'
import { applySeo } from '@/lib/meta'
import { routeSeo } from '@/lib/seo'

const { notification, products, isLoading } = useMarketplace()

// Client-side routes: `/` (home), `/product/<slug>`, anything else → 404.
const isHome = computed(() => currentPath.value === '/' || currentPath.value === '/index.html')
const productSegment = computed(() => parseProductPath(currentPath.value))
const isNotFound = computed(() => !isHome.value && !productSegment.value)
const KREASI_AI_UUID = '32cf5c3b-8464-4b80-a98d-9377ea63dde0'
const KREASI_AI_SLUG = 'kreasi-ai-cuan-gila-gilaan-dari-konten-iklan-dan-avatar-ai'

const isKreasiAiLanding = computed(() => {
  const segment = productSegment.value?.toLowerCase() ?? ''
  return (
    segment === KREASI_AI_UUID ||
    segment === KREASI_AI_UUID.split('-')[0] ||
    segment === KREASI_AI_SLUG ||
    segment.endsWith(`-${KREASI_AI_UUID.split('-')[0]}`)
  )
})

// Keep document title/description/canonical/JSON-LD in sync with the route.
watch(
  [currentPath, products, isLoading],
  ([path, catalog, loading]) => {
    applySeo(routeSeo(path, catalog, loading))
  },
  { immediate: true },
)

const notificationDismissed = ref(false)

const isMounted = ref(false)
const productCount = ref(0)
const stats = ref({
  image: 0,
  video: 0,
  text: 0,
  application: 0,
})

const roles = ['Software Engineer.', 'Digital Product Maker.', 'Digital Creator.', 'AI Enthusiast.']
const currentRoleIndex = ref(0)
const currentText = ref('')
const isDeleting = ref(false)
const typingSpeed = ref(150)

let mountTimeout: ReturnType<typeof setTimeout> | undefined
let typeTimeout: ReturnType<typeof setTimeout> | undefined

const typeText = () => {
  const fullText = roles[currentRoleIndex.value]

  if (isDeleting.value) {
    currentText.value = fullText.substring(0, currentText.value.length - 1)
    typingSpeed.value = 50
  } else {
    currentText.value = fullText.substring(0, currentText.value.length + 1)
    typingSpeed.value = 100
  }

  if (!isDeleting.value && currentText.value === fullText) {
    typingSpeed.value = 2000
    isDeleting.value = true
  } else if (isDeleting.value && currentText.value === '') {
    isDeleting.value = false
    currentRoleIndex.value = (currentRoleIndex.value + 1) % roles.length
    typingSpeed.value = 500
  }

  typeTimeout = setTimeout(typeText, typingSpeed.value)
}

const stopHomeAnimation = () => {
  if (mountTimeout) clearTimeout(mountTimeout)
  if (typeTimeout) clearTimeout(typeTimeout)
  mountTimeout = undefined
  typeTimeout = undefined
  isMounted.value = false
  currentText.value = ''
  isDeleting.value = false
  typingSpeed.value = 150
}

const startHomeAnimation = () => {
  // Never schedule timers during SSR/prerender (they would keep Node alive).
  if (typeof window === 'undefined') return
  stopHomeAnimation()
  mountTimeout = setTimeout(() => {
    isMounted.value = true
  }, 100)
  typeTimeout = setTimeout(typeText, 800)
}

// Start only when the homepage is visible; re-entering it from a product
// detail or 404 view replays the entrance + typing animation cleanly.
watch(
  isHome,
  (home) => {
    if (home) startHomeAnimation()
    else stopHomeAnimation()
  },
  { immediate: true },
)

onUnmounted(() => {
  stopHomeAnimation()
})
</script>

<template>
  <div
    class="relative min-h-screen bg-zinc-50 transition-colors duration-500 selection:bg-teal-100 selection:text-teal-900 dark:bg-black dark:selection:bg-teal-500/30 dark:selection:text-teal-200"
  >
    <ScrollProgress />
    <SectionGrid v-if="!isKreasiAiLanding" />

    <div v-if="!isKreasiAiLanding" class="fixed inset-0 overflow-hidden pointer-events-none z-0">
      <div
        class="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] rounded-full bg-teal-500/5 blur-[120px] animate-blob"
      ></div>
      <div
        class="absolute top-[20%] -right-[10%] w-[35%] h-[35%] rounded-full bg-blue-500/5 blur-[100px] animate-blob animation-delay-2000"
      ></div>
      <div
        class="absolute -bottom-[10%] left-[20%] w-[30%] h-[30%] rounded-full bg-purple-500/5 blur-[110px] animate-blob animation-delay-4000"
      ></div>
    </div>

    <FloatingNav />

    <main class="relative z-10">
      <NotFound v-if="isNotFound" />

      <ProductDetail v-else-if="productSegment" :slug="productSegment" />

      <template v-else>
        <HeroSection
          :current-text="currentText"
          :product-count="productCount"
          :stats="stats"
          :is-mounted="isMounted"
        />

        <ProductsSection
          :is-mounted="isMounted"
          @update:product-count="productCount = $event"
          @update:stats="stats = $event"
        />
      </template>
    </main>

    <div class="relative z-10 px-12">
      <Footer />
    </div>

    <!-- Global command palette (⌘K) -->
    <CommandPalette />

    <!-- Marketplace notification banner (from marketplace.json "notification") -->
    <Transition name="toast">
      <div
        v-if="notification && !notificationDismissed"
        class="fixed bottom-5 left-1/2 z-[90] w-[calc(100%-2rem)] max-w-xl -translate-x-1/2"
        role="status"
        aria-live="polite"
      >
        <div
          class="flex items-start gap-3 rounded-2xl border border-teal-500/30 bg-white/90 px-4 py-3 shadow-xl shadow-teal-500/10 backdrop-blur-xl dark:bg-zinc-900/90"
        >
          <AppIcon name="bullhorn" class="mt-0.5 text-teal-500" />
          <p class="flex-1 text-sm font-medium text-zinc-800 dark:text-zinc-100">
            {{ notification }}
          </p>
          <button
            type="button"
            class="rounded-full p-1 text-zinc-400 transition-colors hover:text-zinc-600 dark:hover:text-zinc-200"
            aria-label="Tutup notifikasi"
            @click="notificationDismissed = true"
          >
            <AppIcon name="xmark" />
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition:
    opacity 0.3s ease,
    transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translate(-50%, 12px);
}
</style>
