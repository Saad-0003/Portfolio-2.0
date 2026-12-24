import { test, expect } from "vitest"
import { projects, studies } from "../../src/content"
import { siteOrigin } from "../../src/origin"

test("indexing requires an explicit opt-in and a valid production origin", () => {
  expect(siteOrigin("true", "https://portfolio.example/")).toBe("https://portfolio.example")
  expect(siteOrigin(undefined, "https://portfolio.example")).toBeUndefined()
  for (const value of [
    undefined,
    "bad",
    "https:example.com",
    "http://example.com",
    "https://user@example.com",
    "https://example.com/other",
    "https://example.com/?q=1",
    "https://example.com/#hash",
  ]) {
    expect(siteOrigin("true", value)).toBeUndefined()
  }
})

test("public slugs and destinations", () => {
  const entries = [...projects, ...studies]
  expect(new Set(entries.map((p) => p.slug)).size).toBe(entries.length)
  expect(
    projects.every(
      (p) =>
        p.published && p.repo.startsWith("https://") && (!p.demo || p.demo.startsWith("https://")),
    ),
  ).toBe(true)
})
