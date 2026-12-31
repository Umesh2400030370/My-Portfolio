import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {mkdir} from 'node:fs/promises'
const url='http://127.0.0.1:4173/'
const browser=await chromium.launch({channel:'chrome'})
const errors=[]
await mkdir('review/cursor',{recursive:true})
try{
  const p=await browser.newPage({viewport:{width:1200,height:750},reducedMotion:'no-preference'})
  p.on('pageerror',e=>errors.push(e.message))
  const snap=name=>p.screenshot({path:'review/cursor/'+name+'.png'})
  const start=async()=>{
    await p.locator('dialog[open][data-renderer] .begin').waitFor()
    assert.match(await p.locator('.begin').innerText(),/get started/i)
  }
  const skip=async()=>{
    await p.locator('.skip-film').click()
    await p.locator('dialog').waitFor({state:'detached'})
  }
  const check=async kind=>{
    await p.locator('html.cursor-ready .cursor-layer[data-kind='+kind+']').waitFor({timeout:4000})
    await p.waitForTimeout(380)
  }
  await p.goto(url)
  await start()
  await p.mouse.move(350,300)
  await check('rest')
  await p.locator('.begin').hover({position:{x:33,y:25}})
  await check('control')
  assert.notEqual(await p.locator('.begin').evaluate(el=>getComputedStyle(el).translate),'none')
  await snap('01-button')
  await p.mouse.move(380,350)
  await p.mouse.down()
  assert(await p.locator('.cursor-wave').count())
  await p.mouse.up()
  await snap('02-click')
  await p.locator('.cursor-wave').waitFor({state:'detached'})
  await skip()
  for(let i=1;i<=3;i++){
    await p.reload()
    await start()
    console.log('Get Started on refresh',i)
    if(i===2){
      await p.locator('.begin').click()
      await p.locator('dialog').waitFor({state:'detached'})
    }else await skip()
  }
  await p.waitForTimeout(1300)
  await p.mouse.move(650,290)
  await check('rest')
  const tip=()=>p.locator('.cursor-dot').evaluate(el=>getComputedStyle(el).backgroundColor)
  const light=await tip()
  await snap('03-light')
  await p.locator('nav a').first().hover()
  await check('link')
  await snap('04-link')
  await p.locator('.theme').click()
  await p.mouse.move(880,320)
  await check('rest')
  assert.notEqual(light,await tip())
  await snap('05-dark')
  await p.locator('.project').first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  await p.waitForTimeout(900)
  await p.locator('.project').first().hover()
  await check('project')
  await snap('06-project')
  await p.keyboard.press('Tab')
  assert.equal(await p.locator('.cursor-ready').count(),0)
  await p.close()
  for(const opts of [{hasTouch:true,isMobile:true},{reducedMotion:'reduce'}]){
    const mobile=await browser.newPage({...opts,viewport:{width:390,height:844}})
    await mobile.goto(url)
    await mobile.locator('dialog[open] .begin').waitFor()
    await mobile.mouse.move(100,100)
    assert.equal(await mobile.locator('.cursor-layer').count(),0)
    await mobile.locator('.skip-film').click()
    await mobile.reload()
    await mobile.locator('dialog[open] .begin').waitFor()
    await mobile.close()
  }
  assert.deepEqual(errors,[])
  console.log('Cursor states, magnetic hover, ripple, both themes, touch and reduced motion passed')
}finally{await browser.close()}
