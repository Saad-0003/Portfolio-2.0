import { test, expect } from "vitest"
import { existsSync } from "node:fs"
import { cases } from "../../src/cases"
import { projects } from "../../src/content"
test("published projects have a description, card art and a fallback cover", () => {
  for (const project of projects) {
    expect(project.summary).toBeTruthy()
    expect(cases[project.slug].outcome).toBeTruthy()
    for (const file of [project.cover, "/art/" + project.slug + "-card.webp"])
      expect(existsSync("public" + file)).toBe(true)
  }
})
