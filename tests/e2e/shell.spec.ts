import { test, expect } from "@playwright/test"

test("keyboard, theme persistence, responsive navigation and projects anchor", async ({ page }) => {
  await page.goto("/")
  await page.waitForLoadState("networkidle")
  await page.keyboard.press("Tab")
  // Windows WebKit tabs to form controls by default. Check the first stop
  // and exercise the native skip destination with explicit link focus there.
  if (test.info().project.name === "webkit") {
    await expect(page.getByRole("button", { name: /theme/ })).toBeFocused()
    await page.locator(".skip").focus()
  }
  await expect(page.locator(".skip")).toBeFocused()
  await page.keyboard.press("Enter")
  await expect(page.locator("main")).toBeFocused()
  await expect(page.locator("html")).toHaveClass(/dark/)
  await page.getByRole("button", { name: /theme/ }).click()
  await page.reload()
  await expect(page.locator("html")).toHaveClass(/light/)
  await page.setViewportSize({ width: 360, height: 800 })
  await page.screenshot({ path: "evidence/shell-" + test.info().project.name + ".png" })
  await page.getByRole("link", { name: "Projects", exact: true }).click()
  await expect(page.locator("#projects")).toBeInViewport()
  await expect(page.locator(".project-deck li:not([inert])").getByText("Vend3D", { exact: true })).toBeInViewport()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(360)
  await page.getByRole("link", { name: "About" }).click()
  await expect(page.locator("h1")).toContainText("3D web experiences and applied AI tools")
})
