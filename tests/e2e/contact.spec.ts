import { test, expect } from "@playwright/test"
import { readFileSync } from "node:fs"

test("contact links, simple email action and exact PDF", async ({ page, request }) => {
  await page.goto("/about")
  await expect(page.locator(".contact p")).toHaveText("saadali16308@gmail.com")
  await expect(page.locator(".contact a").first()).toHaveAccessibleName("recruit, or just say hi")
  await expect(page.locator(".about header p")).toHaveText(/^Software developer/)
  const urls = [
    "mailto:saadali16308@gmail.com",
    "https://github.com/Saad-0003",
    "https://www.linkedin.com/in/saadalix07/",
    "/resume/Saad-Ali-Resume.pdf",
  ]
  expect(
    await page
      .locator(".contact a")
      .evaluateAll((links) => links.map((a) => a.getAttribute("href"))),
  ).toEqual(urls)
  const pdf = await request.get(urls[3])
  expect(pdf.headers()["content-type"]).toContain("application/pdf")
  expect((await pdf.body()).equals(readFileSync("public" + urls[3]))).toBe(true)
  await page.waitForTimeout(500)
  await page.screenshot({ path: "evidence/about-" + test.info().project.name + ".png" })
  await expect(page.locator(".contact button")).toHaveCount(0)
  await expect(page.locator(".contact a").first().locator("svg")).toHaveCount(1)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(350)
  await page.screenshot({ path: "evidence/about-phone-" + test.info().project.name + ".png" })
  const portrait = (await page.locator(".portrait").boundingBox())!
  const article = (await page.locator(".about article").boundingBox())!
  expect(portrait.y + portrait.height).toBeLessThanOrEqual(article.y)
  await expect(page.locator(".contact a").first()).toHaveAttribute("href", urls[0])
})

test("About keeps the full biography and console in both themes", async ({ page }) => {
  await page.goto("/about")
  await page.emulateMedia({ reducedMotion: "reduce" })
  for (const theme of ["dark", "light"]) {
    if (theme === "light") await page.getByLabel(/theme/).click()
    await expect(page.locator("html")).toHaveClass(new RegExp(theme))
    for (const width of [320, 375, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: width === 320 ? 568 : 900 })
      await expect(page.locator(".about article")).toContainText("FloodGuard AI")
      await expect(page.locator("footer time")).toBeVisible({ visible: width > 1024 })
      await expect(page.locator("footer .compact-zone")).toBeVisible({ visible: width <= 1024 })
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
      const screen = page.locator("[data-screen]")
      await expect.poll(async () => (await screen.boundingBox())!.width).toBeCloseTo(194 * (width < 741 ? 338 : 358) / 368, 0)
      await page.screenshot({ path: `evidence/about-${theme}-${width}.png`, fullPage: true })
    }
  }
})

test("About keeps scrolling text below the full width of the navigation", async ({ page }) => {
  await page.goto("/about")
  await page.emulateMedia({ reducedMotion: "reduce" })
  for (const width of [320, 390, 1440]) {
    await page.setViewportSize({ width, height: 780 })
    await page.locator(".about header").evaluate(node => {
      window.scrollBy(0, node.getBoundingClientRect().top + 8)
    })
    const shade = await page.locator(".about").evaluate(node => {
      const style = getComputedStyle(node, "::before")
      return {
        position: style.position, width: parseFloat(style.width), height: parseFloat(style.height),
        blur: style.backdropFilter, pointerEvents: style.pointerEvents,
      }
    })
    expect(shade).toMatchObject({ position: "fixed", width, blur: "blur(12px)", pointerEvents: "none" })
    const nav = (await page.locator("nav").boundingBox())!
    expect(shade.height).toBeGreaterThan(nav.y + nav.height)
    await page.getByLabel(/theme/).click()
    await page.screenshot({ path: `evidence/about-scroll-${width}.png`, clip: { x: 0, y: 0, width, height: 210 } })
  }
})

test("shared footers switch between the compact zone and live clock at tablet width", async ({ page }) => {
  await page.goto("/")
  const footer = page.locator(".hero footer")
  const zone = footer.locator(".compact-zone")
  const clock = footer.locator(".local-time")
  await expect(zone).toHaveText("Pakistan · GMT+5")
  for (const width of [320, 390, 768, 1024, 1025, 1440, 1024]) {
    await page.setViewportSize({ width, height: 800 })
    await expect(zone).toBeVisible({ visible: width <= 1024 })
    await expect(clock).toBeVisible({ visible: width > 1024 })
    if (width > 1024) await expect(clock).toContainText(/My local time \d{2}:\d{2}:\d{2} [AP]M GMT\+5/)
    await footer.screenshot({ path: `evidence/footer-${width}.png` })
  }
})

test("shared footers tick in Pakistan time across midnight", async ({ page }) => {
  await page.clock.install({ time: new Date("2026-12-31T18:59:00Z") })
  await page.clock.pauseAt(new Date("2026-12-31T18:59:59Z"))
  await page.goto("/")
  const clocks = page.locator("footer time")
  await expect(page.locator("footer").first()).toContainText("My local time")
  await expect(clocks).toHaveText(["11:59:59 PM", "11:59:59 PM"])
  await page.clock.runFor(1000)
  await expect(clocks).toHaveText(["12:00:00 AM", "12:00:00 AM"])
  await expect(page.locator("footer").first()).toContainText("© 2027")
  for (const path of ["/about", "/projects/vend3d"]) {
    await page.goto(path)
    await expect(clocks).toHaveText("12:00:00 AM")
  }
})

test("project URL remains selectable when clipboard access is unavailable", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined }),
  )
  await page.goto("/projects/vend3d")
  await page.getByRole("button", {name: "Copy link"}).click()
  await expect(page.locator(".copy input")).toBeFocused()
  await expect(page.locator(".copy input")).toHaveValue(page.url())
})
