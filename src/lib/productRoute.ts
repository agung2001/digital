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

const baseProductSlug = (product: Product): string =>
  truncateSlug(slugifyTitle(product.title)) || shortProductId(product)

const slugForProduct = (product: Product, products: readonly Product[]): string => {
  const base = baseProductSlug(product)
  const hasCollision = products.some(
    (other) => other.uuid !== product.uuid && baseProductSlug(other) === base,
  )
  return hasCollision ? `${base}-${shortProductId(product)}` : base
}

// Populated by the marketplace loader so components that only receive a single
// product can still generate a collision-safe slug.
let productCatalog: readonly Product[] = []

export function setProductCatalog(products: readonly Product[]): void {
  productCatalog = products
}

/** Clean title slug when unique, with `-<uuid-prefix>` only on collisions. */
export function productSlug(
  product: Product,
  products: readonly Product[] = productCatalog,
): string {
  return slugForProduct(product, products)
}

export function productPath(product: Product, products: readonly Product[] = productCatalog): string {
  return `/product/${productSlug(product, products)}`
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

  const bySlug = products.find((product) => slugForProduct(product, products).toLowerCase() === needle)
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
    const byTrailingId = products.find(
      (product) => shortProductId(product).toLowerCase() === trailingId,
    )
    if (byTrailingId) return byTrailingId
  }

  // Legacy links that used the clean title slug before a collision suffix was added.
  const byBaseSlug = products.filter((product) => baseProductSlug(product) === needle)
  return byBaseSlug.length === 1 ? byBaseSlug[0] : undefined
}
