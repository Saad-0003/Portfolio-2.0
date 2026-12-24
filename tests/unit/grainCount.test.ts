import { expect, test } from "vitest"
import { grainCount } from "../../src/graphics/grainCount"
import { mobileScale } from "../../src/graphics/wave"

test("phone and tablet waves keep a consistent density across rotations", () => {
  for (const [w, h] of [[320, 640], [390, 844], [844, 390], [768, 1024], [1024, 768]]) {
    const density = grainCount(w, h) / (w * h * mobileScale(w, h))
    expect(density).toBeCloseTo(0.07, 4)
  }
})

test("the desktop draw range keeps its original floor and cap", () => {
  expect(grainCount(1025, 260)).toBe(27000)
  expect(grainCount(1280, 720)).toBe(78336)
  expect(grainCount(1586, 992)).toBe(95000)
})
