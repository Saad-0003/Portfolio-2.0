import { test, expect } from "vitest"
import { Wake } from "../../src/graphics/wake"

test("movement leaves a short stroke, never a persistent lens", () => {
  const wake = new Wake()
  expect(wake.update(60, 120, true, 0.016)).toBe(false)
  expect(wake.update(122, 150, true, 0.032)).toBe(true)
  expect([...wake.path.slice(0, 4)]).toEqual([60, 120, 122, 150])
  expect(wake.update(122, 150, true, 0.1)).toBe(true)
  expect(wake.update(122, 150, true, 1)).toBe(false)
  wake.update(0, 0, false, 0.05)
  expect(wake.update(1000, 850, true, 0.04)).toBe(false)
})
