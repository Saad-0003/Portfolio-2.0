import { test, expect } from "@playwright/test"
import { projects } from "../../src/content"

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
