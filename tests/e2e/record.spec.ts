import { test } from "@playwright/test"
import { copyFile } from "node:fs/promises"
test("record reversible artwork", async ({ browser, browserName }) => {
  test.skip(browserName !== "chromium")
  const ctx = await browser.newContext({
    viewport: { width: 1056, height: 660 },
    recordVideo: { dir: "test-results", size: { width: 1056, height: 660 } },
  })
  const page = await ctx.newPage()
  await page.goto("/")
  await page.waitForSelector(".surface.live")
  await page.waitForTimeout(650)
  for (let i = 0; i < 2; i++) {
    await page.locator(".art-hit").click()
    await page.mouse.move(40, 50)
    await page.waitForTimeout(3300)
  }
  const video = page.video()!
  await ctx.close()
  await copyFile(await video.path(), "evidence/morph.webm")
})

test("review particle strokes, theme changes, and Playground materials", async ({ browser, browserName }) => {
  test.skip(browserName !== "chromium")
  const viewport = { width: 1280, height: 800 }
  const context = await browser.newContext({
    viewport,
    recordVideo: { dir: "test-results", size: viewport },
  })
  const page = await context.newPage()
  await page.goto("/")
  await page.waitForSelector(".surface.live")
  const pause = (ms: number) => page.waitForTimeout(ms)
  const stroke = async () => {
    await page.mouse.move(175, 405)
    await page.mouse.move(563, 444, { steps: 24 })
    await page.mouse.move(982, 324, { steps: 25 })
  }
  await pause(550)
  await stroke()
  await page.mouse.click(982, 324)
  await page.mouse.move(40, 45)
  await pause(3050)
  await stroke()
  await pause(520)
  await page.getByLabel(/theme/).click()
  await pause(850)
  await page.getByLabel(/theme/).click()
  await pause(750)
  await page.locator(".art-hit").click()
  await pause(2850)
  await page.locator("nav").getByText("Playground").click()
  await pause(750)
  for (const title of ["Double Vortex", "Living Fabric"]) {
    await page.getByText(title, { exact: true }).click()
    const canvas = page.locator(".experiment canvas")
    await canvas.waitFor()
    await pause(820)
    await page.mouse.move(450, 388)
    await page.mouse.down()
    await page.mouse.move(680, 466, { steps: 32 })
    await page.mouse.up()
    await pause(900)
    await page.getByLabel(/theme/).click()
    await pause(530)
    await page.screenshot({ path: "evidence/light-" + title.replace(" ", "-") + ".png" })
    await page.getByLabel(/theme/).click()
    await page.getByText("Back to Playground").click()
  }
  const video = page.video()!
  await context.close()
  await copyFile(await video.path(), "evidence/interaction-review.webm")
})
