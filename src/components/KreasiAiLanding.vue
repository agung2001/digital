<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref, watch, type Directive } from 'vue'
import AppIcon from './AppIcon.vue'
import VideoFacade from './VideoFacade.vue'
import TheSvgIcon from './TheSvgIcon.vue'
import Product from './Product.vue'
import { useMarketplace } from '@/composables/useMarketplace'
import { trackEvent } from '@/lib/analytics'
import { getPaginationItems, type PaginationItem } from '@/lib/productFilters'
import { productCheckoutUrl } from '@/lib/checkout'
import type { Product as ProductModel } from '@/types'

const props = defineProps<{ product: ProductModel }>()

const PRICE = 'Rp399.000'
const ORIGINAL_PRICE = 'Rp1.793.000'
const SAVINGS = 'Rp1.394.000'
const DISCOUNT = '78%'

const checkoutUrl = computed(() => productCheckoutUrl(props.product.url))

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const trackCta = () => {
  trackEvent('begin_checkout', {
    currency: 'IDR',
    items: [{ item_id: props.product.uuid, item_name: props.product.title }],
  })
}

const COURSE_VIDEO_ID = 'yZGCw34fC3Y'

const scrollToId = (id: string) => {
  const el = document.getElementById(id)
  if (!el) return
  el.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  })
}

/* ------------------------------------------------------------------ */
/* Hero: interactive glass background                                  */
/* ------------------------------------------------------------------ */

const heroRef = ref<HTMLElement | null>(null)
let heroRaf = 0
let pendingHeroPointer: { x: number; y: number } | null = null

const commitHeroPointer = () => {
  heroRaf = 0
  const el = heroRef.value
  if (!el || !pendingHeroPointer) return
  el.style.setProperty('--hero-x', pendingHeroPointer.x.toFixed(3))
  el.style.setProperty('--hero-y', pendingHeroPointer.y.toFixed(3))
  pendingHeroPointer = null
}

const handleHeroMove = (event: PointerEvent) => {
  if (event.pointerType === 'touch' || prefersReducedMotion()) return
  const el = heroRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (rect.width === 0 || rect.height === 0) return
  const x = Math.max(-1, Math.min(1, ((event.clientX - rect.left) / rect.width) * 2 - 1))
  const y = Math.max(-1, Math.min(1, ((event.clientY - rect.top) / rect.height) * 2 - 1))
  pendingHeroPointer = { x, y }
  if (!heroRaf) heroRaf = requestAnimationFrame(commitHeroPointer)
}

const resetHeroPointer = () => {
  if (heroRaf) {
    cancelAnimationFrame(heroRaf)
    heroRaf = 0
  }
  pendingHeroPointer = null
  heroRef.value?.style.setProperty('--hero-x', '0')
  heroRef.value?.style.setProperty('--hero-y', '0')
}

const heroTools = [
  {
    id: 'chatgpt',
    label: 'ChatGPT',
    iconClass: 'text-zinc-900 dark:text-white',
    aura: 'bg-emerald-400/35',
    position: 'left-[4%] top-[23%]',
    depthX: 34,
    depthY: 22,
    delay: '0s',
  },
  {
    id: 'claude',
    label: 'Claude',
    iconClass: '',
    aura: 'bg-orange-400/35',
    position: 'right-[4%] top-[20%]',
    depthX: -30,
    depthY: 20,
    delay: '-2.4s',
  },
  {
    id: 'obsidian',
    label: 'Obsidian',
    iconClass: 'text-[#7C3AED] dark:text-[#A78BFA]',
    aura: 'bg-violet-500/35',
    position: 'left-[11%] top-[56%]',
    depthX: 24,
    depthY: -16,
    delay: '-4.1s',
  },
  {
    id: 'gemini',
    label: 'Gemini',
    iconClass: '',
    aura: 'bg-purple-400/35',
    position: 'right-[11%] top-[54%]',
    depthX: -26,
    depthY: -18,
    delay: '-1.2s',
  },
  {
    id: 'midjourney',
    label: 'Midjourney',
    iconClass: 'text-zinc-900 dark:text-white',
    aura: 'bg-sky-400/30',
    position: 'left-[5%] bottom-[12%]',
    depthX: 38,
    depthY: -24,
    delay: '-5.6s',
  },
  {
    id: 'canva',
    label: 'Canva',
    iconClass: '',
    aura: 'bg-cyan-400/35',
    position: 'right-[5%] bottom-[13%]',
    depthX: -34,
    depthY: -22,
    delay: '-3.3s',
  },
]

/* Decorative floating glass icons for the sections below the hero. */
const floatingIcons = {
  kurikulum: [
    {
      id: 'chatgpt',
      position: 'left-[1.5%] top-[10%]',
      delay: '0s',
      aura: 'radial-gradient(circle, rgba(52, 211, 153, 0.32), transparent 70%)',
      iconClass: 'text-zinc-900 dark:text-white',
    },
    {
      id: 'gemini',
      position: 'right-[1.5%] top-[24%]',
      delay: '-3s',
      aura: 'radial-gradient(circle, rgba(129, 140, 248, 0.32), transparent 70%)',
      iconClass: '',
    },
    {
      id: 'canva',
      position: 'left-[2%] bottom-[12%]',
      delay: '-5.5s',
      aura: 'radial-gradient(circle, rgba(34, 211, 238, 0.3), transparent 70%)',
      iconClass: '',
    },
  ],
  aset: [
    {
      id: 'midjourney',
      position: 'left-[1.5%] top-[26%]',
      delay: '-1.5s',
      aura: 'radial-gradient(circle, rgba(56, 189, 248, 0.3), transparent 70%)',
      iconClass: 'text-zinc-900 dark:text-white',
    },
    {
      id: 'obsidian',
      position: 'right-[1.5%] top-[10%]',
      delay: '-4.2s',
      aura: 'radial-gradient(circle, rgba(167, 139, 250, 0.32), transparent 70%)',
      iconClass: 'text-[#7C3AED] dark:text-[#A78BFA]',
    },
    {
      id: 'claude',
      position: 'right-[2%] bottom-[10%]',
      delay: '-6.3s',
      aura: 'radial-gradient(circle, rgba(251, 146, 60, 0.3), transparent 70%)',
      iconClass: '',
    },
  ],
  mentor: [
    {
      id: 'claude',
      position: 'left-[1.5%] top-[12%]',
      delay: '-2s',
      aura: 'radial-gradient(circle, rgba(251, 146, 60, 0.28), transparent 70%)',
      iconClass: '',
    },
    {
      id: 'canva',
      position: 'right-[1.5%] bottom-[16%]',
      delay: '-5s',
      aura: 'radial-gradient(circle, rgba(34, 211, 238, 0.28), transparent 70%)',
      iconClass: '',
    },
  ],
  faq: [
    {
      id: 'gemini',
      position: 'left-[1.5%] top-[16%]',
      delay: '-3.6s',
      aura: 'radial-gradient(circle, rgba(129, 140, 248, 0.28), transparent 70%)',
      iconClass: '',
    },
    {
      id: 'chatgpt',
      position: 'right-[1.5%] bottom-[14%]',
      delay: '-1s',
      aura: 'radial-gradient(circle, rgba(52, 211, 153, 0.28), transparent 70%)',
      iconClass: 'text-zinc-900 dark:text-white',
    },
  ],
}

/* ------------------------------------------------------------------ */
/* Scroll reveal directive                                             */
/* ------------------------------------------------------------------ */

const revealObservers = new WeakMap<HTMLElement, IntersectionObserver>()

const vReveal: Directive<HTMLElement, number | undefined> = {
  mounted(el, binding) {
    if (typeof IntersectionObserver === 'undefined' || prefersReducedMotion()) {
      el.classList.add('reveal-visible')
      return
    }
    el.classList.add('reveal')
    // Cap the stagger so grids never feel like they are loading one by one.
    const delay = Math.min(binding.value ?? 0, 120)
    if (delay > 0) el.style.transitionDelay = `${delay}ms`
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.classList.add('reveal-visible')
            observer.unobserve(el)
          }
        })
      },
      { threshold: 0.05, rootMargin: '0px 0px -16px 0px' },
    )
    observer.observe(el)
    revealObservers.set(el, observer)
  },
  unmounted(el) {
    revealObservers.get(el)?.disconnect()
    revealObservers.delete(el)
  },
}

/* ------------------------------------------------------------------ */
/* Content data                                                        */
/* ------------------------------------------------------------------ */

const pillars = [
  {
    icon: 'bolt',
    emoji: '🔍',
    tag: 'Modul 0–1',
    title: 'Dasar-Dasar AI & Riset Model',
    desc: 'Kenalan dulu dengan AI: apa itu AI, bagaimana cara kerjanya, dan bagaimana memilih model AI yang tepat. Kamu juga akan melihat contoh pekerjaan dan peluang dari AI.',
    tile: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
    badge: 'bg-teal-500/10 text-teal-700 dark:text-teal-300',
    glow: 'from-teal-400/40 to-cyan-400/20',
    footer: 'Mulai dari sini · tanpa coding',
  },
  {
    icon: 'book-open',
    emoji: '✍️',
    tag: 'Modul 2',
    title: 'Bikin Teks & Konten dengan AI',
    desc: 'Belajar menulis perintah (prompt) yang jelas, membuat konten Instagram, X, dan YouTube, membuat chatbot, sampai melakukan riset dengan bantuan AI.',
    tile: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
    badge: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300',
    glow: 'from-cyan-400/40 to-blue-400/20',
    footer: 'Praktik langsung bikin konten',
  },
  {
    icon: 'image',
    emoji: '🎨',
    tag: 'Modul 3',
    title: 'Bikin Gambar & Visual dengan AI',
    desc: 'Belajar membuat gambar dari teks, memakai gambar referensi, mengedit gambar, membuat 300+ gaya visual, AI avatar, sampai konten iklan dan fashion.',
    tile: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    badge: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
    glow: 'from-blue-400/40 to-indigo-400/20',
    footer: 'Praktik langsung bikin visual',
  },
  {
    icon: 'cubes',
    emoji: '🤖',
    tag: 'Modul 4',
    title: 'Bikin Prototipe Produk AI',
    desc: 'Belajar membuat prototipe aplikasi atau produk AI sederhana dengan Google AI Studio — dari ide menjadi sesuatu yang bisa langsung dicoba.',
    tile: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
    badge: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300',
    glow: 'from-indigo-400/40 to-violet-400/20',
    footer: 'Bikin produk AI pertamamu',
  },
  {
    icon: 'box-open',
    emoji: '⚡',
    tag: 'Bonus Prompt',
    title: 'Brankas Prompt & Contoh Gambar',
    desc: 'Ada 7.500+ prompt siap pakai dan 6.000+ contoh gambar berkualitas. Kamu tinggal copy-paste dan edit — tidak perlu mulai dari nol setiap membuat konten.',
    tile: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
    badge: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
    glow: 'from-violet-400/40 to-fuchsia-400/20',
    footer: 'Tinggal copy-paste & edit',
  },
  {
    icon: 'box',
    emoji: '🎁',
    tag: '23 Sub-Modul',
    title: '23 Modul Aset Siap Pakai',
    desc: 'Kreasi AI juga menyertakan 23 sub-modul aset secara gratis. Isinya mulai dari poster, logo, avatar AI, outfit fashion, karakter 3D, stock photo, font, template logo, template Canva, sampai artwork 8K.',
    tile: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    badge: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
    glow: 'from-amber-400/40 to-orange-400/20',
    footer: 'Semua sudah termasuk gratis',
  },
]

const assetCategories = [
  'Semua',
  'Poster & Iklan',
  'Logo & Branding',
  'Avatar & Karakter',
  'Fashion',
  'Bundle & Tools',
] as const

const categoryEmoji: Record<(typeof assetCategories)[number], string> = {
  Semua: '✨',
  'Poster & Iklan': '📣',
  'Logo & Branding': '🎯',
  'Avatar & Karakter': '🧑‍🎨',
  Fashion: '👗',
  'Bundle & Tools': '🧰',
}

type AssetCategory = Exclude<(typeof assetCategories)[number], 'Semua'>

interface AssetCatalogEntry {
  uuid: string
  category: AssetCategory
}

// Modul aset Kreasi AI → produk publik di public/marketplace.json.
// Hanya produk yang benar-benar ada di marketplace.json yang ditampilkan.
const assetCatalog: AssetCatalogEntry[] = [
  // Poster & Iklan
  { uuid: '6589e2bb-d39e-4e16-a80f-f65a8297d2bb', category: 'Poster & Iklan' },
  { uuid: '74e9cdf5-7e75-41cd-9dd7-f5a20fa5f7f0', category: 'Poster & Iklan' },
  { uuid: 'a61540b3-3d69-4d31-aa99-2423173815ed', category: 'Poster & Iklan' },
  // Logo & Branding
  { uuid: '55855976-6cab-4539-8ea3-dc087f60ef71', category: 'Logo & Branding' },
  { uuid: '05439eaa-0c57-41ca-99f8-aaaa3a90f633', category: 'Logo & Branding' },
  { uuid: '15b11ef6-1cdc-4481-8356-74052323e095', category: 'Logo & Branding' },
  { uuid: '68c7d1fa-0877-47ac-ae8d-2b1ec49f4a56', category: 'Logo & Branding' },
  { uuid: 'd27bf806-6984-430e-9c46-96332441675e', category: 'Logo & Branding' },
  { uuid: '2e894352-2da8-4aea-a545-934661032d7f', category: 'Logo & Branding' },
  { uuid: 'a69ba537-6f61-4bc4-af0d-f32c345e3430', category: 'Logo & Branding' },
  // Avatar & Karakter
  { uuid: 'b88822b4-aa14-4560-acde-3df38e3745cd', category: 'Avatar & Karakter' },
  { uuid: 'a0ad593a-3d6c-4097-b115-aa4e9f119558', category: 'Avatar & Karakter' },
  { uuid: '7301a31b-4d6c-4eeb-b399-6c2930f72ed4', category: 'Avatar & Karakter' },
  { uuid: '49289a97-516c-4f4d-bb44-50a299682154', category: 'Avatar & Karakter' },
  // Fashion
  { uuid: '75e6a500-5df0-408b-856d-99c68f81c24c', category: 'Fashion' },
  { uuid: '2c4372dc-95f1-4964-bc29-1d8a84e6b080', category: 'Fashion' },
  // Bundle & Tools
  { uuid: '09f47ce5-effe-43f1-be90-b58500fe0a8d', category: 'Bundle & Tools' },
  { uuid: '4cdb567a-d38c-4fa8-9c9c-18b1908badf5', category: 'Bundle & Tools' },
  { uuid: '5be8b4a3-580b-4b7e-9f71-6fc6b7ae181c', category: 'Bundle & Tools' },
  { uuid: '51af0d48-68f9-4307-88c6-f7935f7e0d68', category: 'Bundle & Tools' },
  { uuid: '6c8288b3-c116-4298-a414-d89f7d0543e3', category: 'Bundle & Tools' },
]

const { products: marketplaceProducts } = useMarketplace()

// Only surface asset modules whose product is actually present in the public
// marketplace feed. Non-public modules (e.g. Character Sheet) stay hidden.
const publicAssets = computed(() =>
  assetCatalog.flatMap((entry) => {
    const product = marketplaceProducts.value.find((item) => item.uuid === entry.uuid)
    return product ? [{ ...entry, product }] : []
  }),
)

const assetFilter = ref<(typeof assetCategories)[number]>('Semua')
const assetQuery = ref('')
const normalizedAssetQuery = computed(() => assetQuery.value.trim().toLowerCase())

const resetAssetFilters = () => {
  assetFilter.value = 'Semua'
  assetQuery.value = ''
}

const filteredAssets = computed(() => {
  const query = normalizedAssetQuery.value
  return publicAssets.value.filter((asset) => {
    if (assetFilter.value !== 'Semua' && asset.category !== assetFilter.value) return false
    if (!query) return true
    return (
      asset.product.title.toLowerCase().includes(query) ||
      asset.category.toLowerCase().includes(query)
    )
  })
})

const countForCategory = (category: (typeof assetCategories)[number]) =>
  category === 'Semua'
    ? publicAssets.value.length
    : publicAssets.value.filter((asset) => asset.category === category).length

// Paginate the asset vault so only a small batch of cards/images mounts at once.
const ASSET_PAGE_SIZE = 8
const assetPage = ref(1)
const assetTotalPages = computed(() => Math.ceil(filteredAssets.value.length / ASSET_PAGE_SIZE))
const assetPaginationItems = computed(() =>
  getPaginationItems(assetPage.value, assetTotalPages.value),
)
const paginatedAssets = computed(() => {
  const start = (assetPage.value - 1) * ASSET_PAGE_SIZE
  return filteredAssets.value.slice(start, start + ASSET_PAGE_SIZE)
})
const assetRangeStart = computed(() =>
  filteredAssets.value.length === 0 ? 0 : (assetPage.value - 1) * ASSET_PAGE_SIZE + 1,
)
const assetRangeEnd = computed(() =>
  Math.min(assetPage.value * ASSET_PAGE_SIZE, filteredAssets.value.length),
)

watch([assetFilter, assetQuery], () => {
  assetPage.value = 1
})

watch(assetTotalPages, (pages) => {
  if (pages > 0 && assetPage.value > pages) {
    assetPage.value = pages
  } else if (pages === 0 && assetPage.value !== 1) {
    assetPage.value = 1
  }
})

const goToAssetPage = (item: PaginationItem) => {
  if (typeof item !== 'number' || item === assetPage.value) return
  assetPage.value = item
  nextTick(() => scrollToId('aset-grid'))
}

const ctaParticles = [
  { left: '8%', top: '20%', width: '6px', height: '6px', animationDelay: '0s', animationDuration: '7s' },
  { left: '16%', top: '68%', width: '4px', height: '4px', animationDelay: '-2.2s', animationDuration: '6s' },
  { left: '24%', top: '34%', width: '5px', height: '5px', animationDelay: '-3.6s', animationDuration: '8s' },
  { left: '76%', top: '24%', width: '5px', height: '5px', animationDelay: '-1.4s', animationDuration: '6.5s' },
  { left: '84%', top: '62%', width: '7px', height: '7px', animationDelay: '-4s', animationDuration: '7.5s' },
  { left: '92%', top: '38%', width: '4px', height: '4px', animationDelay: '-2.8s', animationDuration: '5.5s' },
  { left: '66%', top: '78%', width: '4px', height: '4px', animationDelay: '-5s', animationDuration: '8.5s' },
  { left: '34%', top: '82%', width: '5px', height: '5px', animationDelay: '-1s', animationDuration: '7s' },
]

const faqItems = [
  {
    q: 'Gue gaptek & gak bisa coding, apa bisa ikutan?',
    a: 'Bisa banget. Kelas ini dirancang buat pemula: gak perlu skill coding atau desain. Materi runtut dari nol, prompt tinggal copy-paste, dan lo diajarin sampai bisa lewat komunitas.',
  },
  {
    q: 'Apa bedanya Kreasi AI sama kursus AI lain?',
    a: 'Lo gak cuma dapet teori. Ada 5 modul inti (Pengenalan → Pengantar → Generasi Teks → Generasi Gambar → Intermediate), 7.500+ prompt, 6.000+ aset visual, plus 23 modul aset siap pakai yang bisa langsung lo gunakan.',
  },
  {
    q: 'Secara detail, materi kursusnya apa aja?',
    a: 'Modul 0–1: fondasi AI, AI Recap 2025, riset model (LMArena, Artificial Analysis, HuggingFace), profesi & studi kasus AI. Modul 2: Prompt Engineering + PET, Prompting Framework, konten IG/X/YouTube, AI Chatbot, dan AI Riset pakai NotebookLM & Recall.ai. Modul 3: T2I, Image Prompt & JSON Prompting, Image Reference, I2I, I2T, Image Merging, 3.000+ gambar & 300+ art style, 3D, iklan, fashion, AI Avatar & Influencer, anti AI Slop. Modul 4: AI Prototype Platform & Google AI Studio.',
  },
  {
    q: 'Berapa lama aksesnya?',
    a: 'Akses selamanya setelah pembayaran, termasuk update modul baru di ekosistem Kreasi AI.',
  },
  {
    q: 'Bagaimana cara mengakses materinya?',
    a: 'Akses instan setelah pembayaran. Semua materi, prompt, dan aset bisa langsung diunduh atau dibuka dari folder ekosistem.',
  },
  {
    q: 'Materinya basi gak kalau AI-nya update?',
    a: 'Anti-basi. Trik, tools, dan prompt terbaru terus di-update lewat komunitas biar lo gak ketinggalan tren.',
  },
]

const openFaq = ref<number | null>(0)
const toggleFaq = (index: number) => {
  openFaq.value = openFaq.value === index ? null : index
}

/* ------------------------------------------------------------------ */
/* Sticky CTA, in-view counters                                        */
/* ------------------------------------------------------------------ */

const scrolledPastHero = ref(false)
const finalCtaInView = ref(false)
const stickyDismissed = ref(false)
const showStickyCta = computed(
  () => scrolledPastHero.value && !finalCtaInView.value && !stickyDismissed.value,
)

const finalCtaRef = ref<HTMLElement | null>(null)

let scrollRaf = 0
let finalCtaObserver: IntersectionObserver | null = null

const updateScroll = () => {
  scrollRaf = 0
  const pastHero = window.scrollY > 640
  if (pastHero !== scrolledPastHero.value) scrolledPastHero.value = pastHero
}

const onScroll = () => {
  if (!scrollRaf) scrollRaf = requestAnimationFrame(updateScroll)
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  updateScroll()

  if (finalCtaRef.value && typeof IntersectionObserver !== 'undefined') {
    finalCtaObserver = new IntersectionObserver(
      (entries) => {
        finalCtaInView.value = entries.some((entry) => entry.isIntersecting)
      },
      { threshold: 0.2 },
    )
    finalCtaObserver.observe(finalCtaRef.value)
  }
})

onUnmounted(() => {
  window.removeEventListener('scroll', onScroll)
  if (scrollRaf) cancelAnimationFrame(scrollRaf)
  if (heroRaf) cancelAnimationFrame(heroRaf)
  finalCtaObserver?.disconnect()
})
</script>

<template>
  <div id="kreasi-ai-landing" class="relative isolate overflow-hidden">
    <!-- Ambient glass atmosphere behind every section below the hero -->
    <div class="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
      <div
        class="absolute inset-0 bg-[radial-gradient(ellipse_75%_26%_at_50%_10%,rgba(20,184,166,0.10),transparent_70%),radial-gradient(ellipse_55%_22%_at_90%_42%,rgba(56,189,248,0.09),transparent_70%),radial-gradient(ellipse_55%_24%_at_8%_68%,rgba(251,191,36,0.08),transparent_70%),radial-gradient(ellipse_65%_26%_at_50%_94%,rgba(129,140,248,0.10),transparent_70%)] dark:bg-[radial-gradient(ellipse_75%_26%_at_50%_10%,rgba(20,184,166,0.14),transparent_70%),radial-gradient(ellipse_55%_22%_at_90%_42%,rgba(56,189,248,0.11),transparent_70%),radial-gradient(ellipse_55%_24%_at_8%_68%,rgba(251,191,36,0.09),transparent_70%),radial-gradient(ellipse_65%_26%_at_50%_94%,rgba(129,140,248,0.13),transparent_70%)]"
      ></div>
      <div
        class="absolute left-1/2 top-[26%] h-[420px] w-[720px] -translate-x-1/2 rounded-full bg-teal-500/10 blur-[140px]"
      ></div>
      <div
        class="absolute right-[-10%] top-[52%] h-[380px] w-[520px] rounded-full bg-blue-500/10 blur-[130px]"
      ></div>
      <div
        class="absolute left-[-8%] top-[76%] h-[360px] w-[520px] rounded-full bg-amber-400/10 blur-[130px] dark:bg-amber-400/[0.07]"
      ></div>
    </div>

    <!-- ============================== HERO ============================== -->
    <section
      id="hero-kreasi"
      ref="heroRef"
      class="relative isolate overflow-hidden bg-zinc-50 pb-16 pt-28 dark:bg-black sm:pb-20 sm:pt-36"
      @pointermove="handleHeroMove"
      @pointerleave="resetHeroPointer"
    >
      <!-- Clean Apple-style glass backdrop for the headline stage.
           Soft colour washes and floating frosted tiles only — no grid, no rings. -->
      <div
        class="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[calc(100vh-4rem)]"
        aria-hidden="true"
      >
        <!-- Soft atmospheric colour washes with pointer parallax -->
        <div
          class="absolute inset-0 bg-[radial-gradient(ellipse_62%_46%_at_50%_18%,rgba(255,255,255,0.75),transparent_72%)] dark:bg-[radial-gradient(ellipse_62%_46%_at_50%_18%,rgba(255,255,255,0.06),transparent_72%)]"
        ></div>
        <div
          class="parallax-layer absolute -left-24 top-[-8%] h-[440px] w-[440px] rounded-full bg-teal-400/25 blur-[120px] dark:bg-teal-500/[0.12]"
          :style="{ '--tx': '26px', '--ty': '16px' }"
        ></div>
        <div
          class="parallax-layer absolute -right-28 top-[-4%] h-[500px] w-[500px] rounded-full bg-sky-400/25 blur-[130px] dark:bg-indigo-500/[0.14]"
          :style="{ '--tx': '-24px', '--ty': '14px' }"
        ></div>
        <div
          class="parallax-layer absolute left-[22%] top-[2%] h-[360px] w-[560px] rounded-full bg-amber-300/20 blur-[130px] dark:bg-amber-400/[0.06]"
          :style="{ '--tx': '16px', '--ty': '-14px' }"
        ></div>

        <!-- Floating glass logo orbs (thesvg icons) -->
        <div
          v-for="tool in heroTools"
          :key="`orb-${tool.id}`"
          class="parallax-layer absolute hidden lg:block"
          :class="tool.position"
          :style="{ '--tx': `${tool.depthX}px`, '--ty': `${tool.depthY}px` }"
        >
          <div
            class="hero-orb-float relative flex h-[72px] w-[72px] items-center justify-center rounded-[1.6rem] border border-white/60 bg-white/40 shadow-[0_16px_40px_-12px_rgba(13,148,136,0.45),inset_0_1px_0_rgba(255,255,255,0.85)] dark:border-white/15 dark:bg-white/[0.07] dark:shadow-[0_16px_40px_-12px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.16)] xl:h-20 xl:w-20"
            :style="{ animationDelay: tool.delay }"
          >
            <span
              class="absolute -inset-3 -z-10 rounded-full opacity-70 blur-xl"
              :class="tool.aura"
            ></span>
            <span
              class="absolute inset-x-2 top-0 h-px rounded-full bg-gradient-to-r from-transparent via-white/90 to-transparent dark:via-white/30"
            ></span>
            <TheSvgIcon :name="tool.id" class="h-7 w-7 xl:h-8 xl:w-8" :class="tool.iconClass" />
          </div>
        </div>
      </div>

      <!-- Foreground: centered headline stage, then the video revealed on scroll -->
      <div class="relative z-10 mx-auto w-full max-w-6xl px-4 sm:px-6">
        <!-- Headline stage -->
        <div class="vault-card-animate mx-auto max-w-4xl text-center">
          <div
            class="inline-flex items-center gap-2 rounded-full border border-white/50 bg-white/30 px-3.5 py-1.5 text-[11px] font-semibold text-zinc-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.06] dark:text-zinc-200 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] sm:text-xs"
          >
            <span class="relative flex h-2 w-2">
              <span
                class="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-75"
              ></span>
              <span class="relative inline-flex h-2 w-2 rounded-full bg-teal-500"></span>
            </span>
            Kelas AI Lengkap · Dari Nol Sampai Mahir
          </div>

          <h1
            class="mx-auto mt-6 max-w-4xl text-balance text-3xl font-extrabold leading-[1.08] tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-5xl lg:text-6xl"
          >
            <span
              class="animate-gradient-shift bg-gradient-to-r from-teal-500 via-cyan-500 to-blue-500 bg-clip-text text-transparent"
              >Kreasi AI</span
            >
            :
            <span
              class="animate-gradient-shift bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500 bg-clip-text text-transparent"
              >Cuan Gila-Gilaan</span
            >
            dari Konten, Iklan, dan Avatar AI
          </h1>

          <p
            class="mx-auto mt-5 max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-lg"
          >
            Kuasai AI dari teks, gambar, iklan, sampai avatar — lewat 5 modul inti, 7.500+ prompt,
            dan 23 modul aset siap pakai. Diajarin sampai bisa.
          </p>

          <div
            class="mt-7 flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:items-center"
          >
            <button
              type="button"
              class="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full border border-zinc-300/80 bg-white/75 px-6 py-3.5 text-sm font-semibold text-zinc-800 shadow-[0_10px_28px_-16px_rgba(13,148,136,0.45),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-teal-500/50 hover:bg-white hover:text-teal-700 dark:border-white/10 dark:bg-white/[0.06] dark:font-medium dark:text-zinc-200 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] dark:hover:border-teal-400/40 dark:hover:bg-white/[0.1] dark:hover:text-teal-300"
              @click="scrollToId('video-vsl')"
            >
              <AppIcon name="play" class="text-[11px]" />
              <span>Tonton Video Kelas</span>
            </button>
            <a
              :href="checkoutUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="group inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-teal-500 via-teal-600 to-cyan-600 px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-teal-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:from-teal-400 hover:via-teal-500 hover:to-cyan-500 hover:shadow-teal-500/40 active:translate-y-0 sm:text-base"
              @click="trackCta"
            >
              <AppIcon name="bag-shopping" class="text-sm" />
              <span>Ambil Kreasi AI Sekarang</span>
              <AppIcon
                name="arrow-left"
                class="rotate-180 text-xs transition-transform group-hover:translate-x-0.5"
              />
            </a>
          </div>

          <!-- Offer line blended into the background -->
          <div class="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5">
            <span
              class="bg-gradient-to-r from-teal-500 via-cyan-500 to-blue-500 bg-clip-text text-2xl font-black tracking-tight text-transparent"
              >{{ PRICE }}</span
            >
            <span class="text-xs font-medium text-zinc-400 line-through dark:text-zinc-500">
              {{ ORIGINAL_PRICE }}
            </span>
            <span
              class="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300"
            >
              Hemat {{ DISCOUNT }}
            </span>
            <span class="text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              Sekali bayar · akses selamanya
            </span>
          </div>

          <!-- Tools dock -->
          <div class="mt-6 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
            <span
              class="text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400"
              >Tools di kelas</span
            >
            <div class="flex flex-wrap items-center justify-center gap-1.5">
              <span
                v-for="tool in heroTools"
                :key="`dock-${tool.id}`"
                class="group relative flex h-8 w-8 items-center justify-center rounded-[0.65rem] border border-white/55 bg-white/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_6px_18px_-8px_rgba(13,148,136,0.35)] transition-all duration-300 hover:-translate-y-1 hover:scale-110 hover:border-teal-500/40 hover:shadow-lg dark:border-white/10 dark:bg-white/[0.06] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                :title="tool.label"
              >
                <TheSvgIcon :name="tool.id" class="h-3.5 w-3.5" :class="tool.iconClass" />
                <span
                  class="pointer-events-none absolute -top-8 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/15 bg-zinc-900/90 px-2 py-1 text-[10px] font-semibold text-white opacity-0 shadow-lg transition-all duration-200 group-hover:-translate-y-0.5 group-hover:opacity-100 dark:bg-zinc-800/95"
                >
                  {{ tool.label }}
                </span>
              </span>
            </div>
          </div>
        </div>

        <!-- Video stage: revealed on scroll -->
        <div
          id="video-vsl"
          v-reveal
          class="video-reveal relative mx-auto mt-12 w-full max-w-4xl scroll-mt-28 sm:mt-16"
        >
          <div
            class="hero-video-aura pointer-events-none absolute -inset-5 -z-10 rounded-[2.6rem] opacity-70 blur-2xl"
            aria-hidden="true"
          ></div>

          <VideoFacade
            :video-id="COURSE_VIDEO_ID"
            title="Video VSL Kreasi AI"
            eyebrow="Tonton Video"
            hide-title
          />
        </div>
      </div>
    </section>

    <!-- ============================== KURIKULUM ============================== -->
    <section id="kurikulum" class="relative scroll-mt-28 py-16 sm:py-24">
      <div class="pointer-events-none absolute inset-0 -z-10 hidden xl:block" aria-hidden="true">
        <div
          v-for="icon in floatingIcons.kurikulum"
          :key="`kurikulum-${icon.id}`"
          class="floating-icon-tile"
          :class="icon.position"
          :style="{ animationDelay: icon.delay }"
        >
          <span class="floating-icon-aura" :style="{ background: icon.aura }"></span>
          <TheSvgIcon :name="icon.id" class="relative h-6 w-6" :class="icon.iconClass" />
        </div>
      </div>
      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <div v-reveal class="mx-auto max-w-2xl text-center">
          <span class="glass-pill">
            <span class="relative flex h-2 w-2">
              <span
                class="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-70"
              ></span>
              <span class="relative inline-flex h-2 w-2 rounded-full bg-teal-500"></span>
            </span>
            Kurikulum 🧭
          </span>
          <h2
            class="mt-5 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl lg:text-5xl"
          >
            Dari Nol Sampai Bisa
            <span class="inline-block whitespace-nowrap"
              ><span
                class="bg-gradient-to-r from-teal-500 via-cyan-500 to-blue-500 bg-clip-text text-transparent"
                >Pakai AI</span
              >
              🚀.</span
            >
          </h2>
          <p class="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-base">
            Materi disusun berurutan dalam 5 modul inti. Mulai dari memahami dasar AI, membuat
            teks dan gambar, sampai membuat prototipe produk AI — semua dijelaskan dengan bahasa
            yang mudah dipahami pemula.
          </p>
        </div>

        <div class="mt-12 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
          <article
            v-for="(pillar, index) in pillars"
            :key="pillar.title"
            v-reveal="Math.min(index * 70, 120)"
            class="glass-card group flex h-full flex-col overflow-hidden rounded-[1.75rem] p-5 sm:p-6"
          >
            <span class="glass-sheen inset-x-6" aria-hidden="true"></span>
            <div
              class="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-gradient-to-br opacity-30 blur-2xl transition-opacity duration-500 group-hover:opacity-80"
              :class="pillar.glow"
              aria-hidden="true"
            ></div>
            <div
              class="pointer-events-none absolute right-5 top-2 text-5xl font-black tracking-tight text-zinc-900/[0.055] dark:text-white/[0.07]"
              aria-hidden="true"
            >
              0{{ index + 1 }}
            </div>
            <div class="relative flex items-start justify-between gap-3">
              <span
                class="glass-tile relative flex h-12 w-12 items-center justify-center rounded-2xl"
                :class="pillar.tile"
              >
                <span
                  class="absolute -inset-2 -z-10 rounded-full bg-gradient-to-br opacity-60 blur-xl"
                  :class="pillar.glow"
                  aria-hidden="true"
                ></span>
                <span class="text-2xl leading-none" aria-hidden="true">{{ pillar.emoji }}</span>
              </span>
              <span
                class="rounded-full border border-white/50 bg-white/35 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest backdrop-blur-md dark:border-white/10 dark:bg-white/[0.06]"
                :class="pillar.badge"
              >
                {{ pillar.tag }}
              </span>
            </div>
            <h3
              class="relative mt-5 text-base font-bold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-lg"
            >
              {{ pillar.title }}
            </h3>
            <p class="relative mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              {{ pillar.desc }}
            </p>
            <div class="relative mt-auto pt-5">
              <div
                class="h-px w-full bg-gradient-to-r from-white/70 via-white/25 to-transparent dark:from-white/20 dark:via-white/[0.07]"
                aria-hidden="true"
              ></div>
              <span
                class="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold text-teal-600 dark:text-teal-400"
              >
                {{ pillar.footer }}
              </span>
            </div>
          </article>
        </div>
      </div>
    </section>

    <!-- ============================== ASSET VAULT ============================== -->
    <section id="aset" class="relative scroll-mt-28 py-16 sm:py-24">
      <div class="pointer-events-none absolute inset-0 -z-10 hidden xl:block" aria-hidden="true">
        <div
          v-for="icon in floatingIcons.aset"
          :key="`aset-${icon.id}`"
          class="floating-icon-tile"
          :class="icon.position"
          :style="{ animationDelay: icon.delay }"
        >
          <span class="floating-icon-aura" :style="{ background: icon.aura }"></span>
          <TheSvgIcon :name="icon.id" class="relative h-6 w-6" :class="icon.iconClass" />
        </div>
      </div>
      <div
        class="pointer-events-none absolute left-[-8%] top-[18%] -z-10 h-64 w-64 rounded-full bg-violet-500/15 blur-[110px]"
        aria-hidden="true"
      ></div>
      <div
        class="pointer-events-none absolute right-[-6%] top-[52%] -z-10 h-72 w-72 rounded-full bg-teal-500/15 blur-[120px]"
        aria-hidden="true"
      ></div>
      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <div class="relative">
          <div v-reveal class="mx-auto max-w-2xl text-center">
            <span class="glass-pill">
              <span class="h-1.5 w-1.5 rounded-full bg-violet-500"></span>
              The Vault 📦 · 23 Sub-Modul Aset
            </span>
            <h2
              class="mt-5 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl lg:text-5xl"
            >
              23 Sub-Modul Aset
              <span class="inline-block whitespace-nowrap"
                ><span
                  class="bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500 bg-clip-text text-transparent"
                  >Gratis</span
                >
                🎁.</span
              >
            </h2>
            <p class="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-base">
              Selain 5 modul inti, Kreasi AI juga menyertakan 23 sub-modul aset — dan semuanya
              sudah termasuk
              <strong class="font-semibold text-zinc-800 dark:text-zinc-100">gratis</strong>
              di dalam kelas. Semua aset visual untuk konten, iklan, dan branding sudah dibuatkan,
              jadi kamu tinggal copy-paste 🪄 &amp; edit. Ini sub-modul aset yang sudah tersedia
              publik di katalog:
            </p>
          </div>

          <!-- Floating search + filter dock -->
          <div
            v-reveal="60"
            class="glass-card mx-auto mt-9 max-w-5xl rounded-[1.9rem] p-3 hover:translate-y-0 sm:p-4"
          >
            <span class="glass-sheen inset-x-8" aria-hidden="true"></span>
            <div class="flex flex-col gap-3">
              <div class="group relative">
                <span
                  class="pointer-events-none absolute inset-y-0 left-0 z-10 flex items-center pl-4 text-zinc-400 transition-colors group-focus-within:text-teal-500"
                >
                  <AppIcon name="search" class="text-base" />
                </span>
                <input
                  v-model="assetQuery"
                  type="search"
                  placeholder="Cari modul aset: logo, avatar, poster, font..."
                  aria-label="Cari modul aset"
                  autocomplete="off"
                  class="asset-search-input glass-input block w-full rounded-2xl py-3 pl-11 pr-10 text-sm text-zinc-900 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-teal-500/50 dark:text-zinc-100 dark:placeholder-zinc-400"
                />
                <button
                  v-if="assetQuery"
                  type="button"
                  class="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-4 text-zinc-400 transition-colors hover:text-teal-600 dark:hover:text-teal-300"
                  aria-label="Hapus pencarian"
                  @click="assetQuery = ''"
                >
                  <AppIcon name="xmark" class="text-xs" />
                </button>
              </div>

              <div class="flex flex-wrap items-center justify-center gap-2">
                <button
                  v-for="category in assetCategories"
                  :key="category"
                  type="button"
                  class="inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3 py-2 text-xs font-semibold transition-all duration-300"
                  :class="
                    assetFilter === category
                      ? 'border-transparent bg-gradient-to-r from-teal-500 to-cyan-600 text-white shadow-lg shadow-teal-500/30 ring-1 ring-teal-300/40'
                      : 'glass-btn-secondary text-zinc-600 dark:text-zinc-300'
                  "
                  :aria-pressed="assetFilter === category"
                  @click="assetFilter = category"
                >
                  {{ categoryEmoji[category] }} {{ category }}
                  <span
                    class="rounded-full px-1.5 py-0.5 text-[9px] font-bold"
                    :class="
                      assetFilter === category
                        ? 'bg-white/20 text-white'
                        : 'bg-white/45 text-zinc-500 dark:bg-white/10 dark:text-zinc-400'
                    "
                  >
                    {{ countForCategory(category) }}
                  </span>
                </button>
              </div>
            </div>
          </div>

          <div class="mt-4 text-center text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              <template v-if="filteredAssets.length">
                Menampilkan {{ assetRangeStart }}–{{ assetRangeEnd }} dari
                {{ filteredAssets.length }} produk aset publik
              </template>
              <template v-else> 0 produk aset publik </template>
              · {{ publicAssets.length }} dari 23 modul aset sudah public
            </div>

            <!-- Asset products grid (public marketplace products only) -->
            <TransitionGroup
              v-if="filteredAssets.length"
              id="aset-grid"
              name="asset"
              tag="div"
              class="mt-8 grid scroll-mt-28 grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4"
            >
              <div v-for="item in paginatedAssets" :key="item.product.uuid" class="relative h-full">
                <div
                  class="glass-pill pointer-events-none absolute -top-3 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap border-white/70 bg-white/80 px-2.5 py-0.5 text-[9px] text-zinc-600 shadow-md dark:bg-zinc-900/80 dark:text-zinc-300"
                >
                  {{ item.category }}
                </div>
                <Product :product="item.product" :is-featured="item.product.featured" />
              </div>
            </TransitionGroup>

            <div
              v-else
              class="mt-8 flex flex-col items-center justify-center rounded-[1.75rem] border border-dashed border-white/55 bg-white/25 px-6 py-14 text-center backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]"
            >
              <span class="glass-tile flex h-16 w-16 items-center justify-center rounded-2xl">
                <AppIcon
                  :name="normalizedAssetQuery ? 'search' : 'box-open'"
                  class="text-2xl text-zinc-400 dark:text-zinc-500"
                />
              </span>
              <p class="mt-4 text-sm font-semibold text-zinc-600 dark:text-zinc-300">
                {{
                  normalizedAssetQuery
                    ? `Tidak ada modul aset yang cocok dengan “${assetQuery.trim()}”.`
                    : 'Belum ada produk aset publik di kategori ini.'
                }}
              </p>
              <button
                type="button"
                class="mt-4 cursor-pointer rounded-full bg-gradient-to-r from-teal-500 to-cyan-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-teal-500/25 transition-all hover:-translate-y-0.5 hover:shadow-teal-500/40"
                @click="resetAssetFilters"
              >
                Reset filter
              </button>
            </div>

            <!-- Asset pagination -->
            <nav
              v-if="assetTotalPages > 1"
              class="mt-10 flex flex-wrap items-center justify-center gap-2"
              aria-label="Navigasi halaman modul aset"
            >
              <button
                type="button"
                class="glass-btn-secondary flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl"
                :disabled="assetPage === 1"
                aria-label="Halaman sebelumnya"
                @click="goToAssetPage(assetPage - 1)"
              >
                <AppIcon name="chevron-right" class="rotate-180 text-xs" />
              </button>

              <template v-for="(item, index) in assetPaginationItems" :key="index">
                <span
                  v-if="item === 'ellipsis'"
                  class="flex h-10 w-10 select-none items-center justify-center text-sm font-bold text-zinc-400"
                  aria-hidden="true"
                  >…</span
                >
                <button
                  v-else
                  type="button"
                  class="h-10 w-10 cursor-pointer rounded-xl text-sm font-bold transition-all"
                  :class="
                    assetPage === item
                      ? 'bg-gradient-to-r from-teal-500 to-cyan-600 text-white shadow-lg shadow-teal-500/30 ring-1 ring-teal-300/40'
                      : 'glass-btn-secondary'
                  "
                  :aria-label="`Halaman ${item}`"
                  :aria-current="assetPage === item ? 'page' : undefined"
                  @click="goToAssetPage(item)"
                >
                  {{ item }}
                </button>
              </template>

              <button
                type="button"
                class="glass-btn-secondary flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl"
                :disabled="assetPage === assetTotalPages"
                aria-label="Halaman berikutnya"
                @click="goToAssetPage(assetPage + 1)"
              >
                <AppIcon name="chevron-right" class="text-xs" />
              </button>
            </nav>
          </div>
      </div>
    </section>

    <!-- ============================== INSTRUCTOR ============================== -->
    <section id="mentor" class="relative scroll-mt-28 py-16 sm:py-24">
      <div class="pointer-events-none absolute inset-0 -z-10 hidden xl:block" aria-hidden="true">
        <div
          v-for="icon in floatingIcons.mentor"
          :key="`mentor-${icon.id}`"
          class="floating-icon-tile"
          :class="icon.position"
          :style="{ animationDelay: icon.delay }"
        >
          <span class="floating-icon-aura" :style="{ background: icon.aura }"></span>
          <TheSvgIcon :name="icon.id" class="relative h-6 w-6" :class="icon.iconClass" />
        </div>
      </div>
      <div
        class="pointer-events-none absolute right-[6%] top-[18%] -z-10 h-72 w-72 rounded-full bg-cyan-500/15 blur-[110px]"
        aria-hidden="true"
      ></div>
      <div
        class="pointer-events-none absolute bottom-[8%] left-[4%] -z-10 h-64 w-64 rounded-full bg-amber-400/15 blur-[100px] dark:bg-amber-400/10"
        aria-hidden="true"
      ></div>

      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <div class="grid items-center gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div v-reveal class="relative">
            <span class="glass-pill">
              <span class="h-1.5 w-1.5 rounded-full bg-teal-500"></span>
              Kenalan Dulu 👋
            </span>
            <div class="mt-6 flex items-center gap-4">
              <div
                class="glass-tile relative h-20 w-20 shrink-0 rounded-[1.5rem] p-1 sm:h-24 sm:w-24"
              >
                <div
                  class="pointer-events-none absolute -inset-2 -z-10 rounded-full bg-gradient-to-br from-teal-400/45 via-cyan-400/25 to-amber-400/35 blur-xl"
                  aria-hidden="true"
                ></div>
                <img
                  src="https://agungsundoro.com/img/avatar.webp"
                  alt="Agung Sundoro"
                  width="160"
                  height="160"
                  loading="lazy"
                  decoding="async"
                  class="h-full w-full rounded-[1.15rem] object-cover"
                />
              </div>
              <div>
                <h2
                  class="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl"
                >
                  Agung Sundoro 👨‍💻
                </h2>
                <p class="mt-1 text-xs font-semibold text-teal-600 dark:text-teal-400 sm:text-sm">
                  Software Engineer · Digital Product Maker
                </p>
              </div>
            </div>

            <div class="mt-6 space-y-4 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-base">
              <p>
                Halo, gue Agung Sundoro 👋. Gue bukan tipe “guru” yang hobi jualan motivasi doang.
                Background asli gue adalah
                <strong class="font-semibold text-zinc-800 dark:text-zinc-100"
                  >Software Engineer</strong
                >, jadi gue lebih percaya logika dan sistem daripada nunggu keberuntungan atau viral
                yang nggak pasti.
              </p>
              <p>
                Tujuan gue simpel: bikin lo bisa jadi
                <strong class="font-semibold text-zinc-800 dark:text-zinc-100"
                  >AI Strategist</strong
                >
                yang ngubah teks &amp; gambar jadi aset bernilai — punya naskah jualan &amp; visual
                siap tempur, dan kerja 10x lebih cepet tanpa hire desainer mahal.
              </p>
            </div>

            <div class="mt-6 flex flex-wrap gap-2">
              <span class="glass-pill !text-[11px] !font-semibold !normal-case !tracking-normal !text-zinc-600 dark:!text-zinc-300"
                >Software Engineer</span
              >
              <span class="glass-pill !text-[11px] !font-semibold !normal-case !tracking-normal !text-zinc-600 dark:!text-zinc-300"
                >AI Enthusiast</span
              >
              <span class="glass-pill !text-[11px] !font-semibold !normal-case !tracking-normal !text-zinc-600 dark:!text-zinc-300"
                >Digital Product Maker</span
              >
            </div>
          </div>

          <div v-reveal="120" class="relative">
            <div
              class="pointer-events-none absolute -inset-8 -z-30 rounded-[3rem] bg-gradient-to-br from-teal-500/25 via-cyan-500/15 to-amber-500/20 opacity-80 blur-3xl"
              aria-hidden="true"
            ></div>
            <VideoFacade
              video-id="QE5n0kBbxos"
              title="Kenalan sama Agung Sundoro"
              eyebrow="Kenalan sama Agung Sundoro"
              hide-title
            />
            <span
              class="glass-pill absolute -bottom-4 left-5 !border-white/90 !bg-white/90 !text-[11px] !font-semibold !normal-case !tracking-normal !text-zinc-800 shadow-xl dark:!border-white/15 dark:!bg-zinc-900/90 dark:!text-zinc-100 sm:left-7"
            >
              <AppIcon name="circle-check" class="text-xs text-teal-500" />
              Diajarin sampai bisa
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================== FAQ ============================== -->
    <section id="faq" class="relative scroll-mt-28 py-16 sm:py-24">
      <div class="pointer-events-none absolute inset-0 -z-10 hidden xl:block" aria-hidden="true">
        <div
          v-for="icon in floatingIcons.faq"
          :key="`faq-${icon.id}`"
          class="floating-icon-tile"
          :class="icon.position"
          :style="{ animationDelay: icon.delay }"
        >
          <span class="floating-icon-aura" :style="{ background: icon.aura }"></span>
          <TheSvgIcon :name="icon.id" class="relative h-6 w-6" :class="icon.iconClass" />
        </div>
      </div>
      <div
        class="pointer-events-none absolute left-[8%] top-[30%] -z-10 h-64 w-64 rounded-full bg-teal-500/10 blur-[110px]"
        aria-hidden="true"
      ></div>
      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <div v-reveal class="mx-auto max-w-2xl text-center">
          <span class="glass-pill">
            <span class="h-1.5 w-1.5 rounded-full bg-teal-500"></span>
            FAQ 💬
          </span>
          <h2
            class="mt-5 text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl lg:text-5xl"
          >
            Pertanyaan yang sering
            <span class="inline-block whitespace-nowrap"
              ><span
                class="bg-gradient-to-r from-teal-500 via-cyan-500 to-blue-500 bg-clip-text text-transparent"
                >ditanyain</span
              >
              🤔.</span
            >
          </h2>
          <p class="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-base">
            Belum ketemu jawabannya? Semua yang perlu kamu tahu soal akses, materi, dan komunitas
            ada di sini.
          </p>
        </div>

        <div class="mx-auto mt-10 grid max-w-5xl items-start gap-4 sm:gap-5 md:grid-cols-2">
          <div
            v-for="(item, index) in faqItems"
            :key="item.q"
            v-reveal="Math.min(index * 50, 100)"
            class="glass-card overflow-hidden rounded-[1.35rem]"
            :class="openFaq === index ? '!border-teal-400/50' : ''"
          >
            <button
              type="button"
              class="flex w-full cursor-pointer items-center justify-between gap-4 p-4 text-left text-sm font-bold text-zinc-900 dark:text-zinc-50 sm:p-5 sm:text-base"
              :aria-expanded="openFaq === index"
              :aria-controls="`faq-panel-${index}`"
              @click="toggleFaq(index)"
            >
              <span class="flex items-center gap-3">
                <span
                  class="h-6 w-1 shrink-0 rounded-full transition-colors duration-300"
                  :class="
                    openFaq === index
                      ? 'bg-gradient-to-b from-teal-400 to-cyan-500'
                      : 'bg-white/50 dark:bg-white/15'
                  "
                  aria-hidden="true"
                ></span>
                {{ item.q }}
              </span>
              <span
                class="glass-tile flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-400 transition-all duration-300"
                :class="openFaq === index ? 'rotate-180 !border-teal-400/50 text-teal-500' : ''"
                aria-hidden="true"
              >
                <AppIcon name="chevron-down" class="text-[10px]" />
              </span>
            </button>
            <div
              :id="`faq-panel-${index}`"
              class="grid transition-all duration-200 ease-out"
              :class="
                openFaq === index ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              "
            >
              <div class="overflow-hidden">
                <p
                  class="border-t border-white/45 px-4 py-4 pl-[2.1rem] text-sm leading-relaxed text-zinc-600 dark:border-white/10 dark:text-zinc-300 sm:px-5 sm:pb-5 sm:pl-[2.6rem]"
                >
                  {{ item.a }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================== FINAL CTA ============================== -->
    <section
      ref="finalCtaRef"
      class="relative overflow-hidden py-20 sm:py-28"
      :class="finalCtaInView ? 'cta-live' : ''"
    >
      <!-- Soft aurora backdrop -->
      <div
        class="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-[720px] w-[720px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(20,184,166,0.22),transparent_62%)] dark:bg-[radial-gradient(circle,rgba(20,184,166,0.22),transparent_62%)]"
        aria-hidden="true"
      ></div>
      <!-- Drifting aurora blobs -->
      <div
        class="cta-blob cta-blob-1 pointer-events-none absolute -left-10 top-4 -z-10 h-64 w-64 rounded-full bg-teal-400/45 blur-[100px] dark:bg-teal-500/20"
        aria-hidden="true"
      ></div>
      <div
        class="cta-blob cta-blob-2 pointer-events-none absolute -right-10 top-10 -z-10 h-60 w-60 rounded-full bg-sky-400/45 blur-[110px] dark:bg-blue-500/20"
        aria-hidden="true"
      ></div>
      <div
        class="cta-blob cta-blob-3 pointer-events-none absolute bottom-2 left-[18%] -z-10 h-56 w-56 rounded-full bg-amber-400/45 blur-[100px] dark:bg-amber-400/15"
        aria-hidden="true"
      ></div>
      <div
        class="cta-blob cta-blob-1 pointer-events-none absolute -bottom-8 right-[16%] -z-10 h-60 w-60 rounded-full bg-violet-400/40 blur-[110px] dark:bg-violet-500/15"
        style="animation-delay: -4s"
        aria-hidden="true"
      ></div>

      <!-- Floating particles & glass tool orbs -->
      <span
        v-for="(particle, index) in ctaParticles"
        :key="`cta-particle-${index}`"
        class="cta-particle pointer-events-none absolute -z-10"
        :style="particle"
        aria-hidden="true"
      ></span>
      <div
        class="cta-orb hero-orb-float pointer-events-none absolute left-[5%] top-[24%] -z-10 hidden h-16 w-16 items-center justify-center rounded-[1.35rem] lg:flex xl:left-[9%]"
        aria-hidden="true"
      >
        <TheSvgIcon name="chatgpt" class="h-6 w-6 text-zinc-900 dark:text-white" />
      </div>
      <div
        class="cta-orb hero-orb-float pointer-events-none absolute right-[5%] top-[30%] -z-10 hidden h-16 w-16 items-center justify-center rounded-[1.35rem] lg:flex xl:right-[9%]"
        style="animation-delay: -3s"
        aria-hidden="true"
      >
        <TheSvgIcon name="canva" class="h-6 w-6" />
      </div>
      <div
        class="cta-orb hero-orb-float pointer-events-none absolute bottom-[16%] left-[12%] -z-10 hidden h-14 w-14 items-center justify-center rounded-[1.2rem] lg:flex xl:left-[17%]"
        style="animation-delay: -5.5s"
        aria-hidden="true"
      >
        <TheSvgIcon name="midjourney" class="h-5 w-5 text-indigo-600 dark:text-indigo-300" />
      </div>

      <div class="relative mx-auto max-w-4xl px-4 text-center sm:px-6">
        <div v-reveal class="flex flex-col items-center">
          <div
            class="mb-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-widest text-white shadow-lg shadow-amber-500/25"
          >
            Hemat {{ DISCOUNT }}
          </div>

          <span class="glass-pill">
            <span class="relative flex h-2 w-2">
              <span
                class="absolute inline-flex h-full w-full animate-ping rounded-full bg-teal-400 opacity-70"
              ></span>
              <span class="relative inline-flex h-2 w-2 rounded-full bg-teal-500"></span>
            </span>
            Siap Jadi AI Wizard? 🧙
          </span>
          <h2
            class="mx-auto mt-5 max-w-3xl text-balance text-3xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-4xl lg:text-6xl"
          >
            Jangan tunda sampai kompetitor lo duluan
            <span class="inline-block whitespace-nowrap"
              ><span
                class="bg-gradient-to-r from-teal-500 via-cyan-500 to-blue-500 bg-clip-text text-transparent"
                >paham AI</span
              >
              🚀.</span
            >
          </h2>
          <p
            class="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-base"
          >
            Sikat semua kelas AI, 23 modul aset, dan 7.500+ prompt siap pakai sekarang juga ⚡ Sekali
            bayar, akses selamanya, diajarin sampai bisa.
          </p>

          <div class="relative mt-8 flex flex-col items-center gap-1.5">
            <div class="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <span class="text-base font-medium text-zinc-400 line-through dark:text-zinc-500">{{
                ORIGINAL_PRICE
              }}</span>
              <span
                class="bg-gradient-to-r from-teal-500 via-cyan-500 to-blue-500 bg-clip-text text-5xl font-black tracking-tight text-transparent sm:text-6xl"
                >{{ PRICE }}</span
              >
            </div>
            <span class="text-xs font-medium text-zinc-500 dark:text-zinc-400"
              >Kamu hemat {{ SAVINGS }} · sekali bayar, akses selamanya</span
            >
          </div>

          <div class="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <button
              type="button"
              class="glass-btn-secondary inline-flex cursor-pointer items-center gap-2 rounded-full px-6 py-3.5 text-sm font-medium"
              @click="scrollToId('kurikulum')"
            >
              <span>Lihat Kurikulum Lagi</span>
            </button>
            <a
              :href="checkoutUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="group relative inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-teal-500 via-teal-600 to-cyan-600 px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-teal-500/30 transition-all duration-300 hover:-translate-y-0.5 hover:from-teal-400 hover:via-teal-500 hover:to-cyan-500 hover:shadow-teal-500/50 active:translate-y-0 sm:text-base"
              @click="trackCta"
            >
              <AppIcon name="bag-shopping" class="text-sm" />
              <span>Ambil Kreasi AI Sekarang</span>
              <AppIcon
                name="arrow-left"
                class="rotate-180 text-xs transition-transform group-hover:translate-x-0.5"
              />
            </a>
          </div>

          <div class="mt-8 flex flex-wrap items-center justify-center gap-2 text-xs text-zinc-600 dark:text-zinc-300">
            <span
              class="glass-pill !text-[11px] !font-medium !normal-case !tracking-normal !text-zinc-600 dark:!text-zinc-300"
            >
              <AppIcon name="circle-check" class="text-xs text-teal-500" />
              Akses selamanya
            </span>
            <span
              class="glass-pill !text-[11px] !font-medium !normal-case !tracking-normal !text-zinc-600 dark:!text-zinc-300"
            >
              <AppIcon name="circle-check" class="text-xs text-teal-500" />
              Update materi anti-basi
            </span>
            <span
              class="glass-pill !text-[11px] !font-medium !normal-case !tracking-normal !text-zinc-600 dark:!text-zinc-300"
            >
              <AppIcon name="circle-check" class="text-xs text-teal-500" />
              Komunitas &amp; bimbingan
            </span>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================== STICKY CTA ============================== -->
    <Transition name="sticky-cta">
      <div
        v-if="showStickyCta"
        class="glass-panel fixed inset-x-3 bottom-4 z-40 mx-auto flex max-w-2xl items-center justify-between gap-3 rounded-[1.6rem] border-teal-500/30 px-4 py-3 shadow-2xl shadow-teal-900/20 dark:border-teal-400/25 sm:bottom-5 sm:px-5"
      >
        <span class="glass-sheen inset-x-6" aria-hidden="true"></span>
        <button
          type="button"
          class="glass-tile absolute -right-2 -top-2 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-zinc-500 transition-colors hover:text-teal-600 dark:text-zinc-400 dark:hover:text-teal-300"
          aria-label="Tutup bilah penawaran"
          @click="stickyDismissed = true"
        >
          <AppIcon name="xmark" class="text-[9px]" />
        </button>
        <div class="min-w-0">
          <div
            class="flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-zinc-500 dark:text-zinc-400"
          >
            <span class="hidden sm:inline">Kreasi AI</span>
            <span
              class="rounded-full bg-amber-500/15 px-1.5 py-0.5 text-amber-700 dark:text-amber-300"
              >-{{ DISCOUNT }}</span
            >
          </div>
          <div class="mt-0.5 flex items-baseline gap-2">
            <span
              class="text-base font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-lg"
              >{{ PRICE }}</span
            >
            <span class="text-[11px] text-zinc-400 line-through dark:text-zinc-500">{{
              ORIGINAL_PRICE
            }}</span>
          </div>
        </div>
        <a
          :href="checkoutUrl"
          target="_blank"
          rel="noopener noreferrer"
          class="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-gradient-to-r from-teal-500 via-teal-600 to-cyan-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-teal-500/25 transition-all hover:-translate-y-0.5 hover:shadow-teal-500/40 sm:px-5 sm:text-sm"
          @click="trackCta"
        >
          <span>Ambil Sekarang</span>
          <AppIcon name="arrow-left" class="rotate-180 text-[10px]" />
        </a>
      </div>
    </Transition>

  </div>
</template>

<style scoped>
/* FAQ: drop backdrop filters so accordion height changes stay snappy. */
#faq .glass-card,
#faq .glass-tile {
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
}

.asset-search-input::-webkit-search-cancel-button,
.asset-search-input::-webkit-search-decoration {
  -webkit-appearance: none;
  appearance: none;
  display: none;
}

.asset-search-input {
  -webkit-appearance: none;
  appearance: none;
}

.video-reveal.reveal {
  opacity: 0;
  transform: translateY(24px) scale(0.985);
  transition:
    opacity 0.5s ease-out,
    transform 0.5s cubic-bezier(0.16, 1, 0.3, 1);
}

.video-reveal.reveal-visible {
  opacity: 1;
  transform: none;
  filter: blur(0);
}

.reveal {
  opacity: 0;
  transform: translateY(10px);
  transition:
    opacity 0.45s ease-out,
    transform 0.45s cubic-bezier(0.16, 1, 0.3, 1);
}

.reveal-visible {
  opacity: 1;
  transform: none;
}

/* Demo result swap */
.demo-result-enter-active,
.demo-result-leave-active {
  transition:
    opacity 0.25s ease,
    transform 0.25s ease;
}

.demo-result-enter-from {
  opacity: 0;
  transform: translateY(8px) scale(0.98);
}

.demo-result-leave-to {
  opacity: 0;
  transform: translateY(-6px) scale(0.98);
}

/* Filterable asset grid */
.asset-enter-active,
.asset-leave-active,
.asset-move {
  transition:
    opacity 0.35s ease,
    transform 0.35s ease;
}

.asset-enter-from,
.asset-leave-to {
  opacity: 0;
  transform: translateY(12px) scale(0.98);
}

.asset-leave-active {
  position: absolute;
}

/* Sticky bottom CTA */
.sticky-cta-enter-active,
.sticky-cta-leave-active {
  transition:
    opacity 0.3s ease,
    transform 0.3s cubic-bezier(0.16, 1, 0.3, 1);
}

.sticky-cta-enter-from,
.sticky-cta-leave-to {
  opacity: 0;
  transform: translateY(20px);
}

/* Hero & section decorative layers: transform-only, driven by CSS variables so
   pointer movement never triggers a Vue re-render. */
.parallax-layer {
  transform: translate3d(
    calc(var(--hero-x, 0) * var(--tx, 0px)),
    calc(var(--hero-y, 0) * var(--ty, 0px)),
    0
  );
  will-change: transform;
}

.floating-icon-tile {
  position: absolute;
  display: flex;
  height: 3.5rem;
  width: 3.5rem;
  align-items: center;
  justify-content: center;
  border-radius: 1.15rem;
  border: 1px solid rgba(255, 255, 255, 0.6);
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.52), rgba(255, 255, 255, 0.16));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.85),
    0 16px 36px -16px rgba(13, 148, 136, 0.32);
  animation: floating-icon-drift 9s ease-in-out infinite;
  will-change: transform;
}

.dark .floating-icon-tile {
  border-color: rgba(255, 255, 255, 0.12);
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.09), rgba(255, 255, 255, 0.025));
  box-shadow:
    inset 0 1px 0 rgba(255, 255, 255, 0.16),
    0 16px 36px -16px rgba(0, 0, 0, 0.7);
}

.floating-icon-aura {
  position: absolute;
  inset: -12px;
  z-index: -1;
  border-radius: 9999px;
  opacity: 0.65;
}

@keyframes floating-icon-drift {
  0%,
  100% {
    transform: translate3d(0, 0, 0) rotate(-3deg);
  }
  50% {
    transform: translate3d(0, -12px, 0) rotate(3deg);
  }
}

.hero-video-aura {
  background: conic-gradient(
    from 140deg,
    rgba(45, 212, 191, 0.55),
    rgba(56, 189, 248, 0.35),
    rgba(251, 191, 36, 0.4),
    rgba(129, 140, 248, 0.4),
    rgba(45, 212, 191, 0.55)
  );
  animation: hero-video-aura-spin 18s linear infinite;
}

@keyframes hero-video-aura-spin {
  to {
    transform: rotate(360deg);
  }
}

/* Final CTA motion (paused until the section enters the viewport) */
.cta-blob {
  animation: cta-blob-drift 14s ease-in-out infinite;
  animation-play-state: paused;
  will-change: transform, opacity;
}

.cta-live .cta-blob {
  animation-play-state: running;
}

.cta-blob-1 {
  animation-duration: 16s;
}

.cta-blob-2 {
  animation-duration: 19s;
  animation-delay: -6s;
}

.cta-blob-3 {
  animation-duration: 17s;
  animation-delay: -9s;
}

@keyframes cta-blob-drift {
  0%,
  100% {
    transform: translate3d(0, 0, 0) scale(1);
    opacity: 0.75;
  }
  33% {
    transform: translate3d(38px, -28px, 0) scale(1.18);
    opacity: 1;
  }
  66% {
    transform: translate3d(-26px, 24px, 0) scale(0.9);
    opacity: 0.65;
  }
}

.cta-particle {
  border-radius: 9999px;
  background: radial-gradient(
    circle,
    rgba(20, 184, 166, 0.95),
    rgba(56, 189, 248, 0.6) 45%,
    transparent 72%
  );
  box-shadow: 0 0 14px rgba(20, 184, 166, 0.5);
  animation: cta-particle-float 7s ease-in-out infinite;
  animation-play-state: paused;
  will-change: transform, opacity;
}

.dark .cta-particle {
  background: radial-gradient(
    circle,
    rgba(255, 255, 255, 0.95),
    rgba(45, 212, 191, 0.55) 45%,
    transparent 72%
  );
  box-shadow: 0 0 14px rgba(45, 212, 191, 0.45);
}

.cta-live .cta-particle {
  animation-play-state: running;
}

@keyframes cta-particle-float {
  0%,
  100% {
    transform: translate3d(0, 0, 0) scale(1);
    opacity: 0.35;
  }
  50% {
    transform: translate3d(0, -26px, 0) scale(1.4);
    opacity: 0.95;
  }
}

.cta-orb {
  border: 1px solid rgba(255, 255, 255, 0.6);
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.55), rgba(255, 255, 255, 0.2));
  box-shadow:
    0 16px 40px -14px rgba(13, 148, 136, 0.45),
    inset 0 1px 0 rgba(255, 255, 255, 0.85);
}

.dark .cta-orb {
  border-color: rgba(255, 255, 255, 0.14);
  background: linear-gradient(145deg, rgba(255, 255, 255, 0.09), rgba(255, 255, 255, 0.03));
  box-shadow:
    0 16px 40px -14px rgba(0, 0, 0, 0.75),
    inset 0 1px 0 rgba(255, 255, 255, 0.16);
}

@media (prefers-reduced-motion: reduce) {
  .video-reveal.reveal {
    opacity: 1;
    transform: none;
    transition: none;
  }

  .hero-orb-float,
  .hero-video-aura,
  .floating-icon-tile,
  .cta-blob,
  .cta-particle {
    animation: none;
  }

  .parallax-layer {
    transform: none;
  }

  .reveal {
    opacity: 1;
    transform: none;
    transition: none;
  }

  .asset-enter-active,
  .asset-leave-active,
  .asset-move,
  .demo-result-enter-active,
  .demo-result-leave-active,
  .sticky-cta-enter-active,
  .sticky-cta-leave-active {
    transition: none;
  }
}
</style>
