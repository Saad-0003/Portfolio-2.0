import { expect, test, type Page } from "@playwright/test"
import { projects } from "../../src/content"

async function openPage(page: Page, url: string) {
  await page.goto(url)
  // The headings and links render before hydration attaches pointer listeners.
  await expect(page.locator("footer time[datetime]").first()).toBeAttached()
}

test("the mouse opens the hexagon on controls and leaves the photo console alone", async ({ page }) => {
  await openPage(page, "/about")
  const cursor = page.locator(".site-cursor")
  const shape = cursor.locator("svg")
  const link = page.getByRole("navigation").getByText("Projects")
  await page.locator("h1").hover()
  await expect(cursor).toHaveAttribute("data-mode", "idle")
  await expect(shape).toHaveCSS("fill-opacity", "1")
  await link.hover()
  await expect(link).toHaveCSS("cursor", "none")
  await expect(shape).toHaveCSS("fill-opacity", "0")
  await page.locator("[data-screen]").hover()
  await expect(shape).toBeHidden()
  const next = page.getByRole("button", { name: "Next photo" })
  await next.hover()
  await expect(next).toHaveCSS("cursor", "pointer")
  await expect(shape).toBeHidden()
  await link.hover()
  await expect(cursor).toHaveAttribute("data-mode", "link")
  await page.keyboard.press("Tab")
  await expect(shape).toBeHidden()
  await expect(link).toHaveCSS("cursor", "pointer")
})

test("the project label replaces the pointer through pinning and navigation", async ({ page }) => {
  await openPage(page, "/#projects")
  const name = page.locator(".project-name").first()
  const cursor = page.locator(".site-cursor")
  await name.hover()
  await expect(cursor).toHaveAttribute("data-mode", "note")
  await expect(cursor.locator(".project-note")).toHaveText(projects[0].note)
  await name.click()
  await expect(name).toHaveAttribute("data-pinned", "")
  await expect(page.locator(".project-note:visible")).toHaveCount(1)
  await page.locator(".project-stage .project-card").hover()
  await expect(cursor).toHaveAttribute("data-mode", "link")
  await name.click()
  await expect(page.locator(".case h1")).toHaveText(projects[0].title)
})

test("reduced motion keeps native pointers and the static project note", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await openPage(page, "/#projects")
  const name = page.locator(".project-name").first()
  await name.hover()
  await expect(name).toHaveCSS("cursor", "pointer")
  await expect(name.locator(".project-note")).toBeVisible()
  await expect(page.locator(".site-cursor svg")).toBeHidden()
})

test.describe("touch input", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })

  test("tapping the theme control leaves no mouse overlay", async ({ page }) => {
    await openPage(page, "/about")
    await page.getByLabel(/Toggle light and dark theme/).tap()
    await expect(page.locator("html")).toHaveClass(/light/)
    await expect(page.locator(".site-cursor svg")).toBeHidden()
  })
})
