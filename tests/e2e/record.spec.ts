import {test} from "@playwright/test"
import {copyFile} from "node:fs/promises"
test("record reversible artwork",async({browser,browserName})=>{
  test.skip(browserName!=="chromium")
  const ctx=await browser.newContext({viewport:{width:1056,height:660},recordVideo:{dir:"test-results",size:{width:1056,height:660}}})
  const page=await ctx.newPage()
  await page.goto("/")
  await page.waitForSelector(".surface.live")
  await page.waitForTimeout(650)
  for(let i=0;i<2;i++){
    await page.locator(".art-hit").click()
    await page.mouse.move(40,50)
    await page.waitForTimeout(3300)
  }
  const video=page.video()!
  await ctx.close()
  await copyFile(await video.path(),"evidence/morph.webm")
})
