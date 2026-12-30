import type { Product } from '@/types'
import { productPath } from '@/lib/productRoute'

/** Products that have a dedicated, hard-coded landing page on this site. */
export const KREASI_AI_UUID = '32cf5c3b-8464-4b80-a98d-9377ea63dde0'

const HARDCODED_PRODUCT_UUIDS = new Set([KREASI_AI_UUID])

export const isHardcodedProduct = (product: Product): boolean =>
  HARDCODED_PRODUCT_UUIDS.has(product.uuid)

export const isLeadMagnetProduct = (product: Product): boolean => {
  const stage = product.stage?.toLowerCase() ?? ''
  return stage === 'lead magnet' || stage === 'lead magnets'
}

/**
 * Target for a product's Buy / Gratis action:
 * - hard-coded products (e.g. Kreasi AI) → their internal landing page
 * - every other product → its Lynk product page
 */
export function productActionUrl(product: Product): string {
  if (isHardcodedProduct(product)) return productPath(product)
  return product.url
}

/** True when the action leaves the site (opens in a new tab). */
export const isExternalProductAction = (product: Product): boolean => !isHardcodedProduct(product)
