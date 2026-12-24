import { test, expect } from "@playwright/test"

test("phone gallery uses native horizontal swipes and remembers the selected project", async ({
  browser, browserName,
}) => {
  test.skip(browserName !== "chromium")
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })
  const page = await context.newPage()
  await page.goto("/#projects")
  const track = page.locator(".reel-track")
  const active = track.locator("[aria-current] h3")
  await expect(active).toHaveText("Vend3D")
  await expect(active).toBeInViewport()
  await page.waitForTimeout(550)
  await page.screenshot({path: "evidence/projects-phone.png"})
  const session = await context.newCDPSession(page)
  const start = await track.boundingBox()
  const y = start!.y + 130
  await session.send("Input.dispatchTouchEvent", {
    type: "touchStart", touchPoints: [{ x: 326, y }],
  })
  for (let i = 1; i <= 12; i++) {
    // Slow down before lifting. A synthetic fling can consume the next tap
    // to stop inertia even after the scroll offset has reached its target.
    const progress = 1 - (1 - i / 12) ** 2
    await session.send("Input.dispatchTouchEvent", {
      type: "touchMove", touchPoints: [{ x: 326 - 252 * progress, y }],
    })
    await page.waitForTimeout(18)
  }
  await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
  await expect(active).toHaveText("FloodGuard AI")
  // Selection updates at the midpoint. Wait for the native snap before tapping.
  await expect.poll(() => track.evaluate((el) =>
    Math.abs(el.scrollLeft - (el.scrollWidth - el.clientWidth) / 2),
  )).toBeLessThan(2)
  await page.screenshot({path: "evidence/projects-swipe.png"})
  await active.tap()
  await expect(page).toHaveURL(/projects\/floodguard/)
  await page.goBack()
  await expect(active).toHaveText("FloodGuard AI")
  await expect(active).toBeInViewport()
  await page.getByRole("button", { name: "Index" }).tap()
  await expect(page.locator(".compact [aria-current] strong")).toHaveText("FloodGuard AI")
  await page.getByRole("button", { name: "Gallery" }).tap()
  await expect(active).toBeInViewport()
  await expect(active).toHaveText("FloodGuard AI")
  await context.close()
})

test("a touch release between snap points recovers without scrollend", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium")
  await page.setViewportSize({ width: 390, height: 844 })
  await page.goto("/#projects")
  const track = page.locator(".reel-track")
  await expect(track).toBeInViewport()
  // Simulate an interrupted native snap at the observed release offset.
  await track.evaluate((el) => {
    el.style.scrollSnapType = "none"
    el.scrollLeft = 237
    el.dispatchEvent(new TouchEvent("touchend", { bubbles: true }))
  })
  await expect.poll(() => track.evaluate((el) =>
    Math.abs(el.scrollLeft - (el.scrollWidth - el.clientWidth) / 2),
  )).toBeLessThan(2)
  await expect(track.locator("[aria-current] h3")).toHaveText("FloodGuard AI")
})

test("project controls and keyboard work through tablet rotation", async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 1024 })
  await page.goto("/#projects")
  const active = page.locator(".reel-track [aria-current]")
  await expect(active).toBeInViewport()
  await expect(page.getByRole("button", { name: /^(Next|Previous) project/ })).toHaveCount(0)
  await page.getByRole("button", { name: /Show project 2/ }).click()
  await expect(active).toContainText("FloodGuard AI")
  await page.waitForTimeout(550)
  await page.screenshot({ path: "evidence/projects-tablet.png" })
  await active.press("ArrowRight")
  await expect(active).toContainText("SmartAid")
  await expect(page.getByRole("button", { name: /Show project 3/ })).toHaveAttribute("aria-current", "true")
  await page.getByLabel(/theme/).click()
  for (const [width, height] of [[1024, 768], [844, 390], [360, 800], [320, 640]]) {
    await page.setViewportSize({ width, height })
    await page.locator("#projects").evaluate(el => el.scrollIntoView())
    await page.waitForTimeout(500)
    await expect(active).toContainText("SmartAid")
    await expect(active).toBeInViewport()
    const offset = await page.locator(".reel-count").evaluate((el) => {
      const box = el.getBoundingClientRect()
      return box.left + box.width / 2 - document.documentElement.clientWidth / 2
    })
    expect(Math.abs(offset)).toBeLessThan(1)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await page.screenshot({ path: "evidence/projects-" + width + "-" + test.info().project.name + ".png" })
  }
  await page.getByRole("button", { name: /Show project 2/ }).click()
  await expect(active).toContainText("FloodGuard AI")
})

test("About keeps circular ends and even spacing inside the navigation", async ({ page, browserName }) => {
  await page.goto("/about")
  const pill = page.locator(".nav-pill[data-active]")
  await expect(pill).toBeVisible()
  for (const width of [320, 375, 425, 768, 1440]) {
    await page.setViewportSize({ width, height: 844 })
    await expect.poll(() => pill.evaluate((indicator) => {
      const nav = indicator.closest("nav")!.getBoundingClientRect()
      const rect = indicator.getBoundingClientRect()
      const style = getComputedStyle(indicator)
      const gaps = [rect.top - nav.top, nav.bottom - rect.bottom, nav.right - rect.right]
      return gaps.every((gap) => Math.abs(gap - 3) < 0.1) &&
        parseFloat(style.borderRadius) >= rect.height / 2 && style.transform === "none"
    })).toBe(true)
    if (width === 425) await page.getByLabel(/theme/).click()
    await page.waitForTimeout(380)
    await page.locator("nav").screenshot({ path: `evidence/nav-${width}-${browserName}.png` })
  }
})

test("the Projects indicator stays inside the navbar on hash jumps and route changes", async ({ page }) => {
  await page.goto("/")
  await page.waitForLoadState("networkidle")
  await page.evaluate(() => {
    const samples: number[][] = []
    Reflect.set(window, "indicatorBounds", samples)
    function check() {
      const bar = document.querySelector("nav")!.getBoundingClientRect()
      const pill = document.querySelector(".nav-pill")!
      if (Number(getComputedStyle(pill).opacity) > 0.01) {
        const rect = pill.getBoundingClientRect()
        samples.push([rect.left - bar.left, bar.right - rect.right, rect.top - bar.top, bar.bottom - rect.bottom])
      }
      if (samples.length < 600) requestAnimationFrame(check)
    }
    check()
  })
  for (const title of ["Projects", "Playground", "Projects", "About", "Projects"]) {
    const link = page.locator("nav").getByText(title)
    await link.click()
    await expect(link).toHaveAttribute("aria-current", "page")
    await page.waitForTimeout(430)
    const target = (await link.boundingBox())!
    const pill = (await page.locator(".nav-pill").boundingBox())!
    expect(Math.abs(pill.x - target.x)).toBeLessThan(1.5)
    expect(Math.abs(pill.width - target.width)).toBeLessThan(1.5)
  }
  const samples: number[][] = await page.evaluate(() => Reflect.get(window, "indicatorBounds"))
  expect(samples.length).toBeGreaterThan(10)
  expect(samples.every(([l, r, t, b]) => Math.min(l, r, t, b) >= 3)).toBe(true)
})
