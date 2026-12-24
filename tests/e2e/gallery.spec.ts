import { expect, test } from "@playwright/test"
import { projects } from "../../src/content"

test("project previews, notes, connectors and category filters", async ({ page }) => {
  await page.goto("/#projects")
  const names = page.locator(".project-name")
  const card = page.locator(".project-stage .project-card")
  await expect(page.locator(".hero footer")).toContainText("GMT+5")
  await expect(page.locator(".hero footer")).toContainText(/© \d{4} Saad Ali/)
  await expect(names).toHaveCount(projects.length)
  await expect(card).toHaveCount(0)
  const widths = new Set<number>()
  for (const [i, project] of projects.entries()) {
    await names.nth(i).hover()
    await expect(card).toHaveAttribute("href", "/projects/" + project.slug)
    widths.add(await card.evaluate((el: HTMLElement) => el.offsetWidth))
    await expect(page.locator(".project-line circle")).toHaveCount(2)
    await expect(page.locator(".project-note:visible")).toHaveText(project.note)
    await card.locator("img").evaluate((img: HTMLImageElement) => img.decode())
    await expect.poll(() => page.evaluate(() => {
      const line = document.querySelector(".project-line")!.getBoundingClientRect()
      const dot = document.querySelector(".project-line circle:last-child")!
      const card = document.querySelector(".project-stage .project-card")!.getBoundingClientRect()
      return Math.abs(line.top + Number(dot.getAttribute("cy")) - card.top - card.height / 2)
    })).toBeLessThan(2)
  }
  expect([...widths]).toEqual([600])
  const filter = (name: string) => page.getByRole("button", { name, exact: true })
  await filter("End-to-end").click()
  await expect(names).toHaveCount(2)
  await filter("AI Native").click()
  await expect(names).toHaveCount(1)
  await expect(names).toContainText("FloodGuard AI")
  await filter("Design System").click()
  await expect(names).toContainText("FloodGuard AI")
  await filter("3D").click()
  await expect(names).toContainText("Vend3D")
  await filter("3D").click()
  await expect(names).toHaveCount(projects.length)
})

test("keyboard previews remain usable with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/#projects")
  const name = page.locator(".project-name").first()
  await name.focus()
  await expect(page.locator(".project-line")).toBeVisible()
  await page.keyboard.press("Escape")
  await expect(page.locator(".project-line")).toHaveCount(0)
  // Windows WebKit skips links in its default Tab order.
  if (test.info().project.name === "webkit") await page.locator(".project-name").nth(1).focus()
  else await page.keyboard.press("Tab")
  await expect(page.locator(".project-stage .project-card")).toHaveAttribute("href", "/projects/floodguard")
  await page.keyboard.press("Enter")
  await expect(page.locator(".case h1")).toHaveText("FloodGuard AI")
})
