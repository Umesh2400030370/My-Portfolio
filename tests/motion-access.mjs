import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
const browser=await chromium.launch({channel:'chrome'})
try {
  const page=await browser.newPage({viewport:{width:960,height:640},reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>Object.defineProperty(window,'WebGL2RenderingContext',{value:undefined}))
  await page.goto('http://127.0.0.1:4173/')
  await page.locator('.enable-motion').waitFor()
  await page.screenshot({path:'review/reduced.png'})
  await page.locator('.enable-motion').click()
  await page.waitForFunction(()=>Number(document.querySelector('.hello')?.style.opacity)>.7)
  await page.screenshot({path:'review/opt-in.png'})
  await page.keyboard.press('Escape')
  await page.locator('.opening').waitFor({state:'detached'})
  await page.locator('.replay').click()
  await page.locator('.begin').click()
  await page.waitForFunction(()=>Number(document.querySelector('.film-role')?.style.opacity)>.85)
  await page.screenshot({path:'review/fallback-replay.png'})
  await page.locator('.opening').waitFor({state:'detached'})
  await page.waitForFunction(()=>getComputedStyle(document.querySelector('.base')).opacity==='1')
  await page.screenshot({path:'review/replayed.png'})
  await page.goto('http://localhost:5173/review/')
  assert.equal(await page.locator('figure').count(),18)
  assert.deepEqual(errors,[])
  console.log('Reduced motion opt-in, Escape, canvas-only replay to completion, and gallery loaded')
}finally {await browser.close()}