import { test, expect } from "@playwright/test"

test("phone artwork uses high-density canvases and responds to touch", async ({
  browser, browserName,
}) => {
  test.skip(browserName !== "chromium")
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    reducedMotion: "reduce",
    hasTouch: true,
  })
  const shot = (name: string) => page.screenshot({ path: "evidence/phone-" + name + ".png", scale: "css" })
  await page.goto("/")
  const scene = page.locator(".surface.live div canvas")
  await expect(scene).toBeVisible()
  await expect(scene).toHaveJSProperty("width", 780)
  const wave = await shot("wave")
  await page.locator(".art-hit").tap()
  await expect(page.locator(".art-hit")).toHaveAttribute("aria-pressed", "true")
  await page.waitForTimeout(250)
  expect((await shot("well")).equals(wave)).toBe(false)
  await page.goto("/about")
  const halftone = page.getByRole("button", { name: /Halftone/ })
  const pixels = page.getByRole("button", { name: /Pixel mode/ })
  await expect(halftone).toHaveAttribute("aria-pressed", "true")
  await pixels.tap()
  await expect.poll(() => pixels.locator("span").evaluate(el => getComputedStyle(el).transform), {
    intervals: [16], timeout: 200,
  }).toBe("none")
  await expect(pixels).toHaveAttribute("aria-pressed", "true")
  await expect(halftone).toHaveAttribute("aria-pressed", "false")
  await halftone.tap()
  await expect(halftone).toHaveAttribute("aria-pressed", "true")
  await expect(pixels).toHaveAttribute("aria-pressed", "false")
  await shot("pocket")
  await page.goto("/playground")
  await page.getByRole("button", { name: /Show experiment 2/ }).tap()
  await expect(page.locator(".exhibits a[aria-current] .study-title")).toHaveText("Living Fabric")
  await shot("cloth")
  await page.locator(".exhibits a[aria-current]").tap()
  await expect(page.locator(".experiment canvas")).toBeVisible()
  await page.waitForTimeout(250)
  await shot("cloth-detail")
  await page.close()
})
