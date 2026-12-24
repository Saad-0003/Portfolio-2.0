import { test, expect } from "vitest"
import { Quality } from "../../src/graphics/quality"

test("drop particles before resolution under sustained load, ignore resume", () => {
  const q = new Quality()
  const slow = (count: number) =>
    Array.from({ length: count }, () => q.sample(0.05)).filter(Boolean)
  expect(q.sample(20)).toBeUndefined()
  expect(slow(38)).toEqual([1])
  expect(slow(60)).toEqual([])
  expect(slow(190)).toEqual([2])
})
