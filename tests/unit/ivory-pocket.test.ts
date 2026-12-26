import { expect, test } from "vitest"
import { adjacent, crop, zoomBy } from "../../src/components/ivory-pocket/album"

test("wraps navigation and clamps 22% zoom steps", () => {
  expect(adjacent(0, -1, 4)).toBe(3)
  expect(adjacent(3, 1, 4)).toBe(0)
  expect(adjacent(0, 1, 1)).toBe(0)
  expect(adjacent(0, -1, 0)).toBe(0)
  expect(zoomBy(100, 1)).toBe(122)
  expect(zoomBy(188, 1)).toBe(190)
  expect(zoomBy(102, -1)).toBe(100)
})

test("portrait framing keeps zoom centered on the specified focal point", () => {
  const photo = {
    id: "p", src: "/p.webp", alt: "Portrait", width: 800, height: 1067,
    focal: [.5, .55], frameScale: 1.5,
  } as const
  for (const zoom of [100, 190]) {
    const { x, y, w, h } = crop(photo, zoom)
    expect(w).toBeCloseTo(800 / 1.5 * 100 / zoom)
    expect(x + w / 2).toBeCloseTo(400)
    expect(y + h / 2).toBeCloseTo(1067 * .55)
  }
})

test("pixel and sharp modes share a cover crop with no exposed edges", () => {
  for (const [width, height] of [[320, 1200], [800, 320], [194, 158]]) {
    for (const point of [0, .2, .5, .95, 1]) {
      for (const zoom of [100, 122, 190]) {
        const { x, y, w, h } = crop({
          id: "test", alt: "Test", src: "/test.webp", width, height, focal: [point, point],
        }, zoom)
        expect(w / h).toBeCloseTo(194 / 158)
        expect(x).toBeGreaterThanOrEqual(0)
        expect(y).toBeGreaterThanOrEqual(0)
        expect(x + w).toBeLessThanOrEqual(width + 1e-6)
        expect(y + h).toBeLessThanOrEqual(height + 1e-6)
        expect(Math.abs(point * width - x - w / 2)).toBeLessThanOrEqual(w / 2 + 1e-6)
        expect(Math.abs(point * height - y - h / 2)).toBeLessThanOrEqual(h / 2 + 1e-6)
      }
    }
  }
})
