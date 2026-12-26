import { expect, test, type Page } from "@playwright/test"
import { projects } from "../../src/content"

async function openPage(page: Page, url: string) {
  await page.goto(url)
  // The headings and links render before hydration attaches pointer listeners.
  await expect(page.locator("footer time[datetime]").first()).toBeAttached()
}

test("the blue dot stays collapsed over both hero states", async ({ page }) => {
  await openPage(page, "/")
  const hero = page.locator(".art-hit")
  const cursor = page.locator(".site-cursor")
  await hero.hover()
  await expect(cursor).toHaveAttribute("data-mode", "idle")
  await expect(cursor).toHaveCSS("width", "11px")
  await expect(cursor).toHaveCSS("height", "11px")
  await expect(cursor).toHaveCSS("background-color", "rgb(31, 73, 196)")
  await hero.click()
  await expect(hero).toHaveAttribute("aria-pressed", "true")
  await expect(cursor).toHaveAttribute("data-mode", "idle")
})

test("navigation and console controls open the ring, photos show blue captions", async ({ page }) => {
  await openPage(page, "/about")
  const cursor = page.locator(".site-cursor")
  const link = page.getByRole("navigation").getByText("Projects")
  const screen = page.locator("[data-screen]")
  const next = page.getByRole("button", { name: "Next photo" })
  await page.locator("h1").hover()
  await expect(cursor).toHaveAttribute("data-mode", "idle")
  await link.hover()
  await expect(link).toHaveCSS("cursor", "none")
  await expect(cursor).toHaveCSS("width", "34px")
  await expect(cursor).toHaveCSS("height", "34px")
  await expect(cursor).toHaveCSS("border-radius", "999px")
  await expect(screen).toHaveAttribute("data-effect", "halftone")
  await screen.hover()
  await expect(cursor).toHaveText("High up in the mountains")
  await expect(cursor).toHaveCSS("height", "28px")
  await expect(cursor).toHaveCSS("background-color", "rgb(31, 73, 196)")
  await next.hover()
  await expect(next).toHaveCSS("cursor", "none")
  await expect(cursor).toHaveAttribute("data-mode", "link")
  await next.click()
  await expect(cursor).toHaveCSS("width", "34px")
  await expect(screen).toHaveAttribute("data-cursor-label", "Making connections")
  await screen.hover()
  await expect(cursor).toHaveText("Making connections")
  await expect(cursor).toHaveCSS("background-color", "rgb(31, 73, 196)")
  await link.hover()
  await expect(cursor).toHaveAttribute("data-mode", "link")
  await page.keyboard.press("Tab")
  await expect(cursor).toBeHidden()
  await expect(link).toHaveCSS("cursor", "pointer")
})

test("the project label replaces the pointer through pinning and navigation", async ({ page }) => {
  await openPage(page, "/#projects")
  const name = page.locator(".project-name").first()
  const cursor = page.locator(".site-cursor")
  const colors = ["rgb(255, 218, 80)", "rgb(37, 75, 218)", "rgb(255, 86, 183)"]
  for (const [i, project] of projects.entries()) {
    await page.locator(".project-name").nth(i).hover()
    await expect(cursor).toHaveAttribute("data-mode", "note")
    await expect(cursor).toHaveText(project.note)
    await expect(cursor).toHaveCSS("background-color", colors[i])
  }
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
  await expect(page.locator(".site-cursor")).toBeHidden()
})

test.describe("touch input", () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } })

  test("tapping the theme control leaves no mouse overlay", async ({ page }) => {
    await openPage(page, "/about")
    await page.getByLabel(/Toggle light and dark theme/).tap()
    await expect(page.locator("html")).toHaveClass(/light/)
    await expect(page.locator(".site-cursor")).toBeHidden()
  })
})
