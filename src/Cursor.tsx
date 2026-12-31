import { useEffect } from 'react'
import './cursor.css'

const interactive='a[href],button:not(:disabled),summary,[role="button"]'

export function Cursor(){
  useEffect(()=>{
    const device=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference) and (forced-colors:none)')
    let disconnect:(()=>void)|undefined
    function configure(){
      disconnect?.()
      disconnect=device.matches && navigator.maxTouchPoints===0 ? attachCursor() : undefined
    }
    configure()
    device.addEventListener('change',configure)
    return ()=>{device.removeEventListener('change',configure);disconnect?.()}
  },[])
  return null
}

function attachCursor(){
  const root=document.documentElement
  const layer=document.createElement('div')
  layer.className='cursor-layer'
  layer.dataset.kind='rest'
  layer.setAttribute('aria-hidden','true')
  function part(name:string){
    const el=document.createElement('i')
    el.className=name
    layer.append(el)
    return el
  }
  const trail=Array.from({length:6},(_,i)=>({
    el:part('cursor-glint'),x:0,y:0,size:1-i*.13
  }))
  const ring=part('cursor-ring')
  const dot=part('cursor-dot')
  let x=0,y=0,rx=0,ry=0,visible=false,frame=0,previous=0
  let target:HTMLElement|null=null
  let rect:DOMRect|undefined
  let lastMove=0
  const ctrl=new AbortController()
  const opts={passive:true,signal:ctrl.signal}

  function hover(next:HTMLElement|null){
    if(next===target)return
    target?.style.removeProperty('--pull-x')
    target?.style.removeProperty('--pull-y')
    target?.classList.remove('magnetized')
    target=next
    rect=undefined
    layer.dataset.kind=!target?'rest':target.matches('.project')?'project':target.matches('button,summary,.action,.pill')?'control':'link'
    if(target && !target.matches('.action,.project,.skip,.explore,.stack button')){
      rect=target.getBoundingClientRect()
      target.classList.add('magnetized')
    }
  }
  function updateTarget(el:Element|null){
    hover(el?.closest<HTMLElement>(interactive)??null)
    if(target && rect){
      const u=(x-rect.left)/rect.width-.5
      const v=(y-rect.top)/rect.height-.5
      target.style.setProperty('--pull-x',Math.max(-5,Math.min(5,u*10))+'px')
      target.style.setProperty('--pull-y',Math.max(-4,Math.min(4,v*8))+'px')
    }
  }
  // Modal dialogs paint above the entire document, including fixed overlays.
  function mount(){
    const host=document.querySelector('dialog.opening[open]')??document.body
    if(layer.parentNode!==host)host.append(layer)
    if(visible)updateTarget(document.elementFromPoint(x,y))
  }
  mount()
  const observer=new MutationObserver(records=>{
    if(records.some(r=>r.target===home||r.type==='attributes'))mount()
  })
  const home=document.getElementById('home')
  if(home)observer.observe(home,{childList:true,subtree:true,attributes:true,attributeFilter:['disabled']})

  function draw(time:number){
    frame=0
    const step=Math.min(3,Math.max(.25,(time-previous)/16.67))
    previous=time
    const follow=1-Math.pow(.73,step)
    rx+=(x-rx)*follow
    ry+=(y-ry)*follow
    dot.style.transform='translate3d('+x+'px,'+y+'px,0)'
    ring.style.transform='translate3d('+rx+'px,'+ry+'px,0)'
    let tx=x,ty=y
    const fade=Math.max(0,1-(time-lastMove)/260)
    for(const point of trail){
      point.x+=(tx-point.x)*(1-Math.pow(.52,step))
      point.y+=(ty-point.y)*(1-Math.pow(.52,step))
      point.el.style.transform='translate3d('+point.x+'px,'+point.y+'px,0) scale('+point.size+')'
      point.el.style.opacity=String(fade*.27*point.size)
      tx=point.x
      ty=point.y
    }
    if(visible&&(fade>0||Math.abs(x-rx)+Math.abs(y-ry)>.15))frame=requestAnimationFrame(draw)
  }
  function move(e:PointerEvent){
    if(e.pointerType!=='mouse'){hide();return}
    x=e.clientX
    y=e.clientY
    if(!visible){
      visible=true
      rx=x;ry=y
      for(const p of trail){p.x=x;p.y=y}
      root.classList.add('cursor-ready')
    }
    updateTarget(e.target instanceof Element?e.target:null)
    lastMove=performance.now()
    if(!frame)frame=requestAnimationFrame(draw)
  }
  function ripple(e:PointerEvent){
    if(e.button!==0||e.pointerType!=='mouse')return
    move(e)
    const wave=part('cursor-wave')
    wave.style.left=x+'px'
    wave.style.top=y+'px'
    const animation=wave.animate([{scale:.22,opacity:.85},{scale:1.3,opacity:0}],
      {duration:520,easing:'cubic-bezier(.14,.65,.38,1)',fill:'forwards'})
    animation.onfinish=()=>wave.remove()
  }
  function hide(){
    hover(null)
    visible=false
    root.classList.remove('cursor-ready')
    cancelAnimationFrame(frame)
    frame=0
  }
  window.addEventListener('pointermove',move,opts)
  window.addEventListener('pointerdown',ripple,opts)
  window.addEventListener('blur',hide,opts)
  window.addEventListener('keydown',e=>{if(e.key==='Tab')hide()},opts)
  document.addEventListener('pointerleave',hide,opts)
  document.addEventListener('scroll',()=>{
    if(!visible)return
    updateTarget(document.elementFromPoint(x,y))
  },{...opts,capture:true})
  return ()=>{
    ctrl.abort()
    observer.disconnect()
    hide()
    layer.remove()
  }
}
