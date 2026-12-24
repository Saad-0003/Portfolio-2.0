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

test("About shortens the phone bio and keeps the footer on desktop only", async ({ page, browserName }) => {
  await page.goto("/about")
  const bio = page.locator(".about p")
  const footer = page.locator("footer")
  const full = await bio.innerText()
  const intro = "I’m a computer science student in Pakistan working on software and AI."
  expect(full).toContain("I like building interfaces")
  for (const [width, height] of [
    [320, 568], [375, 812], [425, 900], [560, 844], [561, 844],
    [768, 1024], [1024, 768], [1025, 768], [1440, 900],
  ]) {
    await page.setViewportSize({ width, height })
    await expect(bio).toHaveText(width <= 560 ? intro : full, { useInnerText: true })
    await expect(footer).toBeVisible({ visible: width > 1024 })
    if (width <= 560) {
      await expect(page.getByRole("button", { name: "Links", exact: true })).toBeInViewport({ ratio: 1 })
    }
    if (browserName === "chromium" && [320, 375, 425, 768, 1440].includes(width)) {
      if (width === 425) await page.getByLabel(/theme/).click()
      await page.waitForTimeout(400)
      await page.screenshot({ path: `evidence/about-layout-${width}.png` })
    }
  }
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
