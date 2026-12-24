import type { MetadataRoute } from "next"
import { origin } from "@/origin"

export default function robots(): MetadataRoute.Robots {
  return origin
    ? { rules: { userAgent: "*", allow: "/" }, sitemap: origin + "/sitemap.xml" }
    : { rules: { userAgent: "*", disallow: "/" } }
}
