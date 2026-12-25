import { test, expect, type Locator } from "@playwright/test"

async function expectPillAt(control: Locator, selector = ".nav-pill") {
  await expect.poll(() => control.evaluate((el, selector) => {
    const pill = el.closest("nav")!.querySelector(selector + "[data-active]")
    if (!pill || Number(getComputedStyle(pill).opacity) === 0) return false
    const rect = pill.getBoundingClientRect()
    const target = el.getBoundingClientRect()
    return Math.abs(rect.left - target.left) < 1 && Math.abs(rect.right - target.right) < 1
  }, selector)).toBe(true)
}

test("only the theme toggle gets a second pill and links move the selection on activation", async ({ page }) => {
  await page.goto("/#projects")
  await expect(page).toHaveTitle("Saad Ali")
  const nav = page.locator("nav")
  const projects = nav.getByText("Projects")
  const playground = nav.getByText("Playground")
  const theme = nav.getByRole("button")
  const about = nav.getByText("About")
  const preview = nav.locator(".nav-preview")
  await expectPillAt(projects)
  for (const target of [playground, about, projects]) {
    await target.hover()
    await expect(preview).toHaveCSS("opacity", "0")
    await expectPillAt(projects)
    await expect(projects).toHaveAttribute("aria-current", "page")
    await expect(page).toHaveURL("/#projects")
  }
  await theme.hover()
  await expectPillAt(theme, ".nav-preview")
  await expectPillAt(projects)
  await theme.click()
  await expect(page.locator("html")).toHaveClass(/light/)
  await expectPillAt(theme, ".nav-preview")
  await expectPillAt(projects)
  await playground.hover()
  await expect(preview).toHaveCSS("opacity", "0")
  await expectPillAt(projects)
  await playground.click()
  await expect(page).toHaveURL("/playground")
  await expectPillAt(playground)
  await expect(preview).toHaveCSS("opacity", "0")
  await page.mouse.move(10, 150)
  await projects.focus()
  await page.keyboard.press("Tab")
  await page.keyboard.press("Tab")
  await expect(about).toBeFocused()
  await expect(preview).toHaveCSS("opacity", "0")
  await expectPillAt(playground)
  await expect(page).toHaveURL("/playground")
  await page.keyboard.press("Enter")
  await expect(page).toHaveURL("/about")
  await expectPillAt(about)
  await expect(preview).toHaveCSS("opacity", "0")
})

test("the theme highlight fades in place while About stays selected", async ({ page }) => {
  await page.goto("/about")
  const theme = page.getByRole("button", { name: "Toggle light and dark theme" })
  const highlight = theme.locator(".nav-preview")
  const about = page.locator("nav").getByText("About")
  await expectPillAt(about)
  await expect(highlight).toHaveCSS("transition-property", "opacity")
  await expect(highlight).toHaveCSS("opacity", "0")
  const { x, width } = (await theme.boundingBox())!
  const { y, height } = (await page.locator(".nav-pill").boundingBox())!
  const expectedHighlight = { x, y, width, height }
  expect(await highlight.boundingBox()).toEqual(expectedHighlight)
  await theme.click()
  await expect(page.locator("html")).toHaveClass(/light/)
  await expectPillAt(theme, ".nav-preview")
  await expectPillAt(about)
  await about.hover()
  await expect(highlight).toHaveCSS("opacity", "0")
  expect(await highlight.boundingBox()).toEqual(expectedHighlight)
  await expectPillAt(about)
})

test("touch theme feedback fades without changing the current section", async ({ browser }) => {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 }, hasTouch: true, reducedMotion: "reduce",
  })
  await page.goto("/playground")
  const nav = page.locator("nav")
  const theme = nav.getByRole("button")
  await expectPillAt(nav.getByText("Playground"))
  await theme.tap()
  await expectPillAt(theme, ".nav-preview")
  await expectPillAt(nav.getByText("Playground"))
  await expect(nav.locator(".nav-preview")).toHaveCSS("opacity", "0")
  await expectPillAt(nav.getByText("Playground"))
  await expect(page).toHaveURL("/playground")
  await page.close()
})

test("touch deck changes by scroll, tap and keyboard", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true })
  const page = await context.newPage()
  await page.goto("/#projects")
  const card = page.locator(".project-deck li:not([inert]) a")
  await expect(card).toContainText("Vend3D")
  await page.evaluate(() => scrollBy(0, 420))
  await expect(card).toContainText("FloodGuard AI")
  await expect(card).toBeInViewport()
  await page.getByRole("button", { name: "Show SmartAid" }).tap()
  await expect(card).toContainText("SmartAid")
  await page.getByRole("button", { name: "Show SmartAid" }).press("ArrowUp")
  await expect(card).toContainText("FloodGuard AI")
  await card.tap()
  await expect(page.locator("h1")).toHaveText("FloodGuard AI")
  await page.goBack()
  await expect(card).toContainText("FloodGuard AI")
  await context.close()
})

test("all layouts fit on resize and tablet taps can pin a preview", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 768, height: 1024 }, hasTouch: true })
  const page = await context.newPage()
  await page.goto("/#projects")
  await page.locator(".project-name").nth(1).tap()
  await expect(page.locator(".project-stage .project-card")).toBeInViewport()
  for (const [width, height] of [[1024, 768], [844, 390], [375, 812], [320, 568], [430, 932]]) {
    await page.setViewportSize({ width, height })
    await page.locator("#projects").evaluate(el => el.scrollIntoView())
    const selector = width < 720 ? ".project-deck li:not([inert]) a" : ".project-names"
    await expect(page.locator(selector)).toBeInViewport()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
  }
  await context.close()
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
