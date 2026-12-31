import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {profiles, projects, education, certificates, skills} from '../src/content.ts'

const read = path => readFileSync(path, 'utf8')
const page = read('index.html')
const source = read('src/main.tsx') + read('src/Sections.tsx') + read('src/Work.tsx')
const css = read('src/style.css')
const resume = readFileSync('public/resume.pdf')
const ids = [...source.matchAll(/\bid="([^"]+)"/g)].map(m => m[1])
assert.equal(ids.length, new Set(ids).size)
for (const section of ['home','about','education','skills','projects','certifications','internship','profiles','resume','contact']) {
  assert(ids.includes(section), section)
}
const anchors = [...source.matchAll(/(?:href="|, ')#([\w-]+)["']/g)].map(m => m[1])
assert(anchors.length >= 6)
for (const anchor of anchors) assert(ids.includes(anchor), anchor)
assert.deepEqual([education,skills,projects,certificates,profiles].map(group => group.length), [3,5,2,2,5])
console.log('Section targets and navigation passed')

const links = new Set([...profiles.map(row => row[2]), ...Array.from(source.matchAll(/href="((?:https:|mailto:)[^"]+)"/g), m => m[1])])
assert.equal(links.size, 7)
for (const url of links) assert(resume.includes(url), url)
assert.equal(resume.subarray(0,5).toString(), '%PDF-')
assert(resume.includes('%%EOF'))
assert.equal(source.match(/href="\/resume.pdf" download=|download="[^"]+" href="\/resume.pdf"/g)?.length, 2)
assert(page.includes('/Umesh.jpeg'))
assert(read('src/Atmosphere.tsx').includes('/Umesh.jpeg'))
assert(read('src/Opening.tsx').includes('/Umesh.jpeg'))
assert(readFileSync('public/Umesh.jpeg').length > 0)
assert(read('public/favicon.svg').includes('<svg'))
assert(page.includes('name="description"'))
const person = JSON.parse(page.match(/application\/ld\+json">([\s\S]*?)<\/script>/)[1])
for (const url of person.sameAs) assert(links.has(url))
console.log('Six profile URLs and email matched PDF. Two resume links, assets and structured data passed')

const boot = page.match(/<script>([\s\S]*?)<\/script>/)[1]
for (const prefersDark of [true,false]) {
  for (const saved of [null,'dark','light','invalid','blocked']) {
    const documentElement = {dataset:{},style:{}}
    runInNewContext(boot, {
      document:{documentElement}, matchMedia:()=>({matches:prefersDark}),
      localStorage:{getItem(){ if (saved === 'blocked') throw Error('No access'); return saved }},
    })
    const expected = ['dark','light'].includes(saved) ? saved : 'light'
    assert.equal(documentElement.dataset.theme, expected)
    assert.equal(documentElement.style.colorScheme, expected)
  }
}
console.log('10 theme startup cases passed')

function luminance(hex) {
  const [r,g,b] = hex.match(/[0-9a-f]{2}/gi).map(pair => {
    const x = parseInt(pair,16)/255
    return x <= .04045 ? x/12.92 : ((x+.055)/1.055)**2.4
  })
  return .2126*r + .7152*g + .0722*b
}
function checkContrast(label, text, background) {
  const [lo,hi] = [luminance(text),luminance(background)].sort((a,b)=>a-b)
  const ratio = (hi+.05)/(lo+.05)
  assert(ratio >= 4.5, label)
  console.log(label, ratio.toFixed(2))
}
for(const [theme, block] of [['light',css.split('}')[0]], ['dark',css.split('[data-theme="dark"]')[1].split('}')[0]]]){
  const colors = Object.fromEntries(Array.from(block.matchAll(/--(\w+):\s*(#[0-9a-f]{6})/gi), m=>[m[1],m[2]]))
  for(const name of ['ink','muted','blue']) checkContrast(theme+' '+name,colors[name],colors.paper)
  if(theme === 'light') checkContrast('resume button','#ffffff',colors.solid)
}
assert([css,read('src/sections.css'),source].every(file=>file.includes('prefers-reduced-motion')))
console.log('Source checks passed. Browser and build checks are separate.')
