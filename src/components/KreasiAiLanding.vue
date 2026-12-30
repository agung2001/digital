<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, type Directive } from 'vue'
import AppIcon from './AppIcon.vue'
import AnimatedNumber from './AnimatedNumber.vue'
import VideoFacade from './VideoFacade.vue'
import TheSvgIcon from './TheSvgIcon.vue'
import Product from './Product.vue'
import ToolsMarquee from './ToolsMarquee.vue'
import { useMarketplace } from '@/composables/useMarketplace'
import { trackEvent } from '@/lib/analytics'
import type { Product as ProductModel } from '@/types'

const props = defineProps<{ product: ProductModel }>()

const PRICE = 'Rp399.000'
const ORIGINAL_PRICE = 'Rp1.793.000'
const SAVINGS = 'Rp1.394.000'
const DISCOUNT = '78%'

const checkoutUrl = computed(() => props.product.url)

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

const trackCta = () => {
  trackEvent('begin_checkout', {
    currency: 'IDR',
    items: [{ item_id: props.product.uuid, item_name: props.product.title }],
  })
}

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
const heroPointer = ref({ x: 0, y: 0, px: 0, py: 0, active: false })
let heroRaf = 0
let pendingHeroPointer: { x: number; y: number; px: number; py: number } | null = null

const commitHeroPointer = () => {
  heroRaf = 0
  if (!pendingHeroPointer) return
  heroPointer.value = { ...pendingHeroPointer, active: true }
  pendingHeroPointer = null
}

const handleHeroMove = (event: PointerEvent) => {
  if (event.pointerType === 'touch' || prefersReducedMotion()) return
  const el = heroRef.value
  if (!el) return
  const rect = el.getBoundingClientRect()
  if (rect.width === 0 || rect.height === 0) return
  const px = event.clientX - rect.left
  const py = event.clientY - rect.top
  const x = Math.max(-1, Math.min(1, (px / rect.width) * 2 - 1))
  const y = Math.max(-1, Math.min(1, (py / rect.height) * 2 - 1))
  pendingHeroPointer = { x, y, px, py }
  if (!heroRaf) heroRaf = requestAnimationFrame(commitHeroPointer)
}

const resetHeroPointer = () => {
  if (heroRaf) {
    cancelAnimationFrame(heroRaf)
    heroRaf = 0
  }
  pendingHeroPointer = null
  heroPointer.value = { x: 0, y: 0, px: 0, py: 0, active: false }
}

const parallaxStyle = (depthX: number, depthY: number) => ({
  transform: `translate3d(${(heroPointer.value.x * depthX).toFixed(2)}px, ${(
    heroPointer.value.y * depthY
  ).toFixed(2)}px, 0)`,
})

const spotlightStyle = computed(() => ({
  transform: `translate3d(${(heroPointer.value.px - 360).toFixed(1)}px, ${(
    heroPointer.value.py - 360
  ).toFixed(1)}px, 0)`,
  opacity: heroPointer.value.active ? 1 : 0,
}))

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
    if (binding.value) el.style.transitionDelay = `${binding.value}ms`
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            el.classList.add('reveal-visible')
            observer.unobserve(el)
          }
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' },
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

// Hanya tool yang benar-benar dipakai di kurikulum Kreasi AI.
const courseTools = ['chatgpt', 'gemini', 'claude', 'midjourney', 'obsidian', 'canva']

const statsItems = [
  {
    value: 5,
    suffix: '',
    label: 'Modul Inti',
    caption: 'Dari nol sampai prototyping',
    icon: 'book-open',
    tile: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
  },
  {
    value: 211,
    suffix: '',
    label: 'Materi & Topik',
    caption: 'Tersusun runtut di 5 modul',
    icon: 'cubes',
    tile: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
  },
  {
    value: 7500,
    suffix: '+',
    label: 'Prompt Siap Pakai',
    caption: 'Tinggal copas & edit',
    icon: 'bolt',
    tile: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
  },
  {
    value: 6000,
    suffix: '+',
    label: 'Aset Visual',
    caption: 'Contoh gambar high quality',
    icon: 'image',
    tile: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
  },
  {
    value: 23,
    suffix: '',
    label: 'Modul Aset',
    caption: 'Siap pakai, bukan cuma 1',
    icon: 'box-open',
    tile: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
  },
]

const pillars = [
  {
    icon: 'bolt',
    tag: 'Modul 0–1',
    title: 'Fondasi AI & Riset Model',
    desc: 'Pahami AI Asset, AI Recap 2025, Digital Media, sampai cara bandingin model pakai LMArena, Artificial Analysis, dan HuggingFace. Plus bedah profesi & studi kasus nyata.',
    tile: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
    badge: 'bg-teal-500/10 text-teal-700 dark:text-teal-300',
  },
  {
    icon: 'book-open',
    tag: 'Modul 2',
    title: 'Generasi Teks Lengkap',
    desc: 'Prompt Engineering dari dasar, teknik PET (CoT, Information Manipulation, Reverse Prompting), Prompting Framework, konten IG/X/YouTube, AI Chatbot, sampai AI Riset.',
    tile: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
    badge: 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300',
  },
  {
    icon: 'image',
    tag: 'Modul 3',
    title: 'Generasi Gambar Lengkap',
    desc: 'Text-to-Image, JSON Prompting, Image Reference, Img-to-Img, Img-to-Text, Image Merging, 3.000+ gambar dari 300+ art style, AI Avatar & Virtual Influencer, plus anti AI Slop.',
    tile: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    badge: 'bg-blue-500/10 text-blue-700 dark:text-blue-300',
  },
  {
    icon: 'cubes',
    tag: 'Modul 4',
    title: 'Prototyping AI',
    desc: 'Belajar AI Prototype Platform dan Google AI Studio buat nyetak prototipe produk atau layanan AI lo sendiri — dari ide jadi sesuatu yang bisa dicoba.',
    tile: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
    badge: 'bg-indigo-500/10 text-indigo-700 dark:text-indigo-300',
  },
  {
    icon: 'box-open',
    tag: 'The Vault',
    title: 'Brankas Prompt Sultan',
    desc: '7.500+ prompt siap copas dan 6.000+ contoh gambar high-quality. Kerja lo jadi 10x lebih cepet tanpa harus mulai dari nol tiap bikin konten.',
    tile: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
    badge: 'bg-violet-500/10 text-violet-700 dark:text-violet-300',
  },
  {
    icon: 'box',
    tag: '23 Modul Aset',
    title: 'Aset Tinggal Pakai',
    desc: 'Poster makanan/minuman/properti, 6 jenis logo AI, 392 AI Avatar, 240+ outfit fashion, 217 Pahlawan 3D Pixar, 150.000+ stock photo, 50.000+ font, 60.000+ template logo, 500+ template Canva, sampai 1.000+ artwork 8K.',
    tile: 'bg-amber-500/10 text-amber-600 dark:text-amber-400',
    badge: 'bg-amber-500/10 text-amber-700 dark:text-amber-300',
  },
]

const galleryImages = [
  {
    src: '/img/kreasi-ai/cover.webp',
    label: 'Cover Kreasi AI',
    caption: 'Satu ekosistem untuk teks, gambar, iklan, dan avatar AI.',
  },
  {
    src: '/img/kreasi-ai/benefits.webp',
    label: 'Apa yang Kamu Dapatkan',
    caption: 'Enam pilar utama: fondasi, teks, gambar, prototyping, vault, dan 23 modul aset.',
  },
  {
    src: '/img/kreasi-ai/value.webp',
    label: '23 Modul Aset Siap Pakai',
    caption: 'Poster, logo, avatar, fashion, sampai aset desain & template.',
  },
  {
    src: '/img/kreasi-ai/faq.webp',
    label: 'Jago Iklan & Branding',
    caption: 'Dari prompt jadi materi iklan dan branding yang siap dipakai.',
  },
]

const curriculumModules = [
  {
    id: 0,
    icon: 'bolt',
    title: 'Pengenalan Kreasi AI',
    subtitle: 'Fondasi AI, aset, tool custom & workspace',
    files: '7 materi',
    summary:
      'Mulai dari nol: pahami cara kerja AI sebagai aset produksi, kenali tool custom, dan siapkan workspace belajar kamu biar rapi sejak hari pertama.',
    topics: [
      'AI Asset',
      'Custom AI Tool',
      'Workspace Maka',
      'Obsidian Note',
      'Groupy.id',
      'Video & versi materi',
    ],
    accent: 'from-teal-500 to-cyan-500',
  },
  {
    id: 1,
    icon: 'search',
    title: 'Pengantar AI & Riset Model',
    subtitle: 'Lanskap AI 2025 sampai profesi & studi kasus',
    files: '12 materi',
    summary:
      'Baca arah industri AI, bandingkan model terbaik, dan lihat bagaimana profesi kreatif memanfaatkannya di studi kasus nyata.',
    topics: [
      'AI Recap 2025',
      'Digital Media',
      'LMArena',
      'Artificial Analysis',
      'HuggingFace',
      'Profesi AI',
      'Blueprint 10 Juta Pertama',
    ],
    accent: 'from-cyan-500 to-blue-500',
  },
  {
    id: 2,
    icon: 'book-open',
    title: 'Generasi Teks Lengkap',
    subtitle: 'Prompt engineering, konten sosial, chatbot & riset',
    files: '21 materi',
    summary:
      'Kuasai teknik menulis prompt yang terstruktur dan langsung pakai untuk konten Instagram, X, YouTube, chatbot, sampai riset.',
    topics: [
      'Prompt Engineering',
      'PET: Chain-of-Thought',
      'Information Manipulation',
      'Reverse Prompting',
      'Prompting Framework',
      'IG · X · YouTube',
      'AI Chatbot',
      'NotebookLM',
      'Recall.ai',
      'Prompt Bank 5.000+',
    ],
    accent: 'from-blue-500 to-indigo-500',
  },
  {
    id: 3,
    icon: 'image',
    title: 'Generasi Gambar Lengkap',
    subtitle: 'Dari T2I sampai AI Avatar & anti AI Slop',
    files: '169 materi',
    summary:
      'Eksplorasi 300+ art style dan alur lengkap bikin visual: dari text-to-image, referensi gambar, sampai avatar & virtual influencer yang konsisten.',
    topics: [
      'Text-to-Image',
      'Image Prompt & JSON',
      'Image Reference',
      'Image Merging',
      'Img-to-Img',
      'Img-to-Text',
      '300+ Art Style',
      '3D Pixar · LEGO',
      'Ads & Fashion',
      'Thumbnail',
      'AI Avatar',
      'Anti AI Slop',
    ],
    accent: 'from-indigo-500 to-violet-500',
  },
  {
    id: 4,
    icon: 'cubes',
    title: 'Intermediate: Prototyping AI',
    subtitle: 'Bikin prototipe produk AI pakai Google AI Studio',
    files: '2 materi',
    summary:
      'Naik level dari pemakai jadi pembuat: pelajari AI prototype platform dan Google AI Studio buat nyetak prototipe produk atau layanan AI lo sendiri.',
    topics: ['AI Prototype Platform', 'Google AI Studio', 'Validasi ide', 'Prototipe produk AI'],
    accent: 'from-violet-500 to-fuchsia-500',
  },
]

const openModuleId = ref<number | null>(0)
const toggleModule = (id: number) => {
  openModuleId.value = openModuleId.value === id ? null : id
}

const assetCategories = [
  'Semua',
  'Poster & Iklan',
  'Logo & Branding',
  'Avatar & Karakter',
  'Fashion',
  'Bundle & Tools',
] as const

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

const benefits = [
  {
    icon: 'users',
    title: 'Bimbingan intensif gue & tim',
    desc: 'Nggak paham materi? Tinggal tanya. Error pas praktek? Kita beresin bareng, bukan lo sendirian di depan layar.',
    tile: 'bg-teal-500/10 text-teal-600 dark:text-teal-400',
    span: 'sm:col-span-2',
  },
  {
    icon: 'bolt',
    title: 'Kawalan sampai jalan',
    desc: 'Lo bakal gue kawal sampai aset & konten AI pertama lo beneran jadi dan siap dipakai buat bisnis lo.',
    tile: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400',
    span: '',
  },
  {
    icon: 'bullhorn',
    title: 'Komunitas buat tanya & sharing',
    desc: 'Tempat nanya apa aja tanpa malu, sharing progress, dan dapet bantuan langsung dari sesama member.',
    tile: 'bg-blue-500/10 text-blue-600 dark:text-blue-400',
    span: '',
  },
  {
    icon: 'rotate-right',
    title: 'Update materi anti-basi',
    desc: 'Trik, tools, dan prompt terbaru terus di-update biar lo gak ketinggalan tren AI.',
    tile: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
    span: '',
  },
  {
    icon: 'box-open',
    title: 'Semua bahan tinggal pakai',
    desc: '7.500+ prompt, 6.000+ aset visual, dan 23 modul aset tinggal copas & edit — lo fokus eksekusi, bukan mulai dari nol.',
    tile: 'bg-violet-500/10 text-violet-600 dark:text-violet-400',
    span: '',
  },
]

const valueBreakdown = [
  { label: 'Modul 0 — Pengenalan Kreasi AI', value: 'Rp50.000' },
  { label: 'Modul 1 — Pengantar AI & Riset Model', value: 'Rp85.000' },
  { label: 'Modul 2 — Generasi Teks Lengkap', value: 'Rp150.000' },
  { label: 'Modul 3 — Generasi Gambar Lengkap', value: 'Rp150.000' },
  { label: 'Modul 4 — Intermediate: Prototyping AI', value: 'Rp50.000' },
  { label: '23 Modul Aset Siap Pakai', value: 'Rp1.308.000' },
]

const showBreakdown = ref(false)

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
/* Gallery lightbox                                                    */
/* ------------------------------------------------------------------ */

const lightboxIndex = ref<number | null>(null)
let priorOverflow = ''

const openLightbox = (index: number) => {
  if (lightboxIndex.value === null) priorOverflow = document.body.style.overflow
  lightboxIndex.value = index
  document.body.style.overflow = 'hidden'
}

const closeLightbox = () => {
  lightboxIndex.value = null
  document.body.style.overflow = priorOverflow
}

const stepLightbox = (delta: number) => {
  if (lightboxIndex.value === null) return
  const total = galleryImages.length
  lightboxIndex.value = (lightboxIndex.value + delta + total) % total
}

const currentLightboxImage = computed(() =>
  lightboxIndex.value === null ? null : (galleryImages[lightboxIndex.value] ?? null),
)

/* ------------------------------------------------------------------ */
/* Scroll progress, sticky CTA, in-view counters                       */
/* ------------------------------------------------------------------ */

const scrollProgress = ref(0)
const scrolledPastHero = ref(false)
const finalCtaInView = ref(false)
const stickyDismissed = ref(false)
const showStickyCta = computed(
  () => scrolledPastHero.value && !finalCtaInView.value && !stickyDismissed.value,
)

const statsRef = ref<HTMLElement | null>(null)
const statsVisible = ref(false)
const finalCtaRef = ref<HTMLElement | null>(null)

let scrollRaf = 0
let statsObserver: IntersectionObserver | null = null
let finalCtaObserver: IntersectionObserver | null = null

const updateScroll = () => {
  scrollRaf = 0
  const doc = document.documentElement
  const max = doc.scrollHeight - window.innerHeight
  scrollProgress.value = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0
  scrolledPastHero.value = window.scrollY > 640
}

const onScroll = () => {
  if (!scrollRaf) scrollRaf = requestAnimationFrame(updateScroll)
}

const handleKeydown = (event: KeyboardEvent) => {
  if (lightboxIndex.value === null) return
  if (event.key === 'Escape') {
    event.preventDefault()
    closeLightbox()
  } else if (event.key === 'ArrowRight') {
    event.preventDefault()
    stepLightbox(1)
  } else if (event.key === 'ArrowLeft') {
    event.preventDefault()
    stepLightbox(-1)
  }
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', handleKeydown)
  updateScroll()

  if (statsRef.value) {
    if (typeof IntersectionObserver === 'undefined') {
      statsVisible.value = true
    } else {
      statsObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            statsVisible.value = true
            statsObserver?.disconnect()
          }
        },
        { threshold: 0.25 },
      )
      statsObserver.observe(statsRef.value)
    }
  }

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
  window.removeEventListener('keydown', handleKeydown)
  if (scrollRaf) cancelAnimationFrame(scrollRaf)
  if (heroRaf) cancelAnimationFrame(heroRaf)
  statsObserver?.disconnect()
  finalCtaObserver?.disconnect()
  if (lightboxIndex.value !== null) document.body.style.overflow = priorOverflow
})
</script>

<template>
  <div id="kreasi-ai-landing" class="relative overflow-hidden">
    <!-- Scroll progress -->
    <div class="pointer-events-none fixed inset-x-0 top-0 z-[60] h-1" aria-hidden="true">
      <div
        class="h-full bg-gradient-to-r from-teal-400 via-cyan-500 to-blue-500 shadow-[0_0_12px_rgba(20,184,166,0.6)]"
        :style="{ width: `${scrollProgress}%` }"
      ></div>
    </div>

    <!-- ============================== HERO ============================== -->
    <section
      id="hero-kreasi"
      ref="heroRef"
      class="relative isolate flex min-h-[calc(100vh-2rem)] items-center overflow-hidden pb-20 pt-32 sm:pb-24 sm:pt-36"
      @pointermove="handleHeroMove"
      @pointerleave="resetHeroPointer"
    >
      <!-- Interactive glass background -->
      <div class="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <!-- Base tint -->
        <div
          class="absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_50%_36%,rgba(20,184,166,0.16),transparent_72%)] dark:bg-[radial-gradient(ellipse_75%_55%_at_50%_36%,rgba(20,184,166,0.2),transparent_72%)]"
        ></div>

        <!-- Aurora blobs with pointer parallax -->
        <div class="absolute -left-24 top-6 h-80 w-80" :style="parallaxStyle(30, 18)">
          <div
            class="h-full w-full animate-blob rounded-full bg-teal-500/25 blur-[100px] dark:bg-teal-500/20"
          ></div>
        </div>
        <div class="absolute -right-24 top-[16%] h-96 w-96" :style="parallaxStyle(-26, 14)">
          <div
            class="animation-delay-2000 h-full w-full animate-blob rounded-full bg-blue-500/20 blur-[110px] dark:bg-blue-500/20"
          ></div>
        </div>
        <div class="absolute -bottom-16 left-[22%] h-72 w-72" :style="parallaxStyle(20, -22)">
          <div
            class="animation-delay-4000 h-full w-full animate-blob rounded-full bg-amber-400/20 blur-[100px] dark:bg-amber-400/15"
          ></div>
        </div>

        <!-- Rotating conic glass vortex -->
        <div
          class="hero-vortex absolute left-1/2 top-1/2 h-[620px] w-[620px] rounded-full opacity-50 dark:opacity-70 sm:h-[840px] sm:w-[840px]"
        ></div>

        <!-- Fine grid overlay -->
        <div
          class="absolute inset-0 bg-[linear-gradient(to_right,rgba(20,184,166,0.10)_1px,transparent_1px),linear-gradient(to_bottom,rgba(20,184,166,0.10)_1px,transparent_1px)] bg-[size:56px_56px] [mask-image:radial-gradient(ellipse_75%_60%_at_50%_45%,#000_25%,transparent_78%)] dark:bg-[linear-gradient(to_right,rgba(255,255,255,0.08)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.08)_1px,transparent_1px)]"
        ></div>

        <!-- Pointer spotlight -->
        <div
          class="hero-spotlight absolute left-0 top-0 h-[720px] w-[720px] rounded-full blur-[80px] will-change-transform"
          :style="spotlightStyle"
        ></div>

        <!-- Orbit rings -->
        <svg
          class="absolute left-1/2 top-1/2 h-[560px] w-[560px] -translate-x-1/2 -translate-y-1/2 text-teal-500 opacity-80 sm:h-[740px] sm:w-[740px]"
          viewBox="0 0 760 760"
          fill="none"
        >
          <defs>
            <linearGradient
              id="hero-orbit-gradient"
              x1="120"
              y1="80"
              x2="640"
              y2="680"
              gradientUnits="userSpaceOnUse"
            >
              <stop stop-color="#2dd4bf" stop-opacity="0.75" />
              <stop offset="0.4" stop-color="#38bdf8" stop-opacity="0.5" />
              <stop offset="0.75" stop-color="#818cf8" stop-opacity="0.45" />
              <stop offset="1" stop-color="#fbbf24" stop-opacity="0.6" />
            </linearGradient>
          </defs>
          <circle cx="380" cy="380" r="340" stroke="currentColor" stroke-opacity="0.18" />
          <circle
            cx="380"
            cy="380"
            r="322"
            stroke="url(#hero-orbit-gradient)"
            stroke-width="1.3"
            stroke-dasharray="3 12"
            class="hero-ring-ccw"
          />
          <circle
            cx="380"
            cy="380"
            r="236"
            stroke="url(#hero-orbit-gradient)"
            stroke-width="1.4"
            stroke-dasharray="28 18"
            class="hero-ring-cw"
            opacity="0.85"
          />
          <circle cx="380" cy="380" r="150" stroke="currentColor" stroke-opacity="0.15" />
          <circle cx="380" cy="58" r="4" fill="#2dd4bf" opacity="0.85" />
          <circle cx="642" cy="520" r="3" fill="#fbbf24" opacity="0.75" />
          <circle cx="112" cy="540" r="3.5" fill="#38bdf8" opacity="0.75" />
        </svg>

        <!-- Floating glass panes -->
        <div
          class="absolute -left-16 top-[18%] hidden h-56 w-56 lg:block"
          :style="parallaxStyle(-20, -12)"
        >
          <div
            class="h-full w-full rotate-[16deg] rounded-[2.6rem] border border-white/50 bg-gradient-to-br from-white/45 via-white/10 to-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_30px_80px_-30px_rgba(13,148,136,0.35)] backdrop-blur-2xl dark:border-white/10 dark:from-white/10 dark:via-white/[0.02] dark:to-white/[0.06] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_30px_80px_-30px_rgba(0,0,0,0.8)]"
          ></div>
        </div>
        <div
          class="absolute -right-16 bottom-[10%] hidden h-64 w-64 lg:block"
          :style="parallaxStyle(24, 16)"
        >
          <div
            class="h-full w-full -rotate-[18deg] rounded-[2.8rem] border border-white/50 bg-gradient-to-tl from-white/40 via-white/10 to-white/25 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_30px_80px_-30px_rgba(13,148,136,0.35)] backdrop-blur-2xl dark:border-white/10 dark:from-white/[0.07] dark:via-white/[0.02] dark:to-white/[0.1] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_30px_80px_-30px_rgba(0,0,0,0.8)]"
          ></div>
        </div>

        <!-- Floating glass logo orbs (thesvg icons) -->
        <div
          v-for="tool in heroTools"
          :key="`orb-${tool.id}`"
          class="absolute hidden lg:block"
          :class="tool.position"
          :style="parallaxStyle(tool.depthX, tool.depthY)"
        >
          <div
            class="hero-orb-float relative flex h-[72px] w-[72px] items-center justify-center rounded-[1.6rem] border border-white/60 bg-white/35 shadow-[0_16px_40px_-12px_rgba(13,148,136,0.45),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-2xl dark:border-white/15 dark:bg-white/[0.07] dark:shadow-[0_16px_40px_-12px_rgba(0,0,0,0.75),inset_0_1px_0_rgba(255,255,255,0.16)] xl:h-20 xl:w-20"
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

      <!-- Foreground: glass panel with headline -->
      <div class="relative z-10 mx-auto w-full max-w-5xl px-4 sm:px-6">
        <div
          class="vault-card-animate relative mx-auto max-w-4xl overflow-hidden rounded-[2.25rem] border border-white/55 bg-white/35 px-5 py-10 text-center shadow-[0_30px_90px_-30px_rgba(13,148,136,0.35),inset_0_1px_0_0_rgba(255,255,255,0.85)] backdrop-blur-2xl dark:border-white/10 dark:bg-white/[0.055] dark:shadow-[0_30px_90px_-30px_rgba(0,0,0,0.8),inset_0_1px_0_0_rgba(255,255,255,0.12)] sm:rounded-[2.75rem] sm:px-10 sm:py-14"
        >
          <!-- Glass sheen -->
          <div
            class="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-white/90 to-transparent dark:via-white/30"
            aria-hidden="true"
          ></div>
          <div
            class="pointer-events-none absolute -top-24 left-1/2 h-48 w-3/4 -translate-x-1/2 rounded-full bg-white/50 blur-3xl dark:bg-white/10"
            aria-hidden="true"
          ></div>

          <div
            class="relative inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/45 px-3.5 py-1.5 text-[11px] font-semibold text-zinc-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.07] dark:text-zinc-200 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.12)] sm:text-xs"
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
            class="relative mx-auto mt-7 max-w-3xl text-balance text-4xl font-extrabold leading-[1.05] tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-6xl lg:text-7xl"
          >
            Jadi
            <span
              class="animate-gradient-shift bg-gradient-to-r from-teal-500 via-cyan-500 to-blue-500 bg-clip-text text-transparent"
              >AI Wizard</span
            ><br class="hidden sm:block" />
            yang
            <span
              class="animate-gradient-shift bg-gradient-to-r from-amber-500 via-orange-500 to-yellow-500 bg-clip-text text-transparent"
              >Panen Cuan</span
            >.
          </h1>

          <p
            class="relative mx-auto mt-5 max-w-xl text-base leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-lg"
          >
            Kuasai AI dari teks, gambar, iklan, sampai avatar — lewat 5 modul inti, 7.500+ prompt,
            dan 23 modul aset siap pakai. Diajarin sampai bisa.
          </p>

          <div
            class="relative mt-8 flex flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-center"
          >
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
            <a
              href="#kurikulum"
              class="inline-flex items-center justify-center gap-2 rounded-full border border-white/60 bg-white/45 px-6 py-3.5 text-sm font-medium text-zinc-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-teal-500/40 hover:bg-white/70 hover:text-teal-700 dark:border-white/10 dark:bg-white/[0.06] dark:text-zinc-200 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)] dark:hover:border-teal-400/40 dark:hover:bg-white/[0.1] dark:hover:text-teal-300"
              @click.prevent="scrollToId('kurikulum')"
            >
              <span>Intip Kurikulum</span>
              <AppIcon name="arrow-down" class="text-[11px]" />
            </a>
          </div>

          <!-- Offer strip -->
          <div
            class="relative mt-6 inline-flex max-w-full flex-wrap items-center justify-center gap-x-3 gap-y-1.5 rounded-2xl border border-white/55 bg-white/40 px-4 py-2.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.06] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
          >
            <span
              class="animate-gradient-shift bg-gradient-to-r from-teal-500 via-cyan-500 to-blue-500 bg-clip-text text-xl font-black tracking-tight text-transparent sm:text-2xl"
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
          <div class="relative mt-7 flex flex-wrap items-center justify-center gap-x-3 gap-y-2">
            <span
              class="text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-500 dark:text-zinc-400"
              >Tools di kelas</span
            >
            <div class="flex flex-wrap items-center justify-center gap-1.5">
              <span
                v-for="tool in heroTools"
                :key="`dock-${tool.id}`"
                class="group relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/60 bg-white/45 shadow-[inset_0_1px_0_rgba(255,255,255,0.8),0_6px_18px_-8px_rgba(13,148,136,0.35)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:scale-110 hover:border-teal-500/40 hover:shadow-lg dark:border-white/10 dark:bg-white/[0.06] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]"
                :title="tool.label"
              >
                <TheSvgIcon :name="tool.id" class="h-4 w-4" :class="tool.iconClass" />
                <span
                  class="pointer-events-none absolute -top-8 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-lg border border-white/15 bg-zinc-900/90 px-2 py-1 text-[10px] font-semibold text-white opacity-0 shadow-lg transition-all duration-200 group-hover:-translate-y-0.5 group-hover:opacity-100 dark:bg-zinc-800/95"
                >
                  {{ tool.label }}
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================== MARQUEE ============================== -->
    <section
      class="relative border-y border-zinc-200/60 bg-white/40 py-6 backdrop-blur-sm dark:border-zinc-800/60 dark:bg-zinc-900/30 sm:py-8"
      aria-label="Ekosistem dan tools AI yang digunakan"
    >
      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <ToolsMarquee :include="courseTools" />
      </div>
    </section>

    <!-- ============================== STATS ============================== -->
    <section class="relative py-14 sm:py-20">
      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <div ref="statsRef" class="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-5">
          <div
            v-for="(stat, index) in statsItems"
            :key="stat.label"
            v-reveal="index * 60"
            class="rounded-2xl border border-zinc-200/80 bg-white/70 p-4 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-teal-500/30 hover:shadow-lg hover:shadow-teal-500/10 dark:border-zinc-800/80 dark:bg-zinc-900/70 sm:p-5"
          >
            <span
              class="mb-3 flex h-9 w-9 items-center justify-center rounded-xl"
              :class="stat.tile"
            >
              <AppIcon :name="stat.icon" class="text-xs" />
            </span>
            <div
              class="text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl"
            >
              <AnimatedNumber v-if="statsVisible" :value="stat.value" :duration="1600" />
              <span v-else>0</span>
              <span class="text-teal-500">{{ stat.suffix }}</span>
            </div>
            <div class="mt-1 text-xs font-bold text-zinc-800 dark:text-zinc-200">
              {{ stat.label }}
            </div>
            <div
              class="mt-0.5 text-[10px] font-medium leading-snug text-zinc-500 dark:text-zinc-400"
            >
              {{ stat.caption }}
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================== PILLARS ============================== -->
    <section class="relative py-16 sm:py-24">
      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <div v-reveal class="mx-auto max-w-2xl text-center">
          <span
            class="inline-flex items-center gap-2 rounded-full border border-teal-500/20 bg-teal-500/5 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-teal-700 dark:border-teal-400/20 dark:text-teal-300"
          >
            <span class="h-1.5 w-1.5 rounded-full bg-teal-500"></span>
            Apa yang Kamu Dapatkan
          </span>
          <h2
            class="mt-4 text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl lg:text-4xl"
          >
            Satu kelas, semua senjata AI.
          </h2>
          <p class="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-base">
            Dari ngerti dasar AI, bikin teks &amp; visual, sampai punya aset yang tinggal pakai —
            semuanya ada dalam satu ekosistem.
          </p>
        </div>

        <div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
          <article
            v-for="(pillar, index) in pillars"
            :key="pillar.title"
            v-reveal="index * 70"
            class="group relative overflow-hidden rounded-2xl border border-zinc-200/80 bg-white/70 p-5 shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-teal-500/40 hover:shadow-xl hover:shadow-teal-500/10 dark:border-zinc-800/80 dark:bg-zinc-900/60 sm:p-6"
          >
            <div
              class="pointer-events-none absolute -right-6 -top-6 h-24 w-24 rounded-full bg-teal-500/10 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100"
              aria-hidden="true"
            ></div>
            <div class="flex items-center justify-between gap-3">
              <span
                class="flex h-11 w-11 items-center justify-center rounded-2xl"
                :class="pillar.tile"
              >
                <AppIcon :name="pillar.icon" class="text-base" />
              </span>
              <span
                class="rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest"
                :class="pillar.badge"
              >
                {{ pillar.tag }}
              </span>
            </div>
            <h3 class="mt-4 text-base font-bold text-zinc-900 dark:text-zinc-50 sm:text-lg">
              {{ pillar.title }}
            </h3>
            <p class="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              {{ pillar.desc }}
            </p>
          </article>
        </div>
      </div>
    </section>

    <!-- ============================== GALLERY ============================== -->
    <section class="relative pb-16 sm:pb-24">
      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <div v-reveal class="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2
              class="text-lg font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-xl"
            >
              Intip poster &amp; isi Kreasi AI
            </h2>
            <p class="mt-1 text-xs font-medium text-zinc-500 dark:text-zinc-400 sm:text-sm">
              Klik gambar buat lihat versi besarnya.
            </p>
          </div>
          <span
            class="inline-flex items-center gap-1.5 text-[11px] font-semibold text-teal-600 dark:text-teal-400"
          >
            <AppIcon name="search" class="text-[10px]" />
            Klik untuk zoom
          </span>
        </div>

        <div class="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          <button
            v-for="(image, index) in galleryImages"
            :key="image.src"
            v-reveal="index * 70"
            type="button"
            class="group relative block w-full cursor-zoom-in overflow-hidden rounded-2xl border border-zinc-200/80 bg-zinc-100 text-left shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-teal-500/50 hover:shadow-xl hover:shadow-teal-500/10 dark:border-zinc-800/80 dark:bg-zinc-900"
            :aria-label="`Lihat poster ${image.label}`"
            @click="openLightbox(index)"
          >
            <span class="block aspect-square overflow-hidden">
              <img
                :src="image.src"
                :alt="image.label"
                loading="lazy"
                decoding="async"
                class="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </span>
            <span
              class="pointer-events-none absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 bg-gradient-to-t from-zinc-950/85 via-zinc-950/35 to-transparent p-3 pt-10"
            >
              <span class="text-[11px] font-semibold leading-snug text-white sm:text-xs">
                {{ image.label }}
              </span>
              <span
                class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/25 bg-white/15 text-white opacity-0 backdrop-blur-md transition-opacity group-hover:opacity-100"
              >
                <AppIcon name="search" class="text-[10px]" />
              </span>
            </span>
          </button>
        </div>
      </div>
    </section>

    <!-- ============================== CURRICULUM ============================== -->
    <section
      id="kurikulum"
      class="relative scroll-mt-28 border-t border-zinc-200/50 py-16 dark:border-zinc-800/50 sm:py-24"
    >
      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <div v-reveal class="mx-auto max-w-2xl text-center">
          <span
            class="inline-flex items-center gap-2 rounded-full border border-teal-500/20 bg-teal-500/5 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-teal-700 dark:border-teal-400/20 dark:text-teal-300"
          >
            <span class="h-1.5 w-1.5 rounded-full bg-teal-500"></span>
            Kurikulum
          </span>
          <h2
            class="mt-4 text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl lg:text-4xl"
          >
            Dari nol sampai bisa bikin AI kerja buat kamu.
          </h2>
          <p class="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-base">
            Lima modul inti, 211 materi &amp; topik, disusun runtut biar lo tinggal ikut alurnya.
            Klik tiap modul buat lihat isinya.
          </p>
        </div>

        <div class="mx-auto mt-10 max-w-4xl space-y-3">
          <div
            v-for="(module, index) in curriculumModules"
            :key="module.id"
            v-reveal="index * 60"
            class="overflow-hidden rounded-2xl border backdrop-blur-xl transition-all duration-300"
            :class="
              openModuleId === module.id
                ? 'border-teal-500/40 bg-white/85 shadow-xl shadow-teal-500/10 dark:border-teal-400/30 dark:bg-zinc-900/80'
                : 'border-zinc-200/80 bg-white/60 hover:border-teal-500/30 dark:border-zinc-800/80 dark:bg-zinc-900/50'
            "
          >
            <button
              type="button"
              class="flex w-full cursor-pointer items-center gap-4 p-4 text-left sm:p-5"
              :aria-expanded="openModuleId === module.id"
              :aria-controls="`module-panel-${module.id}`"
              @click="toggleModule(module.id)"
            >
              <span
                class="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br text-sm font-black text-white shadow-lg sm:h-12 sm:w-12 sm:text-base"
                :class="module.accent"
              >
                0{{ module.id }}
              </span>
              <span class="min-w-0 flex-1">
                <span
                  class="block text-[10px] font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400"
                >
                  Modul {{ module.id }} · {{ module.files }}
                </span>
                <span
                  class="mt-0.5 block text-sm font-bold text-zinc-900 dark:text-zinc-50 sm:text-base"
                >
                  {{ module.title }}
                </span>
                <span class="mt-0.5 block text-xs font-medium text-zinc-500 dark:text-zinc-400">
                  {{ module.subtitle }}
                </span>
              </span>
              <span
                class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-zinc-200/70 bg-white/60 text-zinc-400 transition-all duration-300 dark:border-zinc-700/70 dark:bg-zinc-800/60"
                :class="
                  openModuleId === module.id ? 'rotate-180 border-teal-500/40 text-teal-500' : ''
                "
                aria-hidden="true"
              >
                <AppIcon name="chevron-down" class="text-[10px]" />
              </span>
            </button>

            <div
              :id="`module-panel-${module.id}`"
              class="grid transition-all duration-500 ease-out"
              :class="
                openModuleId === module.id
                  ? 'grid-rows-[1fr] opacity-100'
                  : 'grid-rows-[0fr] opacity-0'
              "
            >
              <div class="overflow-hidden">
                <div
                  class="border-t border-zinc-200/60 px-4 py-4 dark:border-zinc-800/60 sm:px-5 sm:pb-5"
                >
                  <p class="text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
                    {{ module.summary }}
                  </p>
                  <div class="mt-4 flex flex-wrap gap-2">
                    <span
                      v-for="topic in module.topics"
                      :key="topic"
                      class="inline-flex items-center gap-1.5 rounded-full border border-zinc-200/70 bg-zinc-50/70 px-2.5 py-1 text-[11px] font-medium text-zinc-700 dark:border-zinc-700/70 dark:bg-zinc-800/60 dark:text-zinc-300"
                    >
                      <span class="h-1 w-1 rounded-full bg-teal-500"></span>
                      {{ topic }}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================== ASSET VAULT ============================== -->
    <section
      id="aset"
      class="relative scroll-mt-28 border-t border-zinc-200/50 py-16 dark:border-zinc-800/50 sm:py-24"
    >
      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <div v-reveal class="mx-auto max-w-2xl text-center">
          <span
            class="inline-flex items-center gap-2 rounded-full border border-teal-500/20 bg-teal-500/5 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-teal-700 dark:border-teal-400/20 dark:text-teal-300"
          >
            <span class="h-1.5 w-1.5 rounded-full bg-teal-500"></span>
            The Vault · 23 Modul Aset
          </span>
          <h2
            class="mt-4 text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl lg:text-4xl"
          >
            23 modul aset, bukan cuma satu.
          </h2>
          <p class="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-base">
            Semua aset visual yang lo butuhin buat konten, iklan, dan branding — udah digenerate,
            tinggal copas &amp; edit. Ini modul aset yang sudah tersedia publik di katalog:
          </p>
        </div>

        <!-- Search -->
        <div v-reveal="60" class="mx-auto mt-8 max-w-xl">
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
              class="asset-search-input block w-full rounded-2xl bg-white/70 py-3 pl-11 pr-10 text-sm text-zinc-900 shadow-sm ring-1 ring-zinc-900/5 backdrop-blur-md hover:bg-white/80 focus:outline-none focus:ring-2 focus:ring-teal-500/50 dark:bg-zinc-800/80 dark:text-zinc-100 dark:ring-white/10 dark:hover:bg-zinc-800/90"
            />
            <button
              v-if="assetQuery"
              type="button"
              class="absolute inset-y-0 right-0 flex cursor-pointer items-center pr-4 text-zinc-400 transition-colors hover:text-zinc-600 dark:hover:text-zinc-200"
              aria-label="Hapus pencarian"
              @click="assetQuery = ''"
            >
              <AppIcon name="xmark" class="text-xs" />
            </button>
          </div>
        </div>

        <!-- Filters -->
        <div v-reveal="80" class="mt-4 flex flex-wrap items-center justify-center gap-2">
          <button
            v-for="category in assetCategories"
            :key="category"
            type="button"
            class="inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-all duration-300"
            :class="
              assetFilter === category
                ? 'border-transparent bg-gradient-to-r from-teal-500 to-cyan-600 text-white shadow-lg shadow-teal-500/25'
                : 'border-zinc-200/80 bg-white/70 text-zinc-600 hover:-translate-y-0.5 hover:border-teal-500/40 hover:text-teal-700 dark:border-zinc-800/80 dark:bg-zinc-900/60 dark:text-zinc-300 dark:hover:text-teal-300'
            "
            :aria-pressed="assetFilter === category"
            @click="assetFilter = category"
          >
            {{ category }}
            <span
              class="rounded-full px-1.5 py-0.5 text-[9px] font-bold"
              :class="
                assetFilter === category
                  ? 'bg-white/20 text-white'
                  : 'bg-zinc-200/70 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
              "
            >
              {{ countForCategory(category) }}
            </span>
          </button>
        </div>

        <div class="mt-3 text-center text-[11px] font-medium text-zinc-400 dark:text-zinc-500">
          Menampilkan {{ filteredAssets.length }} dari {{ publicAssets.length }} produk aset publik
          · {{ publicAssets.length }} dari 23 modul aset sudah public
        </div>

        <!-- Asset products grid (public marketplace products only) -->
        <TransitionGroup
          v-if="filteredAssets.length"
          name="asset"
          tag="div"
          class="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 xl:grid-cols-4"
        >
          <div v-for="item in filteredAssets" :key="item.product.uuid" class="relative h-full">
            <div
              class="pointer-events-none absolute -top-2.5 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/60 bg-white/90 px-2.5 py-0.5 text-[9px] font-bold uppercase tracking-widest text-zinc-600 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-zinc-900/90 dark:text-zinc-300"
            >
              {{ item.category }}
            </div>
            <Product :product="item.product" :is-featured="item.product.featured" />
          </div>
        </TransitionGroup>

        <div
          v-else
          class="mt-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300/70 bg-white/50 px-6 py-12 text-center dark:border-zinc-700/70 dark:bg-zinc-900/40"
        >
          <AppIcon
            :name="normalizedAssetQuery ? 'search' : 'box-open'"
            class="text-2xl text-zinc-300 dark:text-zinc-600"
          />
          <p class="mt-3 text-sm font-semibold text-zinc-600 dark:text-zinc-300">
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
      </div>
    </section>

    <!-- ============================== BENEFITS ============================== -->
    <section
      id="diajarin"
      class="relative scroll-mt-28 border-t border-zinc-200/50 py-16 dark:border-zinc-800/50 sm:py-24"
    >
      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <div v-reveal class="mx-auto max-w-2xl text-center">
          <span
            class="inline-flex items-center gap-2 rounded-full border border-teal-500/20 bg-teal-500/5 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-teal-700 dark:border-teal-400/20 dark:text-teal-300"
          >
            <span class="h-1.5 w-1.5 rounded-full bg-teal-500"></span>
            Garansi Anti-Bingung
          </span>
          <h2
            class="mt-4 text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl lg:text-4xl"
          >
            Bukan cuma jualan rekaman. Lo diajarin sampai bisa.
          </h2>
          <p class="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-base">
            Bosen beli kursus yang cuma dapet video lalu ditinggal pas stuck? Di sini lo punya tim,
            komunitas, dan update materi yang jalan terus.
          </p>
        </div>

        <div class="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 sm:gap-5">
          <article
            v-for="(benefit, index) in benefits"
            :key="benefit.title"
            v-reveal="index * 70"
            class="group relative overflow-hidden rounded-2xl border border-zinc-200/80 bg-white/70 p-5 shadow-sm backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-teal-500/40 hover:shadow-xl hover:shadow-teal-500/10 dark:border-zinc-800/80 dark:bg-zinc-900/60 sm:p-6"
            :class="benefit.span"
          >
            <span
              class="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110"
              :class="benefit.tile"
            >
              <AppIcon :name="benefit.icon" class="text-base" />
            </span>
            <h3 class="text-base font-bold text-zinc-900 dark:text-zinc-50 sm:text-lg">
              {{ benefit.title }}
            </h3>
            <p class="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              {{ benefit.desc }}
            </p>
          </article>
        </div>
      </div>
    </section>

    <!-- ============================== INSTRUCTOR ============================== -->
    <section id="mentor" class="relative scroll-mt-28 pb-16 sm:pb-24">
      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <div
          class="grid items-center gap-8 rounded-3xl border border-zinc-200/70 bg-white/50 p-5 backdrop-blur-xl dark:border-zinc-800/70 dark:bg-zinc-900/40 sm:p-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-10"
        >
          <div v-reveal>
            <span
              class="inline-flex items-center gap-2 rounded-full border border-teal-500/20 bg-teal-500/5 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-teal-700 dark:border-teal-400/20 dark:text-teal-300"
            >
              <span class="h-1.5 w-1.5 rounded-full bg-teal-500"></span>
              Kenalan Dulu
            </span>
            <div class="mt-5 flex items-center gap-4">
              <div
                class="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl ring-2 ring-teal-500/30 ring-offset-2 ring-offset-zinc-50 dark:ring-offset-zinc-950 sm:h-20 sm:w-20"
              >
                <img
                  src="/img/avatar.webp"
                  alt="Agung Sundoro"
                  width="160"
                  height="160"
                  loading="lazy"
                  decoding="async"
                  class="h-full w-full object-cover"
                />
              </div>
              <div>
                <h2
                  class="text-xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-2xl"
                >
                  Agung Sundoro
                </h2>
                <p class="mt-0.5 text-xs font-semibold text-teal-600 dark:text-teal-400 sm:text-sm">
                  Software Engineer · Digital Product Maker
                </p>
              </div>
            </div>

            <div class="mt-5 space-y-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300">
              <p>
                Halo, gue Agung Sundoro. Gue bukan tipe “guru” yang hobi jualan motivasi doang.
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

            <div class="mt-5 flex flex-wrap gap-2">
              <span
                class="rounded-full border border-zinc-200/70 bg-white/70 px-3 py-1 text-[11px] font-semibold text-zinc-600 dark:border-zinc-700/70 dark:bg-zinc-800/60 dark:text-zinc-300"
                >Software Engineer</span
              >
              <span
                class="rounded-full border border-zinc-200/70 bg-white/70 px-3 py-1 text-[11px] font-semibold text-zinc-600 dark:border-zinc-700/70 dark:bg-zinc-800/60 dark:text-zinc-300"
                >AI Enthusiast</span
              >
              <span
                class="rounded-full border border-zinc-200/70 bg-white/70 px-3 py-1 text-[11px] font-semibold text-zinc-600 dark:border-zinc-700/70 dark:bg-zinc-800/60 dark:text-zinc-300"
                >Digital Product Maker</span
              >
            </div>
          </div>

          <div v-reveal="120">
            <VideoFacade
              video-id="QE5n0kBbxos"
              title="Kenalan sama Agung Sundoro"
              eyebrow="Perkenalan"
            />
          </div>
        </div>
      </div>
    </section>

    <!-- ============================== PRICING ============================== -->
    <section
      id="harga"
      class="relative scroll-mt-28 border-t border-zinc-200/50 py-16 dark:border-zinc-800/50 sm:py-24"
    >
      <div
        class="pointer-events-none absolute top-10 left-1/2 -z-10 h-72 w-[520px] -translate-x-1/2 rounded-full bg-teal-500/10 blur-[120px]"
        aria-hidden="true"
      ></div>
      <div class="mx-auto max-w-6xl px-4 sm:px-6">
        <div class="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-14">
          <div v-reveal>
            <span
              class="inline-flex items-center gap-2 rounded-full border border-amber-500/25 bg-amber-500/10 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-amber-700 dark:border-amber-400/25 dark:text-amber-300"
            >
              <span class="h-1.5 w-1.5 rounded-full bg-amber-500"></span>
              Penawaran Spesial
            </span>
            <h2
              class="mt-4 text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl lg:text-4xl"
            >
              Semua ini, sekali bayar. Akses selamanya.
            </h2>
            <p class="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-base">
              Lo gak perlu beli satu-satu. Satu akses Kreasi AI udah termasuk kurikulum inti,
              brankas prompt, dan 23 modul aset yang siap lo pakai kapan aja.
            </p>

            <div class="mt-6 grid gap-3 sm:grid-cols-2">
              <div
                class="flex items-start gap-2.5 rounded-2xl border border-zinc-200/70 bg-white/60 p-3.5 text-sm text-zinc-700 backdrop-blur-md dark:border-zinc-800/70 dark:bg-zinc-900/50 dark:text-zinc-300"
              >
                <AppIcon name="circle-check" class="mt-0.5 text-sm text-teal-500" />
                <span>5 modul inti · 211 materi &amp; topik</span>
              </div>
              <div
                class="flex items-start gap-2.5 rounded-2xl border border-zinc-200/70 bg-white/60 p-3.5 text-sm text-zinc-700 backdrop-blur-md dark:border-zinc-800/70 dark:bg-zinc-900/50 dark:text-zinc-300"
              >
                <AppIcon name="circle-check" class="mt-0.5 text-sm text-teal-500" />
                <span>7.500+ prompt &amp; 6.000+ aset visual</span>
              </div>
              <div
                class="flex items-start gap-2.5 rounded-2xl border border-zinc-200/70 bg-white/60 p-3.5 text-sm text-zinc-700 backdrop-blur-md dark:border-zinc-800/70 dark:bg-zinc-900/50 dark:text-zinc-300"
              >
                <AppIcon name="circle-check" class="mt-0.5 text-sm text-teal-500" />
                <span>23 modul aset siap pakai</span>
              </div>
              <div
                class="flex items-start gap-2.5 rounded-2xl border border-zinc-200/70 bg-white/60 p-3.5 text-sm text-zinc-700 backdrop-blur-md dark:border-zinc-800/70 dark:bg-zinc-900/50 dark:text-zinc-300"
              >
                <AppIcon name="circle-check" class="mt-0.5 text-sm text-teal-500" />
                <span>Update materi &amp; bimbingan komunitas</span>
              </div>
            </div>

            <p class="mt-5 text-xs font-medium leading-relaxed text-zinc-500 dark:text-zinc-400">
              Harga spesial ini bisa berubah sewaktu-waktu seiring bertambahnya modul baru di
              ekosistem Kreasi AI.
            </p>
          </div>

          <!-- Pricing card -->
          <div v-reveal="120" class="relative">
            <div
              class="pointer-events-none absolute -inset-3 -z-10 rounded-[2rem] bg-gradient-to-tr from-teal-500/25 via-cyan-500/15 to-amber-500/15 blur-2xl"
              aria-hidden="true"
            ></div>
            <div
              class="relative overflow-hidden rounded-3xl border border-white/60 bg-white/80 p-5 shadow-2xl shadow-zinc-900/10 backdrop-blur-xl dark:border-white/10 dark:bg-zinc-900/80 dark:shadow-black/50 sm:p-7"
            >
              <div
                class="absolute right-0 top-0 rounded-bl-2xl bg-gradient-to-r from-amber-500 to-orange-500 px-4 py-1.5 text-[10px] font-bold uppercase tracking-widest text-white shadow-lg"
              >
                Hemat {{ DISCOUNT }}
              </div>

              <div
                class="text-[11px] font-bold uppercase tracking-widest text-teal-600 dark:text-teal-400"
              >
                Kreasi AI — Akses Lengkap
              </div>
              <div class="mt-3 flex items-baseline gap-2">
                <span class="text-sm text-zinc-400 line-through dark:text-zinc-500">{{
                  ORIGINAL_PRICE
                }}</span>
                <span
                  class="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300"
                  >Hemat {{ SAVINGS }}</span
                >
              </div>
              <div
                class="animate-gradient-shift mt-1 bg-gradient-to-r from-teal-500 via-cyan-500 to-blue-500 bg-clip-text text-4xl font-black tracking-tight text-transparent sm:text-5xl"
              >
                {{ PRICE }}
              </div>
              <p class="mt-1 text-xs font-medium text-zinc-500 dark:text-zinc-400">
                Sekali bayar · akses selamanya · update materi
              </p>

              <div class="mt-5">
                <div
                  class="mb-1.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-widest text-zinc-400 dark:text-zinc-500"
                >
                  <span>Total nilai {{ ORIGINAL_PRICE }}</span>
                  <span class="text-amber-600 dark:text-amber-400">Hemat {{ DISCOUNT }}</span>
                </div>
                <div
                  class="h-2 w-full overflow-hidden rounded-full bg-zinc-200/70 dark:bg-zinc-800"
                >
                  <div
                    class="h-full w-[78%] rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500"
                  ></div>
                </div>
              </div>

              <a
                :href="checkoutUrl"
                target="_blank"
                rel="noopener noreferrer"
                class="group mt-6 flex w-full items-center justify-center gap-2.5 rounded-2xl bg-gradient-to-r from-teal-500 via-teal-600 to-cyan-600 px-6 py-4 text-sm font-semibold text-white shadow-lg shadow-teal-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:from-teal-400 hover:via-teal-500 hover:to-cyan-500 hover:shadow-teal-500/40 active:translate-y-0 sm:text-base"
                @click="trackCta"
              >
                <AppIcon name="bag-shopping" class="text-sm" />
                <span>Ambil Kreasi AI Sekarang</span>
                <AppIcon
                  name="arrow-left"
                  class="rotate-180 text-xs transition-transform group-hover:translate-x-0.5"
                />
              </a>
              <p
                class="mt-2.5 text-center text-[11px] font-medium text-zinc-500 dark:text-zinc-400"
              >
                Akses instan setelah pembayaran · Pembayaran aman via Lynk.id
              </p>

              <button
                type="button"
                class="mt-4 flex w-full cursor-pointer items-center justify-between rounded-xl border border-zinc-200/70 bg-white/60 px-3.5 py-2.5 text-left text-xs font-semibold text-zinc-700 transition-colors hover:border-teal-500/30 hover:text-teal-700 dark:border-zinc-800/70 dark:bg-zinc-900/50 dark:text-zinc-300 dark:hover:text-teal-300"
                :aria-expanded="showBreakdown"
                aria-controls="value-breakdown"
                @click="showBreakdown = !showBreakdown"
              >
                <span>Lihat rincian nilai {{ ORIGINAL_PRICE }}</span>
                <AppIcon
                  name="chevron-down"
                  class="text-[10px] transition-transform duration-300"
                  :class="showBreakdown ? 'rotate-180 text-teal-500' : ''"
                />
              </button>

              <div
                id="value-breakdown"
                class="grid transition-all duration-500 ease-out"
                :class="showBreakdown ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'"
              >
                <div class="overflow-hidden">
                  <div
                    class="mt-3 space-y-1.5 rounded-xl border border-zinc-200/60 bg-zinc-50/60 p-3 dark:border-zinc-800/60 dark:bg-zinc-800/30"
                  >
                    <div
                      v-for="row in valueBreakdown"
                      :key="row.label"
                      class="flex items-baseline justify-between gap-3 text-[11px]"
                    >
                      <span class="text-zinc-600 dark:text-zinc-300">{{ row.label }}</span>
                      <span class="shrink-0 font-semibold text-zinc-800 dark:text-zinc-100">{{
                        row.value
                      }}</span>
                    </div>
                    <div
                      class="flex items-baseline justify-between gap-3 border-t border-zinc-200/70 pt-2 text-xs font-bold dark:border-zinc-700/70"
                    >
                      <span class="text-zinc-900 dark:text-zinc-50">Total Nilai</span>
                      <span class="text-zinc-900 dark:text-zinc-50">{{ ORIGINAL_PRICE }}</span>
                    </div>
                    <div class="flex items-baseline justify-between gap-3 text-xs font-bold">
                      <span class="text-teal-600 dark:text-teal-400">Harga Spesial</span>
                      <span class="text-teal-600 dark:text-teal-400">{{ PRICE }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ============================== FAQ ============================== -->
    <section
      id="faq"
      class="relative scroll-mt-28 border-t border-zinc-200/50 py-16 dark:border-zinc-800/50 sm:py-24"
    >
      <div class="mx-auto max-w-3xl px-4 sm:px-6">
        <div v-reveal class="mx-auto max-w-2xl text-center">
          <span
            class="inline-flex items-center gap-2 rounded-full border border-teal-500/20 bg-teal-500/5 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-teal-700 dark:border-teal-400/20 dark:text-teal-300"
          >
            <span class="h-1.5 w-1.5 rounded-full bg-teal-500"></span>
            FAQ
          </span>
          <h2
            class="mt-4 text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl lg:text-4xl"
          >
            Pertanyaan yang sering ditanyain.
          </h2>
        </div>

        <div class="mt-9 space-y-3">
          <div
            v-for="(item, index) in faqItems"
            :key="item.q"
            v-reveal="index * 50"
            class="overflow-hidden rounded-2xl border backdrop-blur-xl transition-all duration-300"
            :class="
              openFaq === index
                ? 'border-teal-500/40 bg-white/85 shadow-lg shadow-teal-500/10 dark:border-teal-400/30 dark:bg-zinc-900/80'
                : 'border-zinc-200/80 bg-white/60 hover:border-teal-500/30 dark:border-zinc-800/80 dark:bg-zinc-900/50'
            "
          >
            <button
              type="button"
              class="flex w-full cursor-pointer items-center justify-between gap-4 p-4 text-left text-sm font-bold text-zinc-900 dark:text-zinc-50 sm:p-5 sm:text-base"
              :aria-expanded="openFaq === index"
              :aria-controls="`faq-panel-${index}`"
              @click="toggleFaq(index)"
            >
              <span>{{ item.q }}</span>
              <span
                class="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-zinc-200/70 bg-white/60 text-zinc-400 transition-all duration-300 dark:border-zinc-700/70 dark:bg-zinc-800/60"
                :class="openFaq === index ? 'rotate-180 border-teal-500/40 text-teal-500' : ''"
                aria-hidden="true"
              >
                <AppIcon name="chevron-down" class="text-[10px]" />
              </span>
            </button>
            <div
              :id="`faq-panel-${index}`"
              class="grid transition-all duration-500 ease-out"
              :class="
                openFaq === index ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              "
            >
              <div class="overflow-hidden">
                <p
                  class="border-t border-zinc-200/60 px-4 py-4 text-sm leading-relaxed text-zinc-600 dark:border-zinc-800/60 dark:text-zinc-300 sm:px-5 sm:pb-5"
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
    <section ref="finalCtaRef" class="relative pb-20 pt-4 sm:pb-28">
      <div class="mx-auto max-w-5xl px-4 sm:px-6">
        <div
          v-reveal
          class="relative overflow-hidden rounded-3xl border border-teal-500/25 bg-gradient-to-br from-teal-500/15 via-cyan-500/5 to-blue-500/10 px-5 py-12 text-center shadow-2xl shadow-teal-500/10 backdrop-blur-xl dark:border-teal-400/20 sm:px-10 sm:py-16"
        >
          <div
            class="pointer-events-none absolute -left-10 -top-10 h-48 w-48 rounded-full bg-teal-500/20 blur-3xl"
            aria-hidden="true"
          ></div>
          <div
            class="pointer-events-none absolute -bottom-12 -right-8 h-52 w-52 rounded-full bg-blue-500/20 blur-3xl"
            aria-hidden="true"
          ></div>

          <span
            class="relative inline-flex items-center gap-2 rounded-full border border-teal-500/25 bg-white/70 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-widest text-teal-700 backdrop-blur-md dark:border-teal-400/25 dark:bg-zinc-900/70 dark:text-teal-300"
          >
            <span class="h-1.5 w-1.5 animate-pulse rounded-full bg-teal-500"></span>
            Siap Jadi AI Wizard?
          </span>
          <h2
            class="relative mx-auto mt-4 max-w-2xl text-2xl font-extrabold tracking-tight text-zinc-900 dark:text-zinc-50 sm:text-3xl lg:text-4xl"
          >
            Jangan tunda sampai kompetitor lo duluan paham AI.
          </h2>
          <p
            class="relative mx-auto mt-3 max-w-xl text-sm leading-relaxed text-zinc-600 dark:text-zinc-300 sm:text-base"
          >
            Sikat semua kelas AI, 23 modul aset, dan 7.500+ prompt siap pakai sekarang juga. Sekali
            bayar, akses selamanya, diajarin sampai bisa.
          </p>

          <div class="relative mt-7 flex flex-col items-center gap-1.5">
            <div class="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <span class="text-sm font-medium text-zinc-400 line-through dark:text-zinc-500">{{
                ORIGINAL_PRICE
              }}</span>
              <span
                class="animate-gradient-shift bg-gradient-to-r from-teal-500 via-cyan-500 to-blue-500 bg-clip-text text-4xl font-black tracking-tight text-transparent sm:text-5xl"
                >{{ PRICE }}</span
              >
              <span
                class="rounded-full bg-amber-500/15 px-2.5 py-1 text-[11px] font-bold text-amber-700 dark:text-amber-300"
                >Hemat {{ DISCOUNT }}</span
              >
            </div>
            <span class="text-[11px] font-medium text-zinc-500 dark:text-zinc-400"
              >Total nilai {{ ORIGINAL_PRICE }} · Kamu hemat {{ SAVINGS }}</span
            >
          </div>

          <div class="relative mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              :href="checkoutUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="group inline-flex items-center justify-center gap-2.5 rounded-full bg-gradient-to-r from-teal-500 via-teal-600 to-cyan-600 px-7 py-4 text-sm font-semibold text-white shadow-lg shadow-teal-500/25 transition-all duration-300 hover:-translate-y-0.5 hover:from-teal-400 hover:via-teal-500 hover:to-cyan-500 hover:shadow-teal-500/40 active:translate-y-0 sm:text-base"
              @click="trackCta"
            >
              <AppIcon name="bag-shopping" class="text-sm" />
              <span>Ambil Kreasi AI Sekarang</span>
              <AppIcon
                name="arrow-left"
                class="rotate-180 text-xs transition-transform group-hover:translate-x-0.5"
              />
            </a>
            <button
              type="button"
              class="inline-flex cursor-pointer items-center gap-2 rounded-full border border-zinc-200/80 bg-white/70 px-5 py-3.5 text-sm font-medium text-zinc-700 backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-white dark:border-zinc-700/80 dark:bg-zinc-900/60 dark:text-zinc-200 dark:hover:bg-zinc-900"
              @click="scrollToId('kurikulum')"
            >
              <span>Lihat Kurikulum Lagi</span>
            </button>
          </div>

          <div
            class="relative mt-6 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs text-zinc-600 dark:text-zinc-300"
          >
            <span class="inline-flex items-center gap-1.5">
              <AppIcon name="circle-check" class="text-xs text-teal-500" />
              Akses selamanya
            </span>
            <span class="inline-flex items-center gap-1.5">
              <AppIcon name="circle-check" class="text-xs text-teal-500" />
              Update materi anti-basi
            </span>
            <span class="inline-flex items-center gap-1.5">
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
        class="fixed inset-x-3 bottom-4 z-40 mx-auto flex max-w-2xl items-center justify-between gap-3 rounded-2xl border border-teal-500/25 bg-white/90 px-4 py-3 shadow-2xl shadow-teal-900/15 backdrop-blur-xl dark:border-teal-400/20 dark:bg-zinc-900/90 sm:bottom-5 sm:px-5"
      >
        <button
          type="button"
          class="absolute -right-2 -top-2 flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-500 shadow-md transition-colors hover:text-zinc-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-100"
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

    <!-- ============================== LIGHTBOX ============================== -->
    <Teleport to="body">
      <Transition name="lightbox">
        <div
          v-if="currentLightboxImage"
          class="fixed inset-0 z-[110] flex items-center justify-center bg-zinc-950/85 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Galeri poster Kreasi AI"
          @click.self="closeLightbox"
        >
          <button
            type="button"
            class="absolute right-4 top-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-6 sm:top-6"
            aria-label="Tutup galeri"
            @click="closeLightbox"
          >
            <AppIcon name="xmark" class="text-sm" />
          </button>

          <button
            type="button"
            class="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 sm:left-6 sm:h-12 sm:w-12"
            aria-label="Poster sebelumnya"
            @click="stepLightbox(-1)"
          >
            <AppIcon name="chevron-right" class="rotate-180 text-sm" />
          </button>
          <button
            type="button"
            class="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20 sm:right-6 sm:h-12 sm:w-12"
            aria-label="Poster berikutnya"
            @click="stepLightbox(1)"
          >
            <AppIcon name="chevron-right" class="text-sm" />
          </button>

          <figure class="flex max-h-full max-w-3xl flex-col items-center gap-3">
            <img
              :src="currentLightboxImage.src"
              :alt="currentLightboxImage.label"
              class="max-h-[72vh] w-auto max-w-full rounded-2xl border border-white/15 shadow-2xl"
            />
            <figcaption class="text-center">
              <div class="text-sm font-bold text-white">{{ currentLightboxImage.label }}</div>
              <div class="mt-1 text-xs text-zinc-300">{{ currentLightboxImage.caption }}</div>
              <div class="mt-1.5 text-[10px] font-semibold uppercase tracking-widest text-zinc-400">
                {{ (lightboxIndex ?? 0) + 1 }} / {{ galleryImages.length }}
              </div>
            </figcaption>
          </figure>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<style scoped>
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

.reveal {
  opacity: 0;
  transform: translateY(24px);
  transition:
    opacity 0.7s cubic-bezier(0.16, 1, 0.3, 1),
    transform 0.7s cubic-bezier(0.16, 1, 0.3, 1);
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

/* Lightbox */
.lightbox-enter-active,
.lightbox-leave-active {
  transition: opacity 0.25s ease;
}

.lightbox-enter-active figure,
.lightbox-leave-active figure {
  transition: transform 0.25s ease;
}

.lightbox-enter-from,
.lightbox-leave-to {
  opacity: 0;
}

.lightbox-enter-from figure,
.lightbox-leave-to figure {
  transform: scale(0.96);
}

.hero-spotlight {
  background: radial-gradient(
    circle,
    rgba(45, 212, 191, 0.28) 0%,
    rgba(56, 189, 248, 0.12) 35%,
    transparent 68%
  );
  transition: opacity 0.5s ease;
}

.hero-vortex {
  background: conic-gradient(
    from 0deg at 50% 50%,
    transparent 0deg,
    rgba(20, 184, 166, 0.38) 52deg,
    transparent 108deg,
    rgba(56, 189, 248, 0.32) 168deg,
    transparent 224deg,
    rgba(251, 191, 36, 0.26) 288deg,
    transparent 348deg
  );
  -webkit-mask-image: radial-gradient(circle, transparent 44%, black 58%, transparent 86%);
  mask-image: radial-gradient(circle, transparent 44%, black 58%, transparent 86%);
  animation: hero-vortex-spin 34s linear infinite;
}

@keyframes hero-vortex-spin {
  from {
    transform: translate(-50%, -50%) rotate(0deg);
  }
  to {
    transform: translate(-50%, -50%) rotate(360deg);
  }
}

@keyframes hero-ring-spin {
  to {
    transform: rotate(360deg);
  }
}

.hero-ring-cw,
.hero-ring-ccw {
  transform-box: fill-box;
  transform-origin: center;
}

.hero-ring-cw {
  animation: hero-ring-spin 42s linear infinite;
}

.hero-ring-ccw {
  animation: hero-ring-spin 28s linear infinite reverse;
}

@keyframes hero-orb-float {
  0%,
  100% {
    transform: translate3d(0, 0, 0) rotate(-4deg);
  }
  50% {
    transform: translate3d(0, -14px, 0) rotate(4deg);
  }
}

.hero-orb-float {
  animation: hero-orb-float 9s ease-in-out infinite;
  will-change: transform;
}

@media (prefers-reduced-motion: reduce) {
  .hero-vortex,
  .hero-ring-cw,
  .hero-ring-ccw,
  .hero-orb-float {
    animation: none;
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
  .sticky-cta-leave-active,
  .lightbox-enter-active,
  .lightbox-leave-active {
    transition: none;
  }
}
</style>
