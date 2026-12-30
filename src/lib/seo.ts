import type { Product } from '@/types'
import { isHardcodedProduct } from '@/lib/productLinks'
import { productCheckoutUrl } from '@/lib/checkout'
import { parseProductPath, productPath, resolveProductBySlug } from '@/lib/productRoute'
import { KREASI_AI_FAQ, KREASI_AI_META, KREASI_AI_PRICING } from '@/lib/kreasiAi'

export const SITE_URL = 'https://digital.agungsundoro.com'
export const SITE_NAME = 'Agung Sundoro Digital'
export const DEFAULT_OG_IMAGE = `${SITE_URL}/img/og-image.jpg`

export const HOME_TITLE = 'Agung Sundoro Digital | Kelas & Aset Digital Premium'
export const HOME_DESCRIPTION =
  'Belajar ternak aset digital, bangun AI agent mandiri, dan kuasai strategi ngonten & marketing bisnis Anda dengan AI.'

export interface SeoData {
  title: string
  description: string
  robots: string
  /** Canonical path on this site. `undefined` omits the canonical link (e.g. 404). */
  path?: string
  image: string
  imageAlt: string
  ogType: 'website' | 'product'
  jsonLd: Record<string, unknown>[]
}

export const canonicalUrl = (path: string): string => {
  if (!path || path === '/') return `${SITE_URL}/`
  const normalized = path.startsWith('/') ? path : `/${path}`
  return `${SITE_URL}${normalized.replace(/\/+$/, '')}`
}

const websiteNode = () => ({
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  url: `${SITE_URL}/`,
  name: SITE_NAME,
  description: HOME_DESCRIPTION,
  inLanguage: 'id-ID',
  publisher: { '@id': `${SITE_URL}/#person` },
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${SITE_URL}/?s={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },
})

const personNode = () => ({
  '@type': 'Person',
  '@id': `${SITE_URL}/#person`,
  name: 'Agung Sundoro',
  url: 'https://agungsundoro.com',
  jobTitle: 'Software Engineer & Digital Product Maker',
  image: `${SITE_URL}/img/avatar.webp`,
})

export function homeSeo(): SeoData {
  return {
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    robots: 'index, follow',
    path: '/',
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Agung Sundoro Digital — Kelas & Aset Digital Premium',
    ogType: 'website',
    jsonLd: [websiteNode(), personNode()],
  }
}

export function productSeo(product: Product, products: readonly Product[]): SeoData {
  const path = productPath(product, products)
  const url = canonicalUrl(path)
  const image = product.coverImage || DEFAULT_OG_IMAGE
  const checkoutUrl = productCheckoutUrl(product.url)

  const productNode = {
    '@type': 'Product',
    '@id': `${url}#product`,
    name: product.title,
    description: KREASI_AI_META.description,
    image: [image],
    url,
    brand: { '@type': 'Person', name: 'Agung Sundoro' },
    category: 'Online Course',
    offers: {
      '@type': 'Offer',
      '@id': `${url}#offer`,
      url: checkoutUrl,
      price: String(KREASI_AI_PRICING.price),
      priceCurrency: 'IDR',
      availability: 'https://schema.org/InStock',
      seller: { '@type': 'Person', name: 'Agung Sundoro' },
    },
  }

  const breadcrumbNode = {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Beranda',
        item: `${SITE_URL}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: product.title,
        item: url,
      },
    ],
  }

  const faqNode = {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    mainEntity: KREASI_AI_FAQ.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  }

  return {
    title: KREASI_AI_META.title,
    description: KREASI_AI_META.description,
    robots: 'index, follow',
    path,
    image,
    imageAlt: product.title,
    ogType: 'product',
    jsonLd: [productNode, breadcrumbNode, faqNode],
  }
}

export function loadingSeo(path: string): SeoData {
  return {
    title: 'Memuat Produk... | Agung Sundoro Digital',
    description: HOME_DESCRIPTION,
    robots: 'noindex, follow',
    path,
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Agung Sundoro Digital — Kelas & Aset Digital Premium',
    ogType: 'website',
    jsonLd: [],
  }
}

export function notFoundSeo(): SeoData {
  return {
    title: '404 — Halaman Tidak Ditemukan | Agung Sundoro Digital',
    description: 'Halaman yang Anda cari tidak ditemukan di Agung Sundoro Digital.',
    robots: 'noindex, follow',
    image: DEFAULT_OG_IMAGE,
    imageAlt: 'Agung Sundoro Digital — Kelas & Aset Digital Premium',
    ogType: 'website',
    jsonLd: [],
  }
}

/**
 * Resolve the SEO payload for a client-side route.
 * Mirrors the route logic in App.vue so head tags stay in sync with the view.
 */
export function routeSeo(
  pathname: string,
  products: readonly Product[],
  isLoading = false,
): SeoData {
  const path = pathname.replace(/\/+$/, '') || '/'

  if (path === '/' || path === '/index.html') return homeSeo()

  const segment = parseProductPath(path)
  if (segment) {
    if (isLoading && products.length === 0) return loadingSeo(path)
    const product = resolveProductBySlug(products, segment)
    if (product && isHardcodedProduct(product)) return productSeo(product, products)
  }

  return notFoundSeo()
}

/** Every URL that should be prerendered/indexed (home + hard-coded landing pages). */
export function prerenderPaths(products: readonly Product[]): string[] {
  const paths = ['/']
  for (const product of products) {
    if (isHardcodedProduct(product)) paths.push(productPath(product, products))
  }
  return paths
}
