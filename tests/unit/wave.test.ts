import { test, expect } from "vitest"
import { wave, mobileScale } from "../../src/graphics/wave"

test("seed repeats and coordinates stay finite", () => {
  const field = wave(2000)
  expect(field).toEqual(wave(2000))
  expect(field.position.every(Number.isFinite)).toBe(true)
  for (const [w, h] of [
    [10, 900],
    [8192, 100],
    [0, 0],
  ])
    expect(mobileScale(w, h)).toBeGreaterThanOrEqual(0.32)
  for (const h of [740, 844, 920])
    expect(mobileScale(390, h) * h).toBeCloseTo(390 * 1.04)
})
