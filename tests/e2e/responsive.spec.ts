import { expect, test, type Page } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"
import { studies } from "../../src/content"

const phone = { width: 390, height: 844 }
const tablet = { width: 768, height: 1024 }
const landscape = { width: 1024, height: 768 }
const desktop = { width: 1025, height: 560 }

async function centered(page: Page, title: string) {
  const current = page.locator(".exhibits a[aria-current]")
  const study = studies.find(entry => entry.title === title)!
  await expect(current).toHaveAccessibleName(`${study.title} ${study.cue}`)
  await expect(page.locator("footer")).toHaveCount(0)
  const offset = await page.locator(".reel-count").evaluate((el) => {
    const box = el.getBoundingClientRect()
    return box.left + box.width / 2 - document.documentElement.clientWidth / 2
  })
  expect(Math.abs(offset)).toBeLessThan(1)
  await expect.poll(() => current.evaluate((a) => {
    const box = a.getBoundingClientRect()
    return Math.abs(box.left + box.width / 2 - document.documentElement.clientWidth / 2)
  })).toBeLessThan(2)
}

test("Playground keyboard, rotation, selection and desktop grid", async ({ page, browserName }) => {
  await page.setViewportSize(tablet)
  await page.goto("/playground")
  await centered(page, "Double Vortex")
  await expect(page.getByRole("button", { name: /^(Next|Previous) experiment/ })).toHaveCount(0)
  const middle = page.getByRole("button", { name: /Show experiment 2/ })
  await middle.click()
  await centered(page, "Living Fabric")
  await page.screenshot({ path: "evidence/studies-tablet-" + browserName + ".png" })
  const current = page.locator(".exhibits a[aria-current]")
  await current.press("ArrowRight")
  await centered(page, "Ink Bloom")
  await expect(current).toBeFocused()
  await expect(page.getByRole("button", { name: /Show experiment 3/ })).toHaveAttribute("aria-current", "true")
  await page.getByLabel(/theme/).click()
  for (const size of [landscape, { width: 844, height: 390 }, { width: 320, height: 640 }]) {
    await page.setViewportSize(size)
    await centered(page, "Ink Bloom")
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(size.width)
    await page.waitForTimeout(400)
    await page.screenshot({ path: "evidence/studies-" + size.width + "-" + browserName + ".png" })
  }
  await middle.click()
  await centered(page, "Living Fabric")
  await page.setViewportSize(desktop)
  await expect(middle).toHaveCount(0)
  await expect(page.locator("footer")).toHaveCount(0)
  const canvases = page.locator(".exhibits canvas")
  await expect(canvases).toHaveCount(3)
  await expect.poll(() => canvases.evaluateAll((nodes) => {
    const boxes = nodes.map((n) => n.getBoundingClientRect())
    return boxes.every((r) => r.top === boxes[0].top && Math.abs(r.width / r.height - 1.65) < 0.01)
  })).toBe(true)
  await page.setViewportSize(landscape)
  await centered(page, "Living Fabric")
})

test("Playground animates only the current preview and honors reduced motion", async ({ page }) => {
  await page.setViewportSize(phone)
  await page.goto("/playground")
  await centered(page, "Double Vortex")
  const samples = () => page.locator(".exhibits canvas").evaluateAll((nodes) =>
    nodes.map((c) => (c as HTMLCanvasElement).toDataURL().length))
  await page.waitForTimeout(400)
  const first = await samples()
  await expect.poll(async () => (await samples())[0]).not.toBe(first[0])
  expect((await samples()).slice(1)).toEqual(first.slice(1))
  await page.getByRole("button", { name: /Show experiment 2/ }).click()
  await centered(page, "Living Fabric")
  const second = await samples()
  await expect.poll(async () => (await samples())[1]).not.toBe(second[1])
  expect((await samples())[0]).toEqual(second[0])
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.getByRole("button", { name: /Show experiment 3/ }).click()
  await centered(page, "Ink Bloom")
  const idle = await samples()
  await page.waitForTimeout(350)
  expect(await samples()).toEqual(idle)
})

test("both return paths restore the experiment", async ({ page, browserName }) => {
  await page.setViewportSize(phone)
  await page.goto("/playground")
  await centered(page, "Double Vortex")
  await page.waitForTimeout(400)
  await page.screenshot({ path: "evidence/studies-phone-" + browserName + ".png" })
  await page.getByRole("button", { name: /Show experiment 2/ }).click()
  await centered(page, "Living Fabric")
  for (const back of ["link", "history"]) {
    await page.locator(".exhibits a[aria-current]").click()
    await expect(page).toHaveURL(/playground\/living-fabric$/)
    await expect(page.locator(".experiment canvas")).toBeVisible()
    await expect(page.locator("footer")).toHaveCount(0)
    if (back === "link") await page.getByText("Back to Playground").click()
    else await page.goBack()
    await centered(page, "Living Fabric")
    await expect(page.locator(".exhibits a[aria-current]")).toBeFocused()
  }
})

test("native swipes on a preview allow vertical page scrolling", async ({ browserName, browser }) => {
  test.skip(browserName !== "chromium")
  const page = await browser.newPage({ viewport: { width: 390, height: 560 }, hasTouch: true })
  await page.goto("/playground")
  await centered(page, "Double Vortex")
  const session = await page.context().newCDPSession(page)
  async function swipe(dx: number, dy: number) {
    for (let i = 0; i <= 12; i++) {
      await session.send("Input.dispatchTouchEvent", {
        type: i ? "touchMove" : "touchStart",
        touchPoints: [{ x: 320 + dx * i / 12, y: 380 + dy * i / 12 }],
      })
      await page.waitForTimeout(18)
    }
    await session.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] })
  }
  await swipe(-250, 0)
  await centered(page, "Living Fabric")
  expect(await page.evaluate(() => scrollY)).toBe(0)
  await swipe(0, -160)
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(20)
  await centered(page, "Living Fabric")
  await page.locator(".exhibits a[aria-current]").tap()
  await expect(page).toHaveURL(/playground\/living-fabric$/)
  await page.goBack()
  await centered(page, "Living Fabric")
  await page.goto("/about")
  const toggle = page.getByRole("button", { name: "Links", exact: true })
  await toggle.tap()
  await expect(page.getByRole("link", { name: "Résumé" })).toBeInViewport({ ratio: 0.99 })
  await toggle.tap()
  await expect(toggle).toHaveAttribute("aria-expanded", "false")
  await page.close()
})

test("Links disclosure, focus order, short screens and desktop contacts", async ({ page, browserName }) => {
  await page.setViewportSize(phone)
  await page.goto("/about")
  const toggle = page.getByRole("button", { name: "Links", exact: true })
  const links = page.locator(".contact").getByRole("link")
  await expect(toggle).toHaveAttribute("aria-expanded", "false")
  await expect(toggle).toHaveAttribute("aria-controls", "contact-links")
  await expect(links).toHaveCount(0)
  const closed = (await toggle.boundingBox())!
  expect(closed.width).toBeLessThan(100)
  await toggle.press("Enter")
  await expect(toggle).toHaveAttribute("aria-expanded", "true")
  const phoneContacts = ["Email", "GitHub", "Résumé"]
  const allContacts = ["Email", "GitHub", "LinkedIn", "Résumé"]
  await expect(links).toHaveText(phoneContacts)
  await expect(links.last()).toBeInViewport({ ratio: 0.99 })
  await page.waitForTimeout(350)
  await page.screenshot({ path: "evidence/links-phone-" + browserName + ".png" })
  if (browserName !== "webkit") {
    for (const name of phoneContacts) {
      await page.keyboard.press("Tab")
      await expect(page.getByRole("link", { name, exact: true })).toBeFocused()
    }
  }
  for (const width of [320, 360, 375, 425, 540, 560, 561, 768, 1024]) {
    await page.setViewportSize({ width, height: 844 })
    await expect(links).toHaveText(width <= 560 ? phoneContacts : allContacts)
    await expect.poll(() => links.evaluateAll((items) => {
      const tray = document.querySelector(".contact-drawer")!.getBoundingClientRect()
      const button = document.querySelector(".contact-drawer button")!.getBoundingClientRect()
      const rects = items.map((a) => a.getBoundingClientRect())
      return rects.every((r, i) =>
        r.height >= 44 && r.width >= 44 && r.top === button.top &&
        r.left >= (i ? rects[i - 1] : button).right && r.right <= tray.right,
      )
    })).toBe(true)
  }
  await links.last().press("Escape")
  await expect(toggle).toBeFocused()
  await expect(links).toHaveCount(0)
  await toggle.press("Enter")
  await expect(links).toHaveCount(4)
  await toggle.press("Space")
  await expect(links).toHaveCount(0)
  await expect(toggle).toBeFocused()
  await page.getByLabel(/theme/).click()
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.setViewportSize({ width: 640, height: 360 })
  await toggle.click()
  await expect(links.last()).toBeInViewport({ ratio: 0.99 })
  expect(await page.locator("#contact-links").evaluate((el) => getComputedStyle(el).transitionDuration)).toBe("0s")
  await page.setViewportSize(landscape)
  await expect(toggle).toBeVisible()
  await page.evaluate(() => scrollTo(0, 0))
  await page.screenshot({ path: "evidence/links-tablet-" + browserName + ".png", fullPage: true })
  await toggle.click()
  await expect(links).toHaveCount(0)
  await page.setViewportSize(desktop)
  await expect(toggle).toHaveCount(0)
  await expect(links).toHaveText(allContacts)
  await links.first().focus()
  await expect(links.first()).toBeFocused()
})

test("mobile axe checks in both themes", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium")
  await page.setViewportSize(phone)
  for (const route of ["/playground", "/about"]) {
    await page.goto(route)
    for (const expanded of route === "/about" ? [false, true] : [false]) {
      if (expanded) await page.getByRole("button", { name: "Links", exact: true }).click()
      for (let i = 0; i < 2; i++) {
        await page.waitForTimeout(500)
        const result = await new AxeBuilder({ page }).analyze()
        expect(result.violations.map((v) => [v.id, v.nodes[0].target])).toEqual([])
        await page.getByLabel(/theme/).click()
      }
    }
  }
})
