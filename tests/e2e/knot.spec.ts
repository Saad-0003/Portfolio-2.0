import { expect, test } from "@playwright/test"
import { knotPeriodSeconds } from "../../src/graphics/knot"

test("About moves on phones, tablets and desktops and respects reduced motion", async ({ page }) => {
  await page.goto("/about")
  const canvas = page.locator(".portrait canvas")
  const sample = () => canvas.evaluate((el: HTMLCanvasElement) => el.toDataURL().length)
  for (const [width, height] of [[390, 740], [768, 1024], [1440, 900]]) {
    await page.setViewportSize({ width, height })
    await expect(canvas).toBeInViewport()
    await page.waitForTimeout(250)
    for (let i = 0; i < 2; i++) {
      const previous = await sample()
      await expect.poll(sample).not.toBe(previous)
    }
  }
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.waitForTimeout(300)
  const still = await sample()
  await canvas.hover({ position: { x: 90, y: 170 } })
  await canvas.hover({ position: { x: 310, y: 310 } })
  await page.waitForTimeout(250)
  expect(await sample()).toBe(still)
})

test("a stroke scatters only its part of the moving portrait", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium")
  await page.clock.install({ time: new Date("2026-01-01T12:00:00Z") })
  await page.goto("/about")
  await page.waitForLoadState("networkidle")
  await page.clock.pauseAt(new Date("2026-01-01T12:01:00Z"))
  const canvas = page.locator(".portrait canvas")
  const box = (await canvas.boundingBox())!
  await page.mouse.move(box.x + box.width * 0.06, box.y + box.height * 0.5)
  await page.clock.runFor(48)
  await page.mouse.move(box.x + box.width * 0.48, box.y + box.height * 0.5)
  await page.clock.runFor(32)
  const shot = (name: string) => page.screenshot({ clip: box, path: "evidence/knot-" + name + ".png" })
  const far = () => page.screenshot({
    clip: { ...box, x: box.x + box.width * 0.65, width: box.width * 0.3 },
  })
  const wake = await shot("wake")
  const untouched = await far()
  // Compare the exact same orientation one loop later, with the wake gone.
  const period = knotPeriodSeconds * 1000
  await page.clock.fastForward(period)
  const settled = await shot("settled")
  expect(settled.equals(wake)).toBe(false)
  expect((await far()).equals(untouched)).toBe(true)
  for (const quarter of [1, 2, 3]) {
    await page.clock.fastForward(period / 4)
    await shot("quarter-" + quarter)
  }
})
