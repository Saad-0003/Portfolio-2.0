import { test, expect } from "@playwright/test"

test("wave and local pointer", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium")
  page.on("pageerror", (e) => console.error(e))
  page.on("console", (m) => {
    if (m.type() === "error") console.error(m.text())
  })
  await page.goto("/")
  await expect(page.locator(".surface.live")).toBeVisible({ timeout: 12000 })
  const a = await page.screenshot()
  await page.waitForTimeout(750)
  expect(a.equals(await page.screenshot())).toBe(false)
  await page.evaluate(() => Reflect.set(window, "__waveTime", 2))
  await page.waitForTimeout(350)
  const b = await page.screenshot({ path: "evidence/wave.png" })
  const far = { clip: { x: 80, y: 360, width: 395, height: 250 } }
  const unaffected = await page.screenshot(far)
  await page.mouse.move(735, 510)
  await page.waitForTimeout(120)
  await page.mouse.move(893, 465, { steps: 8 })
  expect(b.equals(await page.screenshot({ path: "evidence/wake.png" }))).toBe(false)
  expect(unaffected.equals(await page.screenshot(far))).toBe(true)
  await page.waitForTimeout(1200)
  expect(b.equals(await page.screenshot())).toBe(true)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.reload()
  await expect(page.locator(".surface.live")).toBeVisible()
  await page.evaluate(() => Reflect.set(window, "__waveTime", 2))
  await page.waitForTimeout(350)
  await page.screenshot({ path: "evidence/wave-phone.png" })
  await page.mouse.wheel(0, 850)
  await expect(page.locator("#projects")).toBeInViewport()
})

test("the gravity eye stays fixed as particles separate along the pointer stroke", async ({
  page, browserName,
}) => {
  test.skip(browserName !== "chromium")
  await page.clock.install({ time: new Date("2026-01-01T12:00:00Z") })
  await page.goto("/")
  await expect(page.locator(".surface.live")).toBeVisible()
  await expect(page.getByText("view projects", { exact: true })).toHaveCount(0)
  await page.evaluate(() => Reflect.set(window, "__waveTime", 3))
  await page.locator(".art-hit").click()
  // Sweep the approaching (lower left) side of the tilted accretion disc.
  await page.mouse.move(495, 625)
  await page.waitForTimeout(3400)
  // Hold the same frame for both captures. On software renderers the wake
  // can dissipate while the browser encodes the first screenshot.
  await page.clock.pauseAt(new Date("2026-01-01T12:01:00Z"))
  await page.clock.runFor(32)
  const eye = { clip: { x: 630, y: 320, width: 330, height: 310 } }
  const still = await page.screenshot(eye)
  const before = await page.screenshot()
  await page.mouse.move(270, 690, { steps: 12 })
  await page.clock.runFor(48)
  expect(still.equals(await page.screenshot(eye))).toBe(true)
  expect(before.equals(await page.screenshot())).toBe(false)
  await page.clock.runFor(1250)
  expect(before.equals(await page.screenshot())).toBe(true)
})

test("theme changes keep the WebGL canvas and animation running", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium")
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto("/")
  const canvas = page.locator(".surface.live div canvas")
  await expect(canvas).toBeVisible()
  await page.waitForTimeout(600)
  const intervals = await canvas.evaluate(async (el) => {
    const toggle = document.querySelector<HTMLButtonElement>("nav button")!
    const gaps: number[] = []
    let last = performance.now()
    for (let frame = 0; frame < 65; frame++) {
      await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
      const now = performance.now()
      gaps.push(now - last)
      last = now
      if (frame === 15 || frame === 40) toggle.click()
    }
    return {
      sameCanvas: el === document.querySelector(".surface.live div canvas"),
      toggleGap: Math.max(...gaps.slice(16, 21), ...gaps.slice(41, 46)),
      median: gaps.sort((a, b) => a - b)[32],
    }
  })
  console.log("Theme frame intervals in ms", intervals)
  expect(intervals.sameCanvas).toBe(true)
  await expect(page.locator("html")).toHaveClass(/dark/)
  const frame = await canvas.screenshot()
  await page.waitForTimeout(250)
  expect(frame.equals(await canvas.screenshot())).toBe(false)
})
