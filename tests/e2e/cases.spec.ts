import { test, expect } from "@playwright/test"
import { projects } from "../../src/content"

test("project footers follow the tablet breakpoint and both return links have arrows", async ({ page }) => {
  for (const route of ["/#projects", "/projects/vend3d"]) {
    await page.goto(route)
    const footer = page.locator(":is(.project-screen, .case-page) > footer")
    await expect(footer).toHaveCount(1)
    for (const width of [390, 768, 1024, 1025, 1440]) {
      await page.setViewportSize({ width, height: 890 })
      await expect(footer).toBeVisible({ visible: width > 1024 })
    }
    if (route === "/projects/vend3d") {
      const links = page.getByRole("link", { name: "Back to projects" })
      await expect(links).toHaveCount(2)
      await expect(links.locator("svg[aria-hidden=true]")).toHaveCount(2)
    }
  }
})

test("pinned cards and filtered names return on Back", async ({ page }) => {
  await page.goto("/#projects")
  await page.getByRole("button", { name: "End-to-end" }).click()
  const name = page.locator(".project-name").first()
  await name.click()
  await page.mouse.move(8, 8)
  const card = page.locator(".project-stage .project-card")
  await expect(card).toHaveAttribute("href", "/projects/floodguard")
  await card.click()
  await expect(page.locator("h1")).toHaveText("FloodGuard AI")
  await page.goBack()
  await expect(name).toContainText("FloodGuard AI")
  await expect(card).toHaveAttribute("href", "/projects/floodguard")
  await page.goForward()
  await expect(page.locator("h1")).toHaveText("FloodGuard AI")
})

test("Back to projects restores only the selected categories with the pinned card", async ({ page }) => {
  await page.goto("/#projects")
  const filter = (name: string) => page.getByRole("button", { name, exact: true })
  const selected = page.locator(".project-filters [aria-pressed=true]")
  const names = page.locator(".project-name")
  const card = page.locator(".project-stage .project-card")
  const back = page.getByRole("link", { name: "Back to projects" })

  await filter("End-to-end").click()
  await names.last().click()
  await card.click()
  await expect(page.locator("h1")).toHaveText("SmartAid")
  await back.first().click()
  await expect(selected).toHaveText(["End-to-end"])
  await expect(names).toHaveCount(2)
  await expect(card).toHaveAttribute("data-slug", "smartaid")

  await filter("AI Native").click()
  await names.first().click()
  await names.first().click()
  await expect(page.locator("h1")).toHaveText("FloodGuard AI")
  await page.reload()
  await back.last().click()
  await expect(selected).toHaveText(["AI Native", "End-to-end"])
  await expect(names).toHaveCount(1)
  await expect(card).toHaveAttribute("data-slug", "floodguard")

  await filter("AI Native").click()
  await filter("End-to-end").click()
  await names.nth(1).click()
  await card.click()
  await back.first().click()
  await expect(card).toHaveAttribute("data-slug", "floodguard")
  await expect(selected).toHaveCount(0)
  await expect(names).toHaveCount(projects.length)
})

for (const mobile of [false, true]) {
  test("both return links reopen the right " + (mobile ? "mobile" : "desktop") + " card", async ({ browser }) => {
    const context = await browser.newContext({
      viewport: mobile ? { width: 390, height: 844 } : { width: 1366, height: 768 },
      hasTouch: mobile,
    })
    const page = await context.newPage()
    const card = page.locator(mobile ? ".project-deck li:not([inert]) a" : ".project-stage .project-card")
    const selected = page.locator(mobile ? ".project-dots [aria-current]" : ".project-name[data-pinned]")
    const back = page.getByRole("link", { name: "Back to projects" })
    for (const project of projects.slice(1)) {
      const path = "/projects/" + project.slug
      await page.goto(path)
      for (const link of [back.first(), back.last()]) {
        await expect(page.locator("h1")).toHaveText(project.title)
        if (mobile) await link.tap()
        else await link.click()
        await expect(page).toHaveURL("/#projects")
        await expect(card).toHaveAttribute("href", path)
        await expect(card).toBeInViewport({ ratio: .95 })
        await expect(mobile ? card : selected).toBeFocused()
        if (mobile) await expect(selected).toHaveAttribute("aria-label", "Show " + project.title)
        else await expect(selected).toHaveAttribute("data-slug", project.slug)
        if (mobile) await card.tap()
        else await card.click()
        await expect(page).toHaveURL(path)
      }
    }
    await context.close()
  })
}

test("case studies, share, reload, direct return and 404", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (s: string) => Reflect.set(window, "share", s) },
    }),
  )
  for (const project of projects) {
    const url = "/projects/" + project.slug
    await page.goto(url)
    await page.reload()
    await expect(page.locator("h1")).toHaveText(project.title)
    await page.getByRole("button", { name: "Copy link" }).click()
    await expect.poll(() => page.evaluate(() => Reflect.get(window, "share"))).toBe(page.url())
    await expect(page.locator(".case img")).toHaveCount(0)
    await expect(page.locator(".lede")).toHaveText(project.summary)
    await expect(page.getByRole("link", { name: "Source on GitHub" })).toHaveAttribute("href", project.repo)
    const live = page.getByRole("link", { name: "Visit live site" })
    if (project.demo) await expect(live).toHaveAttribute("href", project.demo)
    else await expect(live).toHaveCount(0)
    await page.screenshot({
      path: "evidence/" + project.slug + "-" + test.info().project.name + ".png",
    })
  }
  await page.getByText("Back to projects").first().click()
  await expect(page.locator("#projects")).toBeInViewport()
  for (const route of ["projects", "playground"])
    expect((await page.goto("/" + route + "/absent"))?.status()).toBe(404)
})
