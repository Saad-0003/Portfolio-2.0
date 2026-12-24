import { expect, test } from "@playwright/test"

test("hero labels clear the header on scroll, resize and return at every width", async ({
  page, browserName,
}) => {
  await page.setViewportSize({ width: 390, height: 640 })
  await page.goto("/")
  const name = page.locator(".brand span")
  const home = page.getByRole("link", { name: /Saad Ali.*Home/ })
  const nav = page.locator("nav")
  const footer = page.locator(".hero footer")
  await expect(name).toBeVisible()
  await expect(footer).toHaveCSS("opacity", "1")
  await expect(page.locator(".project-deck")).toBeAttached()
  const start = (await nav.boundingBox())!.y
  await page.evaluate(() => scrollTo(0, 120))
  await expect(name).toBeHidden()
  await expect.poll(async () => (await nav.boundingBox())!.y).toBeLessThan(start - 34)
  for (const [width, height] of [
    [390, 640], [320, 485], [430, 500], [768, 820], [844, 390],
    [1025, 560], [1440, 900], [1920, 1080],
  ]) {
    await page.setViewportSize({ width, height })
    await page.evaluate(() => scrollTo(0, 120))
    await expect(name).toBeVisible({ visible: width > 540 })
    const atGap = (gap: number) => page.evaluate((gap) => {
      const top = document.querySelector(".hero footer")!.getBoundingClientRect().top
      const bottom = document.querySelector("nav")!.getBoundingClientRect().bottom
      scrollBy(0, top - bottom - gap)
    }, gap)
    await atGap(52)
    await expect.poll(() => footer.evaluate(el => Number(getComputedStyle(el).opacity)))
      .toBeCloseTo(0.5, 1)
    await atGap(8)
    await expect(footer).toHaveCSS("opacity", "0")
    await atGap(-44)
    await expect(footer).toHaveCSS("opacity", "0")
    await expect(home).toBeInViewport({ ratio: 1 })
    await expect(nav).toBeInViewport({ ratio: 1 })
    if (browserName === "chromium") {
      await page.screenshot({ path: `evidence/overlap-${width}.png` })
    }
  }
  await page.setViewportSize({ width: 390, height: 640 })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await home.click()
  await expect(name).toBeVisible()
  await expect(footer).toHaveCSS("opacity", "1")
  await page.getByRole("link", { name: "Projects", exact: true }).click()
  await expect(footer).toHaveCSS("opacity", "0")
  await expect(nav).toHaveCSS("transition-duration", "0s")
  await page.setViewportSize({ width: 1440, height: 900 })
  await expect(name).toBeVisible()
  await page.locator("#projects").evaluate(el => el.scrollIntoView())
  await expect(footer).toHaveCSS("opacity", "0")
  await home.click()
  await expect(footer).toHaveCSS("opacity", "1")
})

test("short phone browser keeps the Home link and the content accessible", async ({
  page, browserName,
}) => {
  await page.setViewportSize({ width: 390, height: 614 })
  await page.goto("/#projects")
  const header = page.locator("nav")
  for (const [title, selector] of [
    ["Projects", ".project-deck li:not([inert]) img"],
    ["Playground", ".exhibition h1"],
    ["About", ".portrait"],
    ["Projects", ".project-deck li:not([inert]) img"],
  ]) {
    await header.getByText(title).click()
    const content = page.locator(selector)
    await expect(content).toBeInViewport()
    await expect(page.locator(".brand svg")).toBeVisible()
    await expect.poll(async () => (await header.boundingBox())!.y).toBeLessThan(18)
    expect((await content.boundingBox())!.y).toBeGreaterThan(56)
    if (title === "Projects" || title === "Playground") {
      const progress = page.locator(title === "Projects" ? ".project-dots" : ".reel-progress")
      if (title === "Playground") await expect(progress.locator("i")).toHaveCSS("width", "112px")
      const targets = progress.locator("button")
      await expect(targets).toHaveCount(3)
      for (const target of await targets.all()) {
        const box = (await target.boundingBox())!
        expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44)
      }
    }
    if (title === "Projects") await expect(page.locator(".hero footer")).toHaveCSS("opacity", "0")
    if (browserName === "chromium") {
      await page.waitForTimeout(350)
      await page.screenshot({ path: `evidence/compact-${title}.png` })
    }
  }
  await page.locator(".brand").click()
  await expect(page.locator(".brand span")).toBeVisible()
  await expect(page.locator(".brand span")).toHaveCSS("opacity", "1")
  await expect.poll(() => header.evaluate((el) => {
    const name = document.querySelector(".brand span")!.getBoundingClientRect()
    return el.getBoundingClientRect().top - name.bottom
  })).toBeGreaterThan(4)
  await expect(page.locator(".hero footer")).toHaveCSS("opacity", "1")
  if (browserName === "chromium") {
    await expect(page.locator(".surface.live")).toBeVisible()
    await page.screenshot({ path: "evidence/compact-home.png" })
  }
})
