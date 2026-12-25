import { expect, test } from "vitest"
import { Collapse, diskHeight, gravity, gravityScale, horizon } from "../../src/graphics/gravity"
import { wave } from "../../src/graphics/wave"

test("stable destinations preserve an open eye and the original wave", () => {
  const field = wave(900)
  const original = field.position.slice()
  const target = gravity(field.position)
  expect(target).toEqual(gravity(original))
  expect(field.position).toEqual(original)
  for (let i = 0; i < target.length; i += 4) {
    const radius = target[i + 1]
    expect(radius).toBeGreaterThan(horizon)
    expect(radius).toBeLessThan(.52)
    expect(Math.abs(target[i])).toBeLessThanOrEqual(Math.PI)
    expect(Math.abs(target[i + 2])).toBeLessThan(.06)
  }
})

test("each full cycle advances two clockwise half turns", () => {
  const motion = new Collapse()
  for (let cycle = 0; cycle < 5; cycle++) {
    for (const active of [true, false]) {
      for (let i = 0; i < 150; i++) {
        const before = motion.phase
        motion.step(active, 1 / 60)
        const advance = (motion.phase - before + 2) % 2
        expect(advance).toBeLessThan(0.012)
        if (i === 71) expect(motion.phase).toBeCloseTo(active ? 0.5 : 1.5)
      }
      expect(motion.blend).toBe(Number(active))
    }
  }
})

test("interruptions preserve position, bound long frames and follow the last activation", () => {
  for (const progress of [0.1, 0.5, 0.9]) {
    const motion = new Collapse()
    for (let i = 0; i < 144 * progress; i++) motion.step(true, 1 / 60)
    const before = motion.phase
    motion.step(false, 10)
    expect(motion.phase).toBeGreaterThan(before)
    expect(motion.phase - before).toBeLessThan(0.01)
    for (let i = 0; i < 260; i++) motion.step(true, 1 / 60)
    expect(motion.phase).toBe(1)
    motion.step(false, 0, true)
    expect(motion.phase).toBe(0)
    expect(motion.blend).toBe(0)
  }
})

test("the lensed far side rises above the shadow and the near side crosses below center", () => {
  for (const radius of [.106, .18, .31, .417]) {
    expect(diskHeight(0, -1, radius)).toBeLessThan(-horizon)
    expect(diskHeight(0, 1, radius)).toBeGreaterThan(0)
    expect(diskHeight(0, 1, radius)).toBeLessThan(horizon)
  }
})

test("the disk follows portrait width and fits short landscape screens", () => {
  for (const [w, h] of [[390, 844], [360, 800], [768, 1024], [1586, 992]]) {
    const span = h * gravityScale(w, h)
    expect(span).toBeCloseTo(Math.min(w, h * 1.52))
  }
})
