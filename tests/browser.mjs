import assert from 'node:assert/strict'
import { mkdir, readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'

const base = new URL(process.argv[2] || 'http://localhost:5173/')
assert(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname), 'Local testing only')
const pdf = await readFile('public/resume.pdf')
const errors = []
await mkdir('.check/screenshots', {recursive:true})
const browser = await chromium.launch({channel:'chrome', headless:true})
try {
  for (const [width,height] of [[1440,900],[1024,768],[768,1024],[390,844],[320,640]]) {
    const motion = width === 1440
    const page = await browser.newPage({
      viewport:{width,height}, colorScheme:'light',
      reducedMotion:motion ? 'no-preference' : 'reduce',
    })
    page.on('console',m=>{if(m.type()==='error') console.log(m.text().slice(0,500))})
    page.on('pageerror', e=>errors.push(e.message))
    page.on('response', r=>{if(r.status() >= 400) errors.push(r.url())})
    await page.goto(base.href)
    await page.locator('#home').waitFor()
    await page.evaluate(()=>document.fonts.ready)
    await page.locator('dialog[open]').waitFor()
    if (motion) {
      await page.getByRole('button',{name:'Get Started'}).click()
      await page.getByRole('button',{name:'Skip Intro'}).click()
    } else {
      await page.locator('.begin').focus()
      await page.keyboard.press('Enter')
      await page.waitForFunction(()=>document.activeElement?.matches('.skip'))
    }
    await page.locator('.opening').waitFor({state:'detached'})
    await page.locator('.hero-photo img').evaluate(img=>img.decode())
    await page.locator('.logo').first().evaluate(el=>el.blur())
    assert.equal(await page.locator('h1').innerText().then(t=>t.replace(/\s+/g,' ').trim()),'UMESH REDDY VADISELA')
    assert.equal(await page.locator('#home img, #home image').count(),1)
    const shot = name=>page.screenshot({path:'.check/screenshots/'+width+'-'+name+'.png',fullPage:true})
    const style = (selector,key)=>page.locator(selector).evaluate((el,k)=>getComputedStyle(el).getPropertyValue(k.replace(/[A-Z]/g,m=>"-"+m.toLowerCase())),key)
    const jump = id=>page.locator(id).evaluate(el=>el.scrollIntoView({behavior:'instant',block:'center'}))
    const geometry = await page.evaluate(()=>{
      const outside = [...document.querySelectorAll('h1,h2,h3,p,nav a,button,a:not(.skip)')].filter(el=>{
        if(el.closest('.rail'))return false
        const box = el.getBoundingClientRect()
        return box.left < -1 || box.right > innerWidth+1
      })
      return outside.map(el=>el.textContent.trim())
    })
    assert.deepEqual(geometry,[],width+'px horizontal overflow: '+geometry.join(', '))
    console.log(width, 'layout checked')
    if (motion) {
      const before = await style('.atmosphere','--mx')
      await page.mouse.move(50,270)
      await page.waitForFunction(t=>getComputedStyle(document.querySelector('.atmosphere')).getPropertyValue('--mx')!==t,before)
      await page.locator('.pause').click()
      await page.getByLabel('Play background animation').click()
      await page.locator('.action').first().hover({position:{x:35,y:20}})
      await page.waitForFunction(()=>Math.abs(new DOMMatrix(getComputedStyle(document.querySelector('.action')).transform).m41)>1)
      const radius = await style('.orbit','borderRadius')
      await jump('#internship')
      await page.waitForFunction(r=>getComputedStyle(document.querySelector('.orbit')).borderRadius!==r,radius)
      await page.waitForFunction(()=>new DOMMatrix(getComputedStyle(document.querySelector('.progress-line')).transform).a > .9 &&
        new DOMMatrix(getComputedStyle(document.querySelector('.progress-line')).transform).d > .9)
      assert.notEqual(await style('.orbit','transform'),'none')
      await jump('#home')
    } else {
      assert.equal(await style('html','scrollBehavior'),'auto')
      assert.equal(await style('.project:first-child .art','animationName'),'none')
      assert(await page.locator('.skip').evaluate(el=>el===document.activeElement))
      await page.keyboard.press('Tab')
      assert(await page.locator('header .logo').evaluate(el=>el===document.activeElement))
      await page.locator('header .logo').blur()
    }
    assert(await page.evaluate(()=>document.fonts.check('820 48px "Inter Variable"')))
    await page.mouse.move(1,1)
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('.base')).opacity==='1')
    await shot('light')
    console.log(width, 'motion checked')
    const theme = page.getByRole('button',{name:'Dark mode'})
    await theme.click()
    await page.locator('html[data-theme=dark]').waitFor()
    await page.reload()
    await page.locator('dialog[open] .begin').waitFor()
    await page.locator('.skip-film').click()
    await page.locator('.opening').waitFor({state:'detached'})
    await page.locator('html[data-theme=dark] .theme[aria-pressed=true]').waitFor()
    await page.locator('.hero-photo img').evaluate(img=>img.decode())
    await page.waitForFunction(()=>getComputedStyle(document.querySelector('.hero-photo')).opacity==='1' && getComputedStyle(document.querySelector('.hero-photo')).visibility==='visible')
    await shot('dark')
    await theme.click()
    await page.locator('html[data-theme=light]').waitFor()
    for(const id of ['about','projects','profiles','contact']) {
      await page.locator('nav a[href="#'+id+'"]').click()
      await page.waitForURL('**/#'+id)
      await page.waitForFunction(key=>{
        const rect=document.getElementById(key).getBoundingClientRect()
        return rect.top < innerHeight && rect.bottom > 0
      },id)
      await jump('#home')
    }
    await jump('#projects')
    const rail = page.locator('.rail')
    const next = page.getByRole('button',{name:'Next project'})
    await next.click()
    await page.waitForFunction(()=>{const t=document.querySelector('.rail');return t.scrollLeft+t.clientWidth>=t.scrollWidth-2})
    await page.locator('.project').last().focus()
    await page.keyboard.press('ArrowLeft')
    await page.waitForFunction(()=>document.querySelector('.rail').scrollLeft < 2)
    assert(await rail.isVisible())
    await page.getByRole('button',{name:'Next project'}).click()
    await page.getByRole('button',{name:'Previous project'}).click()
    await page.waitForFunction(()=>document.querySelector('.rail').scrollLeft < 2)
    for(const slug of ['emergency-response','tribal-handicrafts']){
      if(slug==='tribal-handicrafts') await next.click()
      await page.locator('.project[href="/work/'+slug+'/"]').click()
      await page.waitForURL('**/work/'+slug+'/')
      await page.locator('.study h1').waitFor()
      assert.equal(await page.locator('.study section h2').count(),4)
      await page.evaluate(()=>document.fonts.ready)
      assert.deepEqual(await page.locator('.study h1, .study h2, .study p, .next').evaluateAll(els=>els.filter(el=>el.getBoundingClientRect().right > innerWidth+1).map(el=>el.textContent)),[])
      await page.waitForFunction(()=>getComputedStyle(document.querySelector('.study > div')).opacity==='1' && document.getAnimations().every(a=>!a.effect?.pseudoElement || a.playState==='finished'))
      await shot(slug)
      if(slug==='tribal-handicrafts') {
        await page.locator('.next').click()
        await page.waitForURL('**/work/emergency-response/')
      }
      await page.locator('.back').click()
      await page.waitForURL('**/#projects')
      await page.locator('dialog[open] .begin').waitFor()
      await page.locator('.skip-film').click()
      await page.locator('.opening').waitFor({state:'detached'})
      await page.locator('#projects').waitFor()
      await page.waitForFunction(()=>document.getElementById('projects').getBoundingClientRect().top < innerHeight)
    }
    for (const icon of await page.locator('.stack button').all()){
      await icon.click()
      assert.equal(await page.locator('#skill-list h3').textContent(),await icon.getAttribute('aria-label'))
    }
    for (const detail of await page.locator('details').all()){
      await detail.locator('summary').click()
      assert(await detail.locator('p').isVisible())
    }
    const downloads=page.locator('a[download]')
    assert.equal(await downloads.count(),2)
    for(const link of await downloads.all()){
      const [file]=await Promise.all([page.waitForEvent('download'),link.click()])
      assert.deepEqual(await readFile(await file.path()),pdf)
    }
    await page.close()
    console.log(width+'px passed')
  }
  assert.deepEqual(errors,[])
} finally {
  await browser.close()
}
