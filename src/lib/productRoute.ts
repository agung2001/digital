import type { Product } from '@/types'

const SLUG_MAX_LENGTH = 80

export function slugifyTitle(title: string): string {
  return title
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase()
}

const truncateSlug = (slug: string, max = SLUG_MAX_LENGTH): string => {
  if (slug.length <= max) return slug
  const cut = slug.slice(0, max)
  const lastDash = cut.lastIndexOf('-')
  return (lastDash > 20 ? cut.slice(0, lastDash) : cut).replace(/-+$/, '')
}

export const shortProductId = (product: Product): string =>
  product.uuid.split('-')[0] ?? product.uuid

/** Pretty, stable-looking slug: `<title-slug>-<uuid-prefix>`. */
export function productSlug(product: Product): string {
  const titlePart = truncateSlug(slugifyTitle(product.title))
  const id = shortProductId(product)
  return titlePart ? `${titlePart}-${id}` : id
}

export function productPath(product: Product): string {
  return `/product/${productSlug(product)}`
}

/** Extracts the single path segment after `/product/`, or null for other paths. */
export function parseProductPath(pathname: string): string | null {
  const match = /^\/product\/([^/]+)$/.exec(pathname)
  if (!match?.[1]) return null
  try {
    return decodeURIComponent(match[1]) || null
  } catch {
    return match[1]
  }
}

export function resolveProductBySlug(
  products: readonly Product[],
  slug: string,
): Product | undefined {
  const needle = slug.toLowerCase()

  const bySlug = products.find((product) => productSlug(product).toLowerCase() === needle)
  if (bySlug) return bySlug

  const byUuid = products.find(
    (product) =>
      product.uuid.toLowerCase() === needle || shortProductId(product).toLowerCase() === needle,
  )
  if (byUuid) return byUuid

  // Old links keep working if a product title (and therefore its slug) changes:
  // the trailing 8-char UUID prefix is still enough to find it.
  const trailingId = needle.split('-').pop()
  if (trailingId && /^[0-9a-f]{8}$/.test(trailingId)) {
    return products.find((product) => shortProductId(product).toLowerCase() === trailingId)
  }

  return undefined
}
