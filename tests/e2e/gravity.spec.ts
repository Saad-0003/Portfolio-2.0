import { test, expect } from "@playwright/test"
test("native activation, drag rejection, theme, reversal and rapid taps", async ({
  page,
  browserName,
}) => {
  await page.goto("/")
  const art = page.getByRole("button", { name: "Gravitational collapse" })
  await expect(art).toHaveAttribute("aria-pressed", "false")
  if (browserName === "chromium") await expect(page.locator(".surface.live")).toBeVisible()
  await page.mouse.move(600, 440)
  await page.mouse.down()
  await page.mouse.move(680, 440)
  await page.mouse.up()
  await expect(art).toHaveAttribute("aria-pressed", "false")
  await art.focus()
  await page.keyboard.press("Enter")
  await expect(art).toHaveAttribute("aria-pressed", "true")
  await expect(art).toBeFocused()
  await page.keyboard.press("Space")
  await expect(art).toHaveAttribute("aria-pressed", "false")
  await art.click({ clickCount: 3 })
  await expect(art).toHaveAttribute("aria-pressed", "true")
  await art.evaluate((b) => b.blur())
  await page.mouse.move(0, 0)
  if (browserName === "chromium") {
    await page.waitForTimeout(1100)
    await page.screenshot({ path: "evidence/midpoint.png" })
    await page.waitForTimeout(1800)
    await page.screenshot({ path: "evidence/gravity.png" })
  }
  await page.getByRole("button", { name: /theme/ }).click()
  await expect(art).toHaveAttribute("aria-pressed", "true")
  await art.click()
  await expect(art).toHaveAttribute("aria-pressed", "false")
})

test("two touch activations", async ({ browser }) => {
  const context = await browser.newContext({
    hasTouch: true,
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  })
  const page = await context.newPage()
  await page.goto("/")
  const b = page.locator(".art-hit")
  await b.tap()
  await expect(b).toHaveAttribute("aria-pressed", "true")
  await b.tap()
  await expect(b).toHaveAttribute("aria-pressed", "false")
  await context.close()
})

test("the active pill travels inside the navigation capsule", async ({ page }) => {
  await page.goto("/playground")
  await page.waitForLoadState("networkidle")
  const pill = page.locator("nav .nav-pill")
  const start = (await pill.boundingBox())!
  await page.evaluate(() => {
    const samples: number[] = []
    const end = performance.now() + 1500
    function sample() {
      const el = document.querySelector(".nav-pill")
      if (el) samples.push(el.getBoundingClientRect().left)
      if (performance.now() < end) requestAnimationFrame(sample)
    }
    Reflect.set(window, "pillSamples", samples)
    sample()
  })
  await page.locator("nav").getByText("About").click()
  await expect(page.locator('nav [aria-current]')).toHaveText("About")
  await page.waitForTimeout(650)
  const end = (await pill.boundingBox())!
  const samples: number[] = await page.evaluate(() => Reflect.get(window, "pillSamples"))
  expect(samples.some((x) => x > start.x + 1 && x < end.x - 1)).toBe(true)
  expect(Math.abs(start.y - end.y)).toBeLessThan(2)
  await page.locator("nav").getByText("Projects").click()
  await expect(page.locator("nav [aria-current]")).toHaveText("Projects")
  await page.locator(".brand").click()
  await expect(pill).toHaveCSS("opacity", "0")
})
