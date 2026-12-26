import { test, expect } from "@playwright/test"
import { readFileSync } from "node:fs"
import type { Photo } from "../../src/components/ivory-pocket/album"

const album: Photo[] = JSON.parse(readFileSync("public/ivory-pocket/album.json", "utf8"))
const count = album.length

test("the power switch works with zero to four photos and reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" })
  await page.goto("/about")
  const device = page.getByRole("group", { name: "Ivory Pocket" })
  const button = (name: RegExp) => device.getByRole("button", { name })
  const power = button(/Power/)
  expect(count).toBeLessThanOrEqual(4)
  await expect(device).toContainText(`0${count ? 1 : 0} / 0${count}`)
  if (count) {
    await expect(device.locator("img")).toHaveAttribute("alt", album[0].alt)
    await expect(button(/Zoom in/)).toBeEnabled()
  } else {
    await expect(device.locator("button:enabled")).toHaveCount(1)
  }
  await expect(button(/Next photo/)).toHaveJSProperty("disabled", count < 2)
  await expect(button(/Start slideshow/)).toHaveJSProperty("disabled", count < 2)
  await power.focus()
  await power.press("Space")
  await expect(power).toHaveAttribute("aria-pressed", "false")
  await expect(device.locator("button:enabled")).toHaveCount(1)
  await expect(device).toContainText("SA / MEMORY")
  await expect(device).not.toContainText(/\d\d \/ \d\d/)
  await power.press("Enter")
  await expect(power).toHaveAttribute("aria-pressed", "true")
})

test("keyboard zoom, pixels, captions and power keep the same frame", async ({ page }) => {
  test.skip(!count, "Needs a local photo")
  await page.goto("/about")
  const device = page.getByRole("group", { name: "Ivory Pocket" })
  const photo = device.locator("img")
  const power = device.getByRole("button", { name: /Power/ })
  await expect(photo).toBeVisible()
  const width = async () => photo.evaluate(img => img.getBoundingClientRect().width)
  await page.emulateMedia({ reducedMotion: "reduce" })
  await power.focus()
  const base = await width()
  for (let i = 0; i < 7; i++) await power.press("ArrowUp")
  expect(await width()).toBeCloseTo(base * 1.9, 0)
  await device.getByRole("button", { name: /Captions/ }).click()
  if (album[0].caption) await expect(device).toContainText(album[0].caption)
  await device.getByRole("button", { name: /Pixel mode/ }).click()
  await expect(device.locator("canvas")).toHaveAttribute("width", "74")
  await device.screenshot({ path: "evidence/ivory-pixels.png" })
  await power.click()
  await device.screenshot({ path: "evidence/ivory-off.png" })
  await power.click()
  await expect(device.locator("canvas")).toBeVisible()
  await expect.poll(width).toBeCloseTo(base * 1.9, 0)
  await device.getByRole("button", { name: /Pixel mode/ }).click()
  for (let i = 0; i < 7; i++) await power.press("ArrowDown")
  expect(await width()).toBeCloseTo(base, 0)
  await device.screenshot({ path: "evidence/ivory-normal.png" })
})

test("navigation wraps, resets zoom, and restarts the slideshow interval", async ({ page }) => {
  test.skip(count < 2, "Needs at least two photos")
  await page.goto("/about")
  const device = page.getByRole("group", { name: "Ivory Pocket" })
  const photo = device.locator("img")
  const button = (name: RegExp) => device.getByRole("button", { name })
  await expect(photo).toBeVisible()
  await button(/Previous photo/).click()
  await expect(photo).toHaveAttribute("src", album[count - 1].src)
  await button(/Zoom in/).click()
  await button(/Advance photo/).click()
  await expect(photo).toHaveAttribute("src", album[0].src)
  await button(/Start slideshow/).click()
  await page.waitForTimeout(1650)
  await button(/Next photo/).click()
  await page.waitForTimeout(1700)
  await expect(photo).toHaveAttribute("src", album[1].src)
  await expect(photo).toHaveAttribute("src", album[2 % count].src, { timeout: 2500 })
  await button(/Stop slideshow/).click()
  await button(/Start slideshow/).click()
  await button(/Power/).click()
  await button(/Power/).click()
  await expect(button(/Start slideshow/)).toHaveAttribute("aria-pressed", "false")
  await expect(photo).toHaveAttribute("src", album[2 % count].src)
})

test("broken photos allow navigation and stop playback when none work", async ({ page }) => {
  test.skip(count < 2, "Needs at least two photos")
  await page.route("**/ivory-pocket/*.webp", route => route.abort())
  await page.goto("/about")
  const device = page.getByRole("group", { name: "Ivory Pocket" })
  await expect(device).toContainText("Photo unavailable")
  await device.getByRole("button", { name: /Start slideshow/ }).click()
  for (let i = 1; i < count; i++) {
    await device.getByRole("button", { name: /Next photo/ }).click()
    await expect(device).toContainText("Photo unavailable")
  }
  await expect(device.getByRole("button", { name: /Start slideshow/ })).toBeDisabled()
})

test("playback suspends offscreen and while hidden, and unmount removes the timer", async ({ page }) => {
  test.skip(count < 2, "Needs at least two photos")
  await page.addInitScript(() => {
    const timers = new Set<number>()
    const start = window.setTimeout.bind(window)
    const cancel = window.clearTimeout.bind(window)
    window.setTimeout = ((callback: TimerHandler, delay?: number, ...args: unknown[]) => {
      const timer = start(callback, delay, ...args)
      if (delay === 3100) timers.add(timer)
      return timer
    }) as typeof window.setTimeout
    window.clearTimeout = id => { timers.delete(Number(id)); cancel(id) }
    Object.defineProperty(window, "slideTimers", { get: () => timers.size })
  })
  const active = () => page.evaluate(() => Reflect.get(window, "slideTimers"))
  await page.goto("/about")
  const device = page.getByRole("group", { name: "Ivory Pocket" })
  await expect(device.locator("img")).toBeVisible()
  await device.getByRole("button", { name: /Start slideshow/ }).click()
  await expect.poll(active).toBe(1)
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight))
  await expect.poll(active).toBe(0)
  await device.scrollIntoViewIfNeeded()
  await expect.poll(active).toBe(1)
  for (const hidden of [true, false]) {
    await page.evaluate(value => {
      Object.defineProperty(document, "hidden", { configurable: true, value })
      document.dispatchEvent(new Event("visibilitychange"))
    }, hidden)
    await expect.poll(active).toBe(hidden ? 0 : 1)
  }
  await page.locator("nav").getByText("Playground").click()
  await expect(device).toHaveCount(0)
  await expect.poll(active).toBe(0)
})

test("power remains off while the pending image decodes", async ({ page }) => {
  test.skip(!count, "Needs a local photo")
  let release!: () => void
  const gate = new Promise<void>(resolve => { release = resolve })
  await page.route("**/ivory-pocket/*.webp", async route => {
    await gate
    await route.continue()
  })
  await page.goto("/about", { waitUntil: "domcontentloaded" })
  await expect(page.locator("footer time")).toHaveText(/\d\d:\d\d:\d\d/)
  const device = page.getByRole("group", { name: "Ivory Pocket" })
  const power = device.getByRole("button", { name: /Power/ })
  await power.click()
  release()
  await page.waitForLoadState("networkidle")
  await expect(device.locator("img")).toHaveCount(0)
  await expect(power).toHaveAttribute("aria-pressed", "false")
  await power.click()
  await expect(device.locator("img")).toBeVisible()
})
