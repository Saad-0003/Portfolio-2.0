import { test, expect } from "@playwright/test"
import AxeBuilder from "@axe-core/playwright"
import { studies, projects } from "../../src/content"

const urls = [
  "/",
  "/#projects",
  "/playground",
  "/about",
  ...studies.map((s) => "/playground/" + s.slug),
  ...projects.map((p) => "/projects/" + p.slug),
]
test("accessibility in both themes", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium")
  test.setTimeout(240000)
  const issues: string[] = []
  for (const url of urls) {
    await page.goto(url)
    await page.waitForTimeout(500)
    for (const color of ["dark", "light"]) {
      if (!(await page.locator("html").evaluate((el, c) => el.classList.contains(c), color))) {
        await page.getByLabel(/theme/).click()
        await page.waitForTimeout(500)
      }
      if (url === "/#projects") {
        await page.locator(".project-name").nth(1).focus()
        await expect(page.locator(".project-stage .project-card")).toBeVisible()
      }
      const res = await new AxeBuilder({ page }).analyze()
      for (const v of res.violations)
        issues.push(
          [url, color, v.id, v.nodes[0].target.join(), v.nodes[0].failureSummary].join(" "),
        )
    }
  }
  expect(issues).toEqual([])
})

test("deep links and local responses", async ({ page }) => {
  test.setTimeout(240000)
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(e.message))
  page.on("console", (m) => {
    if (m.type() === "error") errors.push(m.text())
  })
  page.on("response", (r) => {
    if (r.status() >= 400 && r.url().includes("127.0.0.1")) errors.push(r.url())
  })
  for (const url of urls) {
    const res = await page.goto(url)
    if (url !== "/#projects") expect([200, 304]).toContain(res?.status())
    await expect(page.locator("h1")).toHaveCount(1)
    await page.waitForLoadState("networkidle")
    expect([200, 304]).toContain((await page.reload())?.status())
    await page.waitForLoadState("networkidle")
    await page.waitForTimeout(350)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  }
  expect(errors).toEqual([])
})

test("no WebGL and reduced motion", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "WebGL2RenderingContext", { value: undefined })
    Object.defineProperty(window, "Worker", { value: undefined })
  })
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/")
  const poster = page.locator(".surface > canvas")
  const pixels = () => poster.evaluate((el: HTMLCanvasElement) =>
    el.getContext("2d")!.getImageData(0, 0, el.width, el.height).data.some(Boolean),
  )
  await expect.poll(pixels).toBe(true)
  const wave = await poster.screenshot()
  await page.locator(".art-hit").click()
  await expect(page.locator(".art-hit")).toHaveAttribute("aria-pressed", "true")
  await expect(page.locator(".surface.live")).toHaveCount(0)
  expect(wave.equals(await poster.screenshot())).toBe(false)
  await page.getByRole("link", { name: "Projects", exact: true }).click()
  await expect(page.locator(".project-names")).toBeInViewport()
  await page.locator(".project-name").first().focus()
  await expect(page.locator(".project-stage .project-card")).toBeVisible()
})

test("direct Projects visits defer the wave until Home is visible", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium")
  const workers: string[] = []
  page.on("worker", (worker) => workers.push(worker.url()))
  await page.goto("/#projects")
  await expect(page.locator(".project-names")).toBeInViewport()
  await page.waitForLoadState("networkidle")
  expect(workers).toHaveLength(0)
  await expect(page.locator(".surface.live")).toHaveCount(0)
  await page.locator(".brand").click()
  await expect(page.locator(".surface.live")).toBeVisible()
  expect(workers).toHaveLength(1)
})
