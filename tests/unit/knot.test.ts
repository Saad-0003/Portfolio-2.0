import { expect, test } from "vitest"
import { knotPeriodSeconds, knotProjection, KnotWake } from "../../src/graphics/knot"

test("the portrait stays front-facing and in motion through both turns and the loop seam", () => {
  const start = knotProjection(0)
  let previous = start
  for (let frame = 1; frame <= knotPeriodSeconds * 60; frame++) {
    const next = knotProjection(frame / 60)
    // The front face retains at least 98% of its projected area.
    expect(next.xx * next.yy - next.xy * next.yx).toBeGreaterThan(0.98)
    expect(Math.abs(next.yx)).toBeLessThan(0.071)
    // Measure the combined travel of a point on the rim and a fold in depth.
    const travel = Math.hypot(
      0.3 * (next.xx - previous.xx), 0.3 * (next.yx - previous.yx),
      0.14 * (next.xz - previous.xz), 0.14 * (next.yz - previous.yz),
    )
    expect(travel).toBeGreaterThan(0.00013)
    expect(travel).toBeLessThan(0.00016)
    previous = next
  }
  expect(previous.yx).toBeCloseTo(start.yx, 10)
  expect(previous.yz).toBeCloseTo(start.yz, 10)
})

test("the wake parts nearby grains and settles even when the cursor stays put", () => {
  const wake = new KnotWake()
  wake.update(20, 80, true, 0)
  wake.update(120, 80, true, 0.05)
  wake.prepare(30)
  wake.scatter(60, 77, 0.5, 0)
  expect(wake.dy).toBeLessThan(-10)
  wake.scatter(60, 83, 0.5, 0)
  expect(wake.dy).toBeGreaterThan(10)
  wake.scatter(60, 140, 0.5, 0)
  expect([wake.dx, wake.dy]).toEqual([0, 0])
  expect(wake.update(120, 80, true, 1)).toBe(false)
  wake.prepare(30)
  wake.scatter(60, 83, 0.5, 0)
  expect([wake.dx, wake.dy]).toEqual([0, 0])
})
