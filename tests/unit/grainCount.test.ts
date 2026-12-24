import { expect, test } from "vitest"
import { grainCount } from "../../src/graphics/grainCount"
import { mobileScale } from "../../src/graphics/wave"

test("small screens draw denser folds within the particle budget", () => {
  for (const [w, h] of [[320, 640], [390, 844], [844, 390], [768, 1024], [1024, 768]]) {
    const density = grainCount(w, h) / (w * h * mobileScale(w, h))
    expect(density).toBeCloseTo(w <= 420 ? 0.165 : w === 768 ? 0.09975 : 0.09, 4)
    expect(grainCount(w, h)).toBeLessThanOrEqual(95000)
  }
})

test("the desktop draw range keeps its original floor and cap", () => {
  expect(grainCount(1025, 260)).toBe(27000)
  expect(grainCount(1280, 720)).toBe(78336)
  expect(grainCount(1586, 992)).toBe(95000)
})
