import { DEFAULT_OG_IMAGE, SITE_NAME, SITE_URL, canonicalUrl, type SeoData } from '@/lib/seo'

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')

const jsonLdDocument = (nodes: Record<string, unknown>[]): string =>
  JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': nodes,
  })
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')

const metaTag = (attr: 'name' | 'property', key: string, content: string): string =>
  `<meta ${attr}="${escapeHtml(key)}" content="${escapeHtml(content)}" />`

/**
 * Render the route-specific <head> tags (used at build time to prerender each
 * indexable route into static HTML so non-JS crawlers see the right metadata).
 */
export function renderSeoHead(seo: SeoData): string {
  const tags: string[] = [
    `<title>${escapeHtml(seo.title)}</title>`,
    metaTag('name', 'description', seo.description),
    metaTag('name', 'robots', seo.robots),
  ]

  if (seo.path) {
    tags.push(`<link rel="canonical" href="${escapeHtml(canonicalUrl(seo.path))}" />`)
  }

  tags.push(
    metaTag('property', 'og:type', seo.ogType),
    metaTag('property', 'og:site_name', SITE_NAME),
    metaTag('property', 'og:locale', 'id_ID'),
    metaTag('property', 'og:title', seo.title),
    metaTag('property', 'og:description', seo.description),
    metaTag('property', 'og:image', seo.image),
    metaTag('property', 'og:image:alt', seo.imageAlt),
  )

  if (seo.path) {
    tags.push(metaTag('property', 'og:url', canonicalUrl(seo.path)))
  }

  if (seo.image === DEFAULT_OG_IMAGE) {
    tags.push(
      metaTag('property', 'og:image:width', '1200'),
      metaTag('property', 'og:image:height', '630'),
    )
  }

  tags.push(
    metaTag('name', 'twitter:card', 'summary_large_image'),
    metaTag('name', 'twitter:title', seo.title),
    metaTag('name', 'twitter:description', seo.description),
    metaTag('name', 'twitter:image', seo.image),
    metaTag('name', 'twitter:image:alt', seo.imageAlt),
  )

  if (seo.jsonLd.length > 0) {
    tags.push(
      `<script type="application/ld+json" id="page-jsonld">${jsonLdDocument(seo.jsonLd)}</script>`,
    )
  }

  return tags.join('\n    ')
}

const setMeta = (
  attr: 'name' | 'property',
  key: string,
  content: string | null,
): void => {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (content === null) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

const setCanonical = (path: string | undefined): void => {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!path) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', 'canonical')
    document.head.appendChild(el)
  }
  el.setAttribute('href', canonicalUrl(path))
}

const setJsonLd = (nodes: Record<string, unknown>[]): void => {
  const existing = document.head.querySelector<HTMLScriptElement>('#page-jsonld')
  if (nodes.length === 0) {
    existing?.remove()
    return
  }
  const script = existing ?? document.createElement('script')
  if (!existing) {
    script.type = 'application/ld+json'
    script.id = 'page-jsonld'
    document.head.appendChild(script)
  }
  script.textContent = jsonLdDocument(nodes)
}

/** Apply route metadata to the live document (client-side navigations). */
export function applySeo(seo: SeoData): void {
  if (typeof document === 'undefined') return

  document.title = seo.title

  setMeta('name', 'description', seo.description)
  setMeta('name', 'robots', seo.robots)

  setCanonical(seo.path)

  setMeta('property', 'og:type', seo.ogType)
  setMeta('property', 'og:title', seo.title)
  setMeta('property', 'og:description', seo.description)
  setMeta('property', 'og:url', seo.path ? canonicalUrl(seo.path) : null)
  setMeta('property', 'og:image', seo.image)
  setMeta('property', 'og:image:alt', seo.imageAlt)

  if (seo.image === DEFAULT_OG_IMAGE) {
    setMeta('property', 'og:image:width', '1200')
    setMeta('property', 'og:image:height', '630')
  } else {
    setMeta('property', 'og:image:width', null)
    setMeta('property', 'og:image:height', null)
  }

  setMeta('name', 'twitter:card', 'summary_large_image')
  setMeta('name', 'twitter:title', seo.title)
  setMeta('name', 'twitter:description', seo.description)
  setMeta('name', 'twitter:image', seo.image)
  setMeta('name', 'twitter:image:alt', seo.imageAlt)

  setJsonLd(seo.jsonLd)
}

export { SITE_URL }
