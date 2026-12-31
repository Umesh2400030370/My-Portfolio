import { useEffect, useRef, useLayoutEffect, useState, useSyncExternalStore, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { motion, useSpring } from 'motion/react'
import { gsap } from 'gsap'
import { RotateCcw, Github, Linkedin, Mail, Pause, Play, ArrowDown, ArrowUpRight, Download, Globe2, Moon, Sun } from 'lucide-react'
import '@fontsource-variable/inter/index.css'
import './style.css'
import { Cursor } from './Cursor'
import { Opening } from './Opening'
import { Atmosphere } from './Atmosphere'
import { projects,profiles } from './content'
import { CaseStudy } from './Work'
import { Sections } from './Sections'
import './sections.css'
import './editorial.css'

const motionPreference = matchMedia('(prefers-reduced-motion: reduce)')
const subscribeMotion = (notify: () => void) => {
  motionPreference.addEventListener('change', notify)
  return () => motionPreference.removeEventListener('change', notify)
}
function useReducedMotion() {
  return useSyncExternalStore(subscribeMotion, () => motionPreference.matches)
}

const navigation = [['Home','#home'], ['Work', '#projects'], ['About', '#about'], ['Profiles', '#profiles'], ['Contact', '#contact']]

function ThemeSwitch() {
  const [dark, setDark] = useState(document.documentElement.dataset.theme === 'dark')
  useLayoutEffect(() => {
    const theme = dark ? 'dark' : 'light'
    document.documentElement.dataset.theme = theme
    document.documentElement.style.colorScheme = theme
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#171922' : '#f8f9fc')
  }, [dark])
  function toggle() {
    setDark(!dark)
    try { localStorage.setItem('ur-theme', dark ? 'light' : 'dark') } catch { /* Private browsing */ }
  }
  return <button type="button" className="theme" title={dark ? "Switch to light mode" : "Switch to dark mode"} aria-label="Dark mode" aria-pressed={dark} onClick={toggle}>
    {dark ? <Sun aria-hidden="true" size={19}/> : <Moon aria-hidden="true" size={19}/>}
  </button>
}

function Navbar({replay}:{replay:()=>void}) {
  const [active,setActive]=useState('#home')
  useEffect(()=>{
    const links=navigation.map(([,hash])=>document.querySelector(hash)!)
    function sync(){
      const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-4
      const index=links.reduce((current,el,i)=>el.getBoundingClientRect().top<=innerHeight*.35?i:current,0)
      setActive(atEnd?'#contact':navigation[index][1])
    }
    sync()
    window.addEventListener('scroll',sync,{passive:true})
    return ()=>window.removeEventListener('scroll',sync)
  },[])
  return <header className="mast">
    <a href="#home" className="logo" aria-label="Umesh Reddy home">UR<span>.</span></a>
    <nav aria-label="Portfolio" className="floating">
      {navigation.map(([name,url])=><a href={url} key={url} aria-current={active===url?'location':undefined}>{name}</a>)}
    </nav>
    <div className="mast-tools"><button className="replay" onClick={replay}><RotateCcw size={16}/> Replay Intro</button><ThemeSwitch/></div>
  </header>
}

function MagneticLink({href, children, download}: {href:string, children:ReactNode, download?:string}) {
  const reduced = useReducedMotion()
  const x = useSpring(0, { stiffness: 250, damping: 19 })
  const y = useSpring(0, { stiffness: 250, damping: 19 })
  function reset() { x.set(0); y.set(0) }
  return <motion.a href={href} download={download} style={reduced ? undefined : {x,y}}
    className="action flex items-center justify-between rounded-full"
    onPointerMove={event => {
      if (reduced || navigator.maxTouchPoints>0 || event.pointerType !== 'mouse') return
      const box = event.currentTarget.getBoundingClientRect()
      x.set((event.clientX - box.left - box.width / 2) * .11)
      y.set((event.clientY - box.top - box.height / 2) * .22)
    }} onPointerLeave={reset} onBlur={reset}>
    {children}
  </motion.a>
}

const clock = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit',
})
function Location() {
  const [time, setTime] = useState(() => clock.format(new Date()))
  useEffect(() => {
    const timer = setInterval(() => setTime(clock.format(new Date())), 10000)
    return () => clearInterval(timer)
  }, [])
  return <div className="location flex items-center gap-2">
    <Globe2 size={16}/> Nandyal, India <span>/</span> <time>{time} IST</time>
  </div>
}

function Hero(){
  const systemReduced=useReducedMotion()
  const [optIn,setOptIn]=useState(false)
  const reduced=systemReduced&&!optIn
  const [paused,setPaused]=useState(false)
  const [opening,setOpening]=useState(true)
  const [run,setRun]=useState(0)
  const reveal=useRef<gsap.core.Timeline|null>(null)
  const entered=useRef(false)
  useLayoutEffect(()=>{
    window.scrollTo({top:0,behavior:'instant'})
    if(reduced||(!opening&&(location.hash||window.scrollY>0))) return
    const ctx=gsap.context(()=>{
      const tl=gsap.timeline({paused:opening,defaults:{ease:'power3.out'}})
      reveal.current=tl
      tl.from('.name-line span',{yPercent:113,stagger:.09,duration:.78},0)
        .from('.role,.bio,.actions,.base',{opacity:0,y:14,duration:.6,stagger:.06},.16)
        .from('.paths',{opacity:0,scale:.84,duration:1.05},0)
      if(!opening) tl.fromTo('.hero-photo',{clipPath:'circle(0%)',opacity:0},{clipPath:'circle(72%)',opacity:1,duration:1},0)
    })
    return ()=>{ctx.revert();reveal.current=null}
  },[reduced,run])
  useEffect(()=>{
    const restore=(event:PageTransitionEvent)=>{if(event.persisted) replay()}
    window.addEventListener('pageshow',restore)
    return ()=>window.removeEventListener('pageshow',restore)
  },[])
  function enter(){
    entered.current=true
    reveal.current?.play()
  }
  function finish(keyboard:boolean){
    if(!entered.current) enter()
    setOpening(false)
    if(!run && location.hash && location.hash!=='#home'){
      requestAnimationFrame(()=>document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior:'instant'}))
    }else if(keyboard) requestAnimationFrame(()=>document.querySelector<HTMLAnchorElement>(run?'.replay':'.skip')?.focus({preventScroll:true}))
  }
  function replay(){
    window.scrollTo({top:0,behavior:'instant'})
    entered.current=false
    setRun(n=>n+1)
    setOpening(true)
  }
  return <div id="home" className={[(paused||opening)?'paused':'',optIn?'motion-on':''].join(' ')}>
    {opening && <Opening key={run} reduced={reduced} allowMotion={()=>setOptIn(true)} enter={enter} finish={finish}/>}
    <Atmosphere paused={paused||reduced||opening}/>
    <Navbar replay={replay}/>
    <div className="hero-copy">
      <h1 aria-label="Umesh Reddy Vadisela">
        <span className="name-line"><span>UMESH REDDY</span></span>{' '}
        <span className="name-line"><span>VADISELA</span></span>
      </h1>
      <h2 className="role">Software Developer</h2>
      <p className="bio">I’m a computer science student at KL University building web applications with React, Java and Spring Boot.</p>
      <div className="actions flex">
        <MagneticLink href="/resume.pdf" download="Umesh-Reddy-Vadisela-Resume.pdf">Download Resume <Download size={18}/></MagneticLink>
        <MagneticLink href="#contact">Get in Touch <ArrowUpRight size={20}/></MagneticLink>
      </div>
    </div>
    <div className="base">
      <div className="social">
        <a href={profiles[0][2]} aria-label="GitHub" target="_blank" rel="noreferrer"><Github/></a>
        <a href="https://www.linkedin.com/in/umeshreddy-vadisela-46198a343" target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin/></a>
        <a href="mailto:2400030370cse1@gmail.com" aria-label="Email Umesh"><Mail/></a>
      </div>
      <a className="explore" href="#projects"><ArrowDown size={17}/> Explore work</a>
      <div className="clock"><Location/>
        {reduced ? <button className="pause" title="Play background animation" aria-label="Play background animation" onClick={()=>setOptIn(true)}><Play size={15}/></button> : <button className="pause" onClick={()=>setPaused(!paused)} aria-label={paused?'Play background animation':'Pause background animation'}>{paused?<Play size={15}/>:<Pause size={15}/>}</button>}
      </div>
    </div>
  </div>
}

if (location.hash === '#projects' && document.referrer.startsWith(location.origin + '/work/')) {
  document.documentElement.classList.add('returning')
}
const current = projects.findIndex(p => location.pathname === '/work/' + p.slug + '/' || location.pathname === '/work/' + p.slug)
createRoot(document.getElementById('root')!).render(<>
  <Cursor/>
  {current >= 0 ? <CaseStudy index={current} theme={<ThemeSwitch/>}/> : <>
    <a className="skip" href="#projects">Skip to projects</a>
    <main><Hero /><Sections /></main>
  </>}
</>)
