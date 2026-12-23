import { test, expect } from "vitest"
import { projects, studies } from "../../src/content"

test("public slugs and destinations", () => {
  const entries = [...projects,...studies]
  expect(new Set(entries.map(p => p.slug)).size).toBe(entries.length)
  expect(projects.every(p => p.published && p.repo.startsWith("https://") && (!p.demo || p.demo.startsWith("https://")))).toBe(true)
})
