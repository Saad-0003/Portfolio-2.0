import { test, expect } from "@playwright/test"
import { projects } from "../../src/content"

test("gallery and index restore on Back", async ({ page }) => {
  await page.goto("/#projects")
  await page.getByLabel("Next project").click()
  await expect(page.locator(".caption h3")).toHaveText("FloodGuard AI")
  await page.waitForTimeout(700)
  await page.locator(".caption a").click()
  await expect(page.locator("h1")).toHaveText("FloodGuard AI")
  await page.goBack()
  await page.waitForSelector(".wheel-sticky", { timeout: 30000 })
  await expect(page.locator(".caption h3")).toHaveText("FloodGuard AI")
  await page.waitForTimeout(600)
  await expect(page.locator(".counter")).toHaveText("02 / 03")
  await page.getByRole("button", { name: "Index" }).click()
  await page.locator(".compact a").last().click()
  await expect(page.locator("h1")).toHaveText("SmartAid")
  await page.goBack()
  await expect(page.locator(".compact [aria-current] strong")).toHaveText("SmartAid")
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
    await expect(page.locator(".cover")).toBeVisible()
    await page.screenshot({
      path: "evidence/" + project.slug + "-" + test.info().project.name + ".png",
    })
  }
  await page.getByText("Back to projects").first().click()
  await expect(page.locator("#projects")).toBeInViewport()
  for (const route of ["projects", "playground"])
    expect((await page.goto("/" + route + "/absent"))?.status()).toBe(404)
})
