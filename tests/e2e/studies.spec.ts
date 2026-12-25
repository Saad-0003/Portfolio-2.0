import { test, expect } from "@playwright/test"
import { studies } from "../../src/content"

test("full studies retain the preview palette in both themes", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/playground")
  const colors = (selector: string) => page.locator(selector).evaluate((canvas: HTMLCanvasElement) => {
    const { data } = canvas.getContext("2d")!.getImageData(0, 0, canvas.width, canvas.height)
    const hues = new Set<string>()
    for (let i = 0; i < data.length; i += 16) {
      if (data[i + 3] < 20) continue
      const r = data[i], g = data[i + 1], b = data[i + 2]
      if (b > r + 15 && g > r + 10) hues.add("blue")
      if (b > g + 15 && r > g + 5) hues.add("violet")
      if (g > b + 40 && g > r + 5) hues.add("lime")
      if (r > g + 25 && r > b + 15) hues.add("pink")
    }
    return { hues: [...hues].sort(), background: getComputedStyle(canvas).backgroundImage }
  })
  for (const study of studies) {
    const preview = await colors(`.exhibits canvas[data-study="${study.slug}"]`)
    expect(preview.hues.length).toBeGreaterThan(0)
    await page.getByRole("link", { name: study.title }).click()
    await expect(page.getByText("Resume")).toBeVisible()
    await expect.poll(() => colors(".experiment canvas")).toEqual(preview)
    await page.getByLabel(/theme/).click()
    await expect(page.locator(".experiment canvas")).toHaveCSS("filter", "none")
    expect(await colors(".experiment canvas")).toEqual(preview)
    await page.getByText("Back to Playground").click()
  }
})

test("exhibit, controls and distinct inputs", async ({ page }) => {
  await page.goto("/playground")
  await expect(page.locator("footer")).toHaveCount(0)
  await page.waitForTimeout(800)
  await page.screenshot({ path: "evidence/playground-" + test.info().project.name + ".png" })
  for (const study of studies) {
    await page.getByRole("link", { name: study.title }).click()
    await page.getByRole("button", { name: "Pause" }).click()
    await expect(page.locator("footer")).toHaveCount(0)
    const art = page.locator(".experiment canvas")
    const sample = () => art.evaluate((c: HTMLCanvasElement) => c.toDataURL().length)
    await page.mouse.move(0, 0)
    await page.screenshot({
      path: "evidence/" + study.slug + "-" + test.info().project.name + ".png",
    })
    const before = await sample()
    expect(await sample()).toEqual(before)
    await art.press(study.slug === "double-vortex" ? "ArrowRight" : "Space")
    expect((await sample()) !== before).toBe(true)
    await page.getByRole("button", { name: "Reset" }).click()
    const box = (await art.boundingBox())!
    const start = await sample()
    await page.mouse.move(box.x + 0.3 * box.width, box.y + 0.4 * box.height)
    await page.mouse.down()
    await page.mouse.move(box.x + 0.46 * box.width, box.y + 0.66 * box.height)
    await page.mouse.up()
    expect((await sample()) !== start).toBe(true)
    await page.getByRole("button", { name: "Resume" }).click()
    await page.getByText("Back to Playground").click()
    await expect(page.locator("canvas")).toHaveCount(3)
  }
})
