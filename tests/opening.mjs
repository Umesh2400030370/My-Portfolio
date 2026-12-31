import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {mkdir} from 'node:fs/promises'

const base = new URL(process.argv[2] || 'http://127.0.0.1:4173/')
assert(['localhost','127.0.0.1'].includes(base.hostname))
const browser=await chromium.launch({channel:'chrome'})
const errors=[]
await mkdir('.check/screenshots',{recursive:true})
try {
  for(const [width,height] of [[1440,900],[390,844]]){
    const page=await browser.newPage({viewport:{width,height},reducedMotion:'no-preference'})
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,220))})
    const shot=name=>page.screenshot({path:'.check/screenshots/'+width+'-'+name+'.png'})
    await page.goto(base.href)
    await page.locator('.opening[data-renderer]').waitFor()
    console.log(width,await page.locator('.opening').getAttribute('data-renderer'))
    await page.mouse.move(width*.73,height*.27)
    await page.locator('.film-photo img').evaluate(img=>img.decode())
    await shot('start')
    await page.evaluate(()=>{
      const dialog=document.querySelector('dialog')
      const begin=document.querySelector('.begin')
      begin.addEventListener('click',()=>{
        const start=performance.now()
        const seen=[]
        const observer=new MutationObserver(()=>{
          if(!dialog.isConnected){
            window.finished={time:performance.now()-start,seen}
            observer.disconnect()
          }
        })
        observer.observe(document.body,{childList:true,subtree:true})
        function track(){
          if(!dialog.isConnected)return
          for(const selector of ['.hello','.letter','.word:last-child .letter:last-child','.film-photo','.film-role']){
            if(!seen.includes(selector)&&Number(getComputedStyle(dialog.querySelector(selector)).opacity)>.7)seen.push(selector)
          }
          requestAnimationFrame(track)
        }
        track()
      })
    })
    await page.locator('.begin').click()
    await page.waitForFunction(()=>Number(document.querySelector('.film-role')?.style.opacity)>.8)
    await shot('intro')
    await page.waitForFunction(()=>window.finished)
    const result=await page.evaluate(()=>window.finished)
    console.log(width,result)
    assert.equal(result.seen.length,5)
    assert(result.time>6000&&result.time<8500)
    await shot('home')
    await page.reload()
    await page.locator('.film-photo img').evaluate(img=>img.decode())
    await page.locator('dialog[open] .begin').waitFor()
    await page.close()
  }
  const page=await browser.newPage()
  await page.addInitScript(()=>Object.defineProperty(window,'WebGL2RenderingContext',{value:undefined}))
  await page.goto(base.href)
  await page.locator('.opening[data-renderer=canvas]').waitFor()
  await page.locator('.skip-film').click()
  await page.locator('.opening').waitFor({state:'detached'})
  await page.reload()
  await page.locator('#home').waitFor()
  await page.locator('dialog[open] .begin').waitFor()
  assert.deepEqual(errors,[])
  console.log('Reload and canvas fallback passed')
}finally{await browser.close()}
