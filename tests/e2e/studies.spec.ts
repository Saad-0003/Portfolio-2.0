import { test, expect } from "@playwright/test"
import { studies } from "../../src/content"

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
