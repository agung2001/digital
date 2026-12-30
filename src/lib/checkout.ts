/**
 * Builds the direct Lynk checkout URL for a product:
 * `{PRODUCT.URL}/checkout`.
 */
export function productCheckoutUrl(url: string): string {
  const base = url.trim().replace(/\/+$/, '')
  if (!base) return ''
  return base.endsWith('/checkout') ? base : `${base}/checkout`
}
