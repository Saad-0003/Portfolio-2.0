import type { MetadataRoute } from "next"
import { origin } from "@/origin"
import { projects, studies } from "@/content"

export default function sitemap(): MetadataRoute.Sitemap {
  if (!origin) return []
  return [
    "/",
    "/about",
    "/playground",
    ...projects.map((p) => "/projects/" + p.slug),
    ...studies.map((s) => "/playground/" + s.slug),
  ].map((path) => ({ url: origin + path }))
}
