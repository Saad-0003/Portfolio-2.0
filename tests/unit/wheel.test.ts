import { test, expect } from "vitest"
import { panel, wheel } from "../../src/graphics/wheel"

test.each([0, 1, 2, 3, 5])("wheel with %i projects", (n) => {
  expect(wheel(n, 1.3).active).toBe(n - 1)
  expect(wheel(n, -1).enabled).toBe(n > 1)
  expect(panel(-0.3).y).toBeLessThan(panel(0).y)
  expect(panel(0.3).y).toBeGreaterThan(panel(0).y)
})
