import { mkdirSync } from "node:fs"
import { defineConfig } from "@playwright/test"

mkdirSync("evidence", { recursive: true })
const baseURL = "http://127.0.0.1:3219"
export default defineConfig({
  testDir: "tests/e2e",
  workers: 1,
  timeout: 120000,
  expect: { timeout: 12000 },
  use: { baseURL, viewport: { width: 1586, height: 992 }, screenshot: "only-on-failure" },
  projects: [
    {
      name: "chromium",
      use: { browserName: "chromium", launchOptions: { args: ["--enable-unsafe-swiftshader"] } },
    },
    { name: "firefox", use: { browserName: "firefox" } },
    { name: "webkit", use: { browserName: "webkit" } },
  ],
  webServer: { command: "npm run start -- -H 127.0.0.1 -p 3219", url: baseURL },
})
