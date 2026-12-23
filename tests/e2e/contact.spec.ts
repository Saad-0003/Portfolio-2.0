import {test,expect} from "@playwright/test"
import {readFileSync} from "node:fs"

test("contact destinations, clipboard and exact PDF",async({page,request})=>{
  await page.addInitScript(()=>Object.defineProperty(navigator,"clipboard",{value:{writeText:async(s:string)=>Reflect.set(window,"address",s)}}))
  await page.goto("/about")
  const urls=["mailto:saadali16308@gmail.com","https://github.com/Saad-0003","https://www.linkedin.com/in/saadalix07/","/resume/Saad-Ali-Resume.pdf"]
  expect(await page.locator(".contact a").evaluateAll(links=>links.map(a=>a.getAttribute("href")))).toEqual(urls)
  const pdf=await request.get(urls[3])
  expect(pdf.headers()["content-type"]).toContain("application/pdf")
  expect((await pdf.body()).equals(readFileSync("public"+urls[3]))).toBe(true)
  await page.waitForTimeout(500)
  await page.screenshot({path:"evidence/about.png"})
  await page.getByRole("button",{name:"Copy email"}).click()
  await expect(page.getByText("Email copied")).toBeVisible()
  expect(await page.evaluate(()=>Reflect.get(window,"address"))).toBe(urls[0].slice(7))
})

test("clipboard denied",async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(navigator,"clipboard",{value:undefined}))
  await page.setViewportSize({width:390,height:844})
  await page.goto("/about")
  await page.waitForTimeout(500)
  await page.screenshot({path:"evidence/about-phone.png"})
  await page.getByLabel("Copy email").click()
  await expect(page.locator(".copy input")).toBeFocused()
  await expect(page.locator(".copy input")).toHaveValue("saadali16308@gmail.com")
})
