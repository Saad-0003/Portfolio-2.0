import { test, expect } from "@playwright/test"
import { writeFile } from "node:fs/promises"

test("frame intervals, resize, context recovery and repeated routes", async ({
  page,
  browserName,
}) => {
  test.skip(browserName !== "chromium")
  test.setTimeout(240000)
  await page.addInitScript(() => {
    const metrics = { lcp: 0, cls: 0 }
    Reflect.set(window, "metrics", metrics)
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) metrics.lcp = e.startTime
    }).observe({ type: "largest-contentful-paint", buffered: true })
    new PerformanceObserver((list) => {
      for (const e of list.getEntries())
        if (!Reflect.get(e, "hadRecentInput")) metrics.cls += Reflect.get(e, "value")
    }).observe({ type: "layout-shift", buffered: true })
  })
  await page.goto("/")
  const canvas = page.locator(".surface.live div canvas")
  await expect(canvas).toBeVisible({ timeout: 15000 })
  const report = []
  for (const [width, height] of [
    [1586, 992],
    [1440, 900],
    [1280, 720],
    [768, 1024],
    [390, 844],
    [360, 800],
    [844, 390],
  ]) {
    await page.setViewportSize({ width, height })
    await page.waitForTimeout(450)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
    await page.screenshot({ path: "evidence/size-" + width + ".png" })
    if (width === 1586 || width === 390) {
      const stats = await page.evaluate(async () => {
        const intervals: number[] = []
        let last = performance.now()
        for (let i = 0; i < 64; i++) {
          await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()))
          const now = performance.now()
          intervals.push(now - last)
          last = now
        }
        intervals.sort((a, b) => a - b)
        return { median: intervals[32], p95: intervals[60], ...Reflect.get(window, "metrics") }
      })
      report.push({ width, ...stats })
    }
  }
  await canvas.evaluate((el: HTMLCanvasElement) => {
    const ext = el.getContext("webgl2")!.getExtension("WEBGL_lose_context")!
    ext.loseContext()
    setTimeout(() => ext.restoreContext(), 1100)
  })
  await expect(page.locator(".surface.live")).toHaveCount(0)
  await expect(canvas).toBeVisible()
  await page.setViewportSize({ width: 1280, height: 720 })
  const session = await page.context().newCDPSession(page)
  for (let i = 0; i < 5; i++) {
    for (const route of ["About", "Playground"]) {
      await page.locator("nav").getByText(route).click()
      await expect(page.locator("h1")).toContainText(route === "About" ? "3D web" : "Playground")
    }
    for (const name of ["Double Vortex", "Living Fabric", "Ink Bloom"]) {
      await page.getByText(name).click()
      await expect(page.locator(".experiment canvas")).toHaveCount(1)
      await page.getByText("Back to Playground").click()
      await expect(page.locator(".exhibits canvas")).toHaveCount(3)
    }
    await page.locator(".brand").click()
    await expect(canvas).toBeVisible()
    await page.waitForTimeout(650)
    await session.send("HeapProfiler.collectGarbage")
    report.push({
      visit: i + 1,
      ...(await session.send("Memory.getDOMCounters")),
      heap: (await session.send("Runtime.getHeapUsage")).usedSize,
    })
  }
  await writeFile("evidence/performance.json", JSON.stringify(report, null, 2))
})
