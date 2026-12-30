const SITE_URL = 'https://digital.agungsundoro.com'
const DEFAULT_IMAGE = 'https://agungsundoro.com/img/avatar.jpg'

export const HOME_TITLE = 'Agung Sundoro Digital | Kelas & Aset Digital Premium'
export const HOME_DESCRIPTION =
  'Belajar ternak aset digital, bangun AI agent mandiri, dan kuasai strategi ngonten dan marketing bisnis Anda di sini.'

export interface PageMeta {
  title: string
  description?: string
  robots?: string
  /** Absolute path on this site, e.g. `/` or `/product/...`. */
  path?: string
  image?: string
}

const setMetaContent = (selector: string, content: string) => {
  const el = document.head.querySelector<HTMLMetaElement>(selector)
  if (el) el.setAttribute('content', content)
}

const setLinkHref = (selector: string, href: string) => {
  const el = document.head.querySelector<HTMLLinkElement>(selector)
  if (el) el.setAttribute('href', href)
}

export function applyPageMeta({
  title,
  description,
  robots,
  path,
  image,
}: PageMeta): void {
  document.title = title

  if (description) {
    setMetaContent('meta[name="description"]', description)
    setMetaContent('meta[property="og:description"]', description)
    setMetaContent('meta[name="twitter:description"]', description)
  }

  if (robots) {
    setMetaContent('meta[name="robots"]', robots)
  }

  if (path !== undefined) {
    const url = `${SITE_URL}${path === '/' ? '' : path}`
    setLinkHref('link[rel="canonical"]', url)
    setMetaContent('meta[property="og:url"]', url)
    setMetaContent('meta[name="twitter:url"]', url)
  }

  if (image) {
    setMetaContent('meta[property="og:image"]', image)
    setMetaContent('meta[name="twitter:image"]', image)
  }

  setMetaContent('meta[property="og:title"]', title)
  setMetaContent('meta[name="twitter:title"]', title)
}

export function applyHomeMeta(): void {
  applyPageMeta({
    title: HOME_TITLE,
    description: HOME_DESCRIPTION,
    robots: 'index, follow',
    path: '/',
    image: DEFAULT_IMAGE,
  })
}

export function applyNotFoundMeta(path = window.location.pathname): void {
  applyPageMeta({
    title: '404 — Halaman Tidak Ditemukan | Agung Sundoro Digital',
    description: 'Halaman yang Anda cari tidak ditemukan di Agung Sundoro Digital.',
    robots: 'noindex, follow',
    path,
  })
}
