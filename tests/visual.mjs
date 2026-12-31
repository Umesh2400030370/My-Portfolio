import { chromium } from 'playwright-core'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
const browser=await chromium.launch({channel:'chrome'})
const base='http://127.0.0.1:4173/'
const shots='review'
const errors=[]
try{
  for(const [device,width,height] of [['desktop',1200,750],['mobile',390,844]]){
    const dir=shots+'/'+device
    await mkdir(dir,{recursive:true})
    const page=await browser.newPage({viewport:{width,height},hasTouch:device==='mobile',reducedMotion:'no-preference'})
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{if(m.type()==='error') errors.push(m.text().slice(0,300))})
    const capture=async name=>{
      await page.screenshot({path:dir+'/'+name+'.png',timeout:8000})
    }
    const wait=ms=>page.waitForTimeout(ms)
    await page.goto(base)
    await page.locator('.opening[data-renderer]').waitFor()
    console.log(device,await page.locator('dialog').getAttribute('data-renderer'))
    await page.reload()
    await page.locator('.opening[data-renderer]').waitFor()
    await page.locator('.film-photo img').evaluate(img=>img.decode())
    await page.mouse.move(width*.15,height*.19)
    await capture('01-opening')
    await page.mouse.move(width*.82,height*.69,{steps:6})
    await wait(500)
    await capture('02-starfield')
    await page.evaluate(()=>{
      const dialog=document.querySelector('dialog')
      document.querySelector('.begin').addEventListener('click',()=>{
        window.start=performance.now()
        const observer=new MutationObserver(()=>{
          if(!dialog.isConnected){
            window.duration=performance.now()-window.start
            observer.disconnect()
          }
        })
        observer.observe(document.body,{subtree:true,childList:true})
      })
    })
    await page.locator('.begin').click()
    const times={}
    for(const [name,t] of [['03-flight',510],['04-greeting',1260],['05-lettering',1940],['06-name',3020],['07-mask',3680],['08-portrait',4260],['09-title',5240],['10-handoff',6490]]){
      await page.waitForFunction(t=>{
        if(performance.now()-window.start<t)return false
        document.querySelector('.film-controls button').click()
        window.pauseStart=performance.now()
        return true
      },t)
      times[name]=Math.round(await page.evaluate(()=>window.pauseStart-window.start))
      await capture(name)
      await page.evaluate(()=>{
        window.start+=performance.now()-window.pauseStart
        document.querySelector('.film-controls button').click()
      })
    }
    await page.waitForFunction(()=>window.duration)
    times.duration=await page.evaluate(()=>window.duration)
    console.log(device,times)
    await writeFile(dir+'/timings.json',JSON.stringify(times,null,2))
    await page.mouse.move(width*.1,height*.4)
    await wait(500)
    assert(!await page.locator('.skip').evaluate(el=>el===document.activeElement))
    await capture('11-home')
    await wait(1550)
    await capture('12-orbits')
    await page.mouse.move(width*.94,height*.35,{steps:12})
    await wait(650)
    await capture('13-parallax')
    await page.locator('.theme').click()
    await wait(530)
    await capture('14-dark')
    await page.locator('.replay').click()
    await page.locator('.opening[data-renderer]').waitFor()
    await capture('15-replay')
    await page.locator('.begin').click()
    await page.waitForFunction(()=>Number(document.querySelector('.hello').style.opacity)>.8)
    await page.locator('.skip-film').click()
    await page.locator('dialog').waitFor({state:'detached'})
    await page.reload()
    await page.locator('dialog[open] .begin').waitFor()
    await page.locator('.skip-film').click()
    await page.locator('.opening').waitFor({state:'detached'})
    await page.locator('#about').evaluate(el=>el.scrollIntoView({behavior:'instant'}))
    await capture('16-reveal')
    await wait(1400)
    await capture('17-profile')
    await page.locator('#internship').evaluate(el=>el.scrollIntoView({behavior:'instant',block:'center'}))
    await wait(1300)
    await capture('18-education')
    await page.close()
  }
  assert.deepEqual(errors,[])
}finally{await browser.close()}
