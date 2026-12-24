// Keep previews and misconfigured builds out of the sitemap and search results.
export function siteOrigin(enabled?: string, value?: string) {
  if (enabled !== "true" || !value || !/^https:\/\//i.test(value) || !URL.canParse(value)) return
  const url = new URL(value)
  if (url.username || url.password || url.pathname !== "/" || url.search || url.hash) return
  return url.origin
}

export const origin = siteOrigin(process.env.INDEX_SITE, process.env.SITE_URL)

if (process.env.INDEX_SITE === "true" && !origin) {
  console.warn("Indexing disabled. SITE_URL must be an HTTPS origin without a path, query or credentials.")
}

export function canonical(path: string) {
  return origin ? { canonical: origin + path } : undefined
}
