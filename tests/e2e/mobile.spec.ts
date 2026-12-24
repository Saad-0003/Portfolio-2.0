import { expect, test } from "@playwright/test"
import { studies } from "../../src/content"

test("cancellation, secondary touch and theme preserve the wave", async ({ page }) => {
  await page.goto("/")
  const button = page.locator(".art-hit")
  await page.mouse.move(420, 380)
  await page.mouse.down()
  await button.dispatchEvent("pointerdown", {
    pointerType: "touch",
    pointerId: 91,
    isPrimary: false,
  })
  await page.mouse.up()
  await expect(button).toHaveAttribute("aria-pressed", "false")
  await page.mouse.down()
  await button.dispatchEvent("pointercancel")
  await page.mouse.up()
  await page.getByLabel(/theme/).click()
  await expect(button).toHaveAttribute("aria-pressed", "false")
})

test("touch and reduced motion across studies", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 360, height: 800 },
    hasTouch: true,
    reducedMotion: "reduce",
  })
  const page = await context.newPage()
  await page.goto("/playground")
  for (const study of studies) {
    await page.getByRole("link", { name: study.title }).tap()
    const el = page.locator(".experiment canvas")
    await expect(el).toBeVisible()
    await page.waitForTimeout(250)
    await expect(page.getByText("Resume")).toBeVisible()
    const sample = () => el.evaluate((c: HTMLCanvasElement) => c.toDataURL().length)
    const idle = await sample()
    await el.tap({ position: { x: 100, y: 130 } })
    expect(await sample()).not.toBe(idle)
    await page.getByText("Back to Playground").tap()
  }
  await context.close()
})

test("mobile deep link and text clearance at half viewport", async ({ page }) => {
  for (const [width, height] of [
    [360, 800],
    [640, 360],
    [768, 512],
  ]) {
    await page.setViewportSize({ width, height })
    for (const url of ["/#projects", "/playground", "/about", "/projects/floodguard"]) {
      await page.goto(url)
      await page.waitForTimeout(250)
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      )
      if (width === 360)
        await page.screenshot({
          path: "evidence/mobile-" + url.slice(1).replace(/[^a-z]/g, "") + ".png",
        })
    }
  }
})
