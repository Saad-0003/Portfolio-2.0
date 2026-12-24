import { test, expect } from "@playwright/test"
import { readFileSync } from "node:fs"

test("contact links, simple email action and exact PDF", async ({ page, request }) => {
  await page.goto("/about")
  const urls = [
    "mailto:saadali16308@gmail.com",
    "https://github.com/Saad-0003",
    "https://www.linkedin.com/in/saadalix07/",
    "/resume/Saad-Ali-Resume.pdf",
  ]
  expect(
    await page
      .locator(".contact a")
      .evaluateAll((links) => links.map((a) => a.getAttribute("href"))),
  ).toEqual(urls)
  const pdf = await request.get(urls[3])
  expect(pdf.headers()["content-type"]).toContain("application/pdf")
  expect((await pdf.body()).equals(readFileSync("public" + urls[3]))).toBe(true)
  await page.waitForTimeout(500)
  await page.screenshot({ path: "evidence/about-" + test.info().project.name + ".png" })
  await expect(page.locator(".contact button")).toHaveCount(0)
  await expect(page.locator(".contact a").first().locator("svg")).toHaveCount(1)
  await page.setViewportSize({ width: 390, height: 844 })
  await page.waitForTimeout(350)
  await page.screenshot({ path: "evidence/about-phone-" + test.info().project.name + ".png" })
  const portrait = (await page.locator(".portrait").boundingBox())!
  const article = (await page.locator(".about article").boundingBox())!
  expect(portrait.y + portrait.height).toBeLessThanOrEqual(article.y)
  await expect(page.locator(".contact a").first()).toHaveAttribute("href", urls[0])
})

test("project URL remains selectable when clipboard access is unavailable", async ({ page }) => {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, "clipboard", { value: undefined }),
  )
  await page.goto("/projects/vend3d")
  await page.getByRole("button", {name: "Copy link"}).click()
  await expect(page.locator(".copy input")).toBeFocused()
  await expect(page.locator(".copy input")).toHaveValue(page.url())
})
