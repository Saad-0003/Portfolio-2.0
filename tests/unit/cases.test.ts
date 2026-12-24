import { test, expect } from "vitest"
import { existsSync } from "node:fs"
import { cases } from "../../src/cases"
import { projects } from "../../src/content"
test("evidence exists for all published projects", () => {
  for (const project of projects) {
    expect(cases[project.slug].outcome).toBeTruthy()
    for (const file of [project.cover, ...cases[project.slug].screens.map((s) => s.file)])
      expect(existsSync("public" + file)).toBe(true)
  }
})
