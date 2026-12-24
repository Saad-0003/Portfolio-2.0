import { expect, test } from "vitest"
import { knotProjection, KnotWake } from "../../src/graphics/knot"

test("the portrait keeps turning in one direction through a full 3D revolution", () => {
  let previous = knotProjection(0)
  for (let second = 1; second <= 90; second++) {
    const next = knotProjection(second)
    // An initially horizontal radius must always advance clockwise on screen.
    const cross = previous.xx * next.yx - previous.yx * next.xx
    const dot = previous.xx * next.xx + previous.yx * next.yx
    const degrees = Math.atan2(cross, dot) * 180 / Math.PI
    expect(degrees).toBeGreaterThan(2)
    expect(degrees).toBeLessThan(6)
    expect(Math.hypot(next.xx, next.xy, next.xz)).toBeCloseTo(1)
    expect(Math.hypot(next.yx, next.yy, next.yz)).toBeCloseTo(1)
    previous = next
  }
  expect(previous.xx).toBeCloseTo(1)
  expect(previous.yy).toBeCloseTo(1)
  expect(previous.xz).toBeCloseTo(0)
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
