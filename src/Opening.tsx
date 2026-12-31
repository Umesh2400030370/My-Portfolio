import { useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { ArrowRight, FastForward, Pause, Play } from 'lucide-react'
import { gsap } from 'gsap'
import './opening.css'

// Draw distant dust once. Only the foreground star layer needs continuous rendering.
function paintSky(canvas:HTMLCanvasElement){
  const ctx=canvas.getContext('2d')!
  const w=canvas.width=1100,h=canvas.height=800
  let seed=534
  const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const cloud=document.createElement('canvas')
  cloud.width=cloud.height=96
  const brush=cloud.getContext('2d')!
  const gradient=brush.createRadialGradient(48,48,0,48,48,48)
  gradient.addColorStop(0,'#869efc')
  gradient.addColorStop(.4,'#5f6bcd55')
  gradient.addColorStop(1,'#576dc500')
  brush.fillStyle=gradient
  brush.fillRect(0,0,96,96)
  ctx.globalCompositeOperation='lighter'
  for(let i=0;i<2800;i++){
    const u=random()
    const x=w*u, y=h*(.83-.67*u+.085*Math.sin(u*8))+(random()+random()-1)*188
    const size=10+random()**3*170
    ctx.globalAlpha=(.012+.054*random())*(.38+Math.abs(u-.5))
    ctx.drawImage(cloud,x-size/2,y-size/2,size,size)
  }
  for(let i=0;i<4200;i++){
    const x=random()*w,y=random()*h,r=.28+random()**18*1.2
    ctx.fillStyle=i%6?'#e9f1ff':'#ffddb2'
    ctx.globalAlpha=.14+random()*.69
    ctx.beginPath()
    ctx.arc(x,y,r,0,Math.PI*2)
    ctx.fill()
    if(i%115===0){
      ctx.fillRect(x-4,y,8,.5)
      ctx.fillRect(x,y-4,.5,8)
      ctx.drawImage(cloud,x-13,y-13,26,26)
    }
  }
}

// A perspective layer also keeps the flight visible if WebGL is unavailable or still loading.
function animateTrails(canvas:HTMLCanvasElement,flight:{speed:number},paused:()=>boolean){
  const ctx=canvas.getContext('2d')!
  const points=Array.from({length:820},()=>({
    x:Math.random()-.5,y:Math.random()-.5,z:Math.random(),r:Math.random()
  }))
  const resize=new ResizeObserver(()=>{
    canvas.width=canvas.clientWidth
    canvas.height=canvas.clientHeight
  })
  resize.observe(canvas)
  let id=0,last=0,mx=0,my=0,px=0,py=0
  let pointerActive=false
  function leave(){pointerActive=false;mx=0;my=0}
  function pointer(e:PointerEvent){
    pointerActive=e.pointerType==='mouse' && navigator.maxTouchPoints===0
    mx=(e.clientX/innerWidth-.5)*.052
    my=(e.clientY/innerHeight-.5)*.052
  }
  function render(now:number){
    id=requestAnimationFrame(render)
    if(paused()){last=now;return}
    if(now-last<15)return
    const dt=Math.min(.08,(now-last)/1000)
    last=now
    const {width:w,height:h}=canvas
    const focal=Math.max(w,h)*.74
    px+=(mx-px)*.1
    py+=(my-py)*.1
    const v=flight.speed
    ctx.clearRect(0,0,w,h)
    ctx.lineCap='round'
    for(const p of points){
      p.z-=dt*(.058+v*1.05)
      if(p.z<.015)p.z+=1
      const dx=(p.x+px)*focal/p.z,dy=(p.y+py)*focal/p.z
      if(Math.abs(dx)>w*.7||Math.abs(dy)>h*.7) continue
      const nearX=dx-px*w/.052,nearY=dy-py*h/.052
      const influence=Math.max(0,1-Math.hypot(nearX,nearY)/135)**2
      const force=pointerActive?influence:0
      const sx=w*.5+dx+nearX*force*.74
      const sy=h*.5+dy+nearY*force*.74
      const length=v*.25*(.4+p.r)
      ctx.globalAlpha=Math.min(1,(1-p.z)*1.4)*(.35+.65*p.r)
      ctx.lineWidth=(.5+p.r*1.2+force*3)*(1.5-p.z)
      ctx.strokeStyle=p.r>.65?'#fff':'#b2cbff'
      ctx.beginPath()
      ctx.moveTo(sx,sy)
      ctx.lineTo(sx-dx*length+.15,sy-dy*length)
      ctx.stroke()
    }
  }
  document.addEventListener('pointerleave',leave)
  window.addEventListener('pointermove',pointer)
  id=requestAnimationFrame(render)
  return ()=>{
    document.removeEventListener('pointerleave',leave)
    window.removeEventListener('pointermove',pointer)
    resize.disconnect()
    cancelAnimationFrame(id)
  }
}

export function Opening({reduced,finish,enter,allowMotion}:{allowMotion:()=>void,reduced:boolean,finish:(keyboard:boolean)=>void,enter:()=>void}){
  const dialog=useRef<HTMLDialogElement>(null)
  const sequence=useRef<gsap.core.Timeline|null>(null)
  const tick=useRef(0)
  const flight=useRef({speed:0})
  const frozen=useRef(false)
  const [paused,setPaused]=useState(false)
  const [playing,setPlaying]=useState(false)
  const keyboard=useRef(false)
  const requested=useRef(false)

  useLayoutEffect(()=>{
    const root=dialog.current!
    if(!root.open) root.showModal()
    paintSky(root.querySelector('.cosmos')!)
    let disposed=false
    const trail=root.querySelector<HTMLCanvasElement>('.trails')!
    const stopTrails=reduced?undefined:animateTrails(trail,flight.current,()=>frozen.current)
    let dispose:(()=>void)|undefined
    if(!reduced && window.WebGL2RenderingContext){
      import('./galaxy').then(({galaxy})=>{
        if(disposed) return
        dispose=galaxy(root.querySelector('.stars')!,flight.current,()=>frozen.current)
        root.dataset.renderer=dispose?'webgl':'canvas'
      }).catch(()=>{root.dataset.renderer='canvas'})
    } else root.dataset.renderer='canvas'
    if(requested.current&&!reduced){ requested.current=false; start() }
    return ()=>{
      disposed=true
      stopTrails?.()
      dispose?.()
      cancelAnimationFrame(tick.current)
      sequence.current?.kill()
      sequence.current=null
      root.close()
    }
  },[reduced])

  function skip(){
    cancelAnimationFrame(tick.current)
    sequence.current?.kill()
    finish(keyboard.current)
  }
  function toggle(){
    frozen.current=!frozen.current
    setPaused(frozen.current)

  }
  function start(){
    if(sequence.current) return
    frozen.current=false
    setPaused(false)
    setPlaying(true)
    const root=dialog.current!
    root.querySelector<HTMLButtonElement>('.skip-film')!.focus({preventScroll:true})
    const el=(selector:string)=>root.querySelector<HTMLElement>(selector)!
    const photo=el('.film-photo')
    const frame=el('.film-stage')
    const text=el('.film-type')
    const offset=()=>frame.getBoundingClientRect().height/2-text.offsetTop-text.offsetHeight/2
    const target=()=>document.querySelector<HTMLElement>('.hero-photo')!.getBoundingClientRect()
    const center=(node:DOMRect,axis:'x'|'y')=>axis==='x'?node.left+node.width/2:node.top+node.height/2
    const shift=(axis:'x'|'y')=>center(target(),axis)-center(photo.getBoundingClientRect(),axis)
    // Retain every stage for reduced motion, without flight, zoom or sliding.
    sequence.current=reduced ? gsap.timeline({paused:true})
      .to(el('.launch'),{opacity:0,duration:.22})
      .to(el('.hello'),{opacity:1,duration:.35},.32)
      .to(root.querySelectorAll('.letter'),{opacity:1,duration:.25,stagger:.046},1.18)
      .to(photo,{opacity:1,duration:.6},2.65)
      .to(el('.aura'),{opacity:1,duration:.65},2.8)
      .to(el('.film-role'),{opacity:1,duration:.5},3.65)
      .to(root,{opacity:0,duration:.36},5.88)
      : gsap.timeline({paused:true,defaults:{ease:'power3.inOut'}})
      .to(el('.launch'),{opacity:0,scale:1.24,filter:'blur(8px)',duration:.58},0)
      .to(flight.current,{speed:1,duration:.58},0)
      .to(flight.current,{speed:.015,duration:1.06},.78)
      .to(el('.cosmos'),{scale:1.7,opacity:.46,duration:1.9},0)
      .set(text,{y:offset},0)
      .fromTo(el('.hello'),{opacity:0,y:14,filter:'blur(10px)'},{opacity:1,y:0,filter:'blur(0px)',duration:.63},.79)
      .fromTo(root.querySelectorAll('.letter'),{opacity:0,yPercent:60,filter:'blur(9px)'},{opacity:1,yPercent:0,filter:'blur(0px)',duration:.68,stagger:.074,ease:'power3.out'},1.5)
      .to(text,{y:0,duration:1.05},3.05)
      .fromTo(photo,{clipPath:'circle(0% at 50% 52%)',opacity:0,scale:.72},{clipPath:'circle(72% at 50% 50%)',opacity:1,scale:1,duration:1.22},3.23)
      .fromTo(el('.film-photo img'),{scale:1.18},{scale:1,duration:1.5},3.2)
      .to(el('.aura'),{opacity:1,duration:1.2},3.3)
      .fromTo(el('.film-role'),{opacity:0,y:10,letterSpacing:'.26em'},{opacity:1,y:0,letterSpacing:'.1em',duration:.86},4.36)
      .to(text,{opacity:0,y:-18,filter:'blur(6px)',duration:.62},5.7)
      .to(el('.aura'),{opacity:0,duration:.55},5.82)
      .to(flight.current,{speed:.64,duration:.72},5.86)
      .to(photo,{x:()=>shift('x'),y:()=>shift('y'),scale:()=>target().width/photo.offsetWidth,duration:1.13},5.95)
      .call(enter,[],6.2)
      .to(el('.space'),{opacity:0,duration:1.13},6.07)
      .to(el('.film-controls'),{opacity:0,duration:.4},6.48)

    // Keep the film on a real-time clock, excluding deliberate pauses.
    const timeline=sequence.current
    let last=performance.now(), elapsed=0
    function advance(now:number){
      if(!frozen.current && !document.hidden) elapsed+=Math.min(.2,Math.max(0,now-last)/1000)
      last=now
      timeline.time(elapsed,false)
      if(elapsed>=timeline.duration()) skip()
      else tick.current=requestAnimationFrame(advance)
    }
    tick.current=requestAnimationFrame(advance)

  }

  return <dialog ref={dialog} className={paused?'opening frozen':'opening'} aria-label="Portfolio introduction"
    onPointerDown={()=>{keyboard.current=false}} onKeyDown={()=>{keyboard.current=true}}
    onCancel={e=>{e.preventDefault();skip()}}>
    <div className="space" aria-hidden="true">
      <canvas className="cosmos"/>
      <canvas className="stars"/>
      <canvas className="trails"/>
      <i className="meteor"/><i className="meteor second"/>
    </div>
    <div className="launch">
      <motion.button className="begin" onClick={start} disabled={playing}
        whileHover={reduced?undefined:{scale:1.045}} whileTap={reduced?undefined:{scale:.97}}>
        Get Started <ArrowRight size={19}/>
      </motion.button>
      {reduced && <button className="enable-motion" onClick={()=>{requested.current=true;allowMotion()}}>Enable camera motion and play</button>}
    </div>
    <div className="film-stage" aria-hidden="true">
      <div className="film-frame">
        <div className="aura"/>
        <div className="film-photo"><img src="/Umesh.jpeg" alt="" width="960" height="1280"/></div>
      </div>
      <div className="film-type">
        <p className="hello">Hey, I'm</p>
        <div className="film-name">{['UMESH','REDDY','VADISELA'].map(word=>
          <span className="word" key={word}>{[...word].map((l,i)=><span className="letter" key={i}>{l}</span>)}</span>
        )}</div>
        <p className="film-role">Software Developer</p>
      </div>
    </div>
    <div className="film-controls">
      {!reduced && <button aria-label={paused?'Resume animation':'Pause animation'} onClick={toggle}>
        {paused?<Play size={16}/>:<Pause size={16}/>}
      </button>}
      <button className="skip-film" onClick={skip}>Skip Intro <FastForward size={14}/></button>
    </div>
  </dialog>
}
