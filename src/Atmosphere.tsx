import { useEffect, useRef } from 'react'

export function Atmosphere({ paused }: {paused:boolean}) {
  const scene=useRef<HTMLDivElement>(null)
  const frozen=useRef(paused)
  const restart=useRef<()=>void>(()=>{})
  useEffect(()=>{
    frozen.current=paused
    if(!paused) restart.current()
  },[paused])
  useEffect(()=>{
    const layer=scene.current!
    const hero=layer.parentElement!
    const portrait=layer.querySelector<HTMLElement>('.portrait-system')!
    const dust=layer.querySelector<HTMLCanvasElement>('.dust')!
    const ctx=dust.getContext('2d')!
    let interacting=false,x=0,y=0,tx=0,ty=0,elapsed=0,last=0,frame=0,visible=true,done=false,dirty=true

    const pointer=(e:PointerEvent)=>{
      if(frozen.current) return
      interacting=e.pointerType==='mouse' && navigator.maxTouchPoints===0
      const rect=hero.getBoundingClientRect()
      tx=2*(e.clientX-rect.left)/rect.width-1
      ty=1-2*(e.clientY-rect.top)/rect.height
    }
    const reset=()=>{interacting=false;tx=0;ty=0}
    const resize=new ResizeObserver(()=>{
      dust.width=layer.clientWidth
      dust.height=layer.clientHeight
      dirty=true
      start()
    })
    const particles=Array.from({length:138},()=>[Math.random(),Math.random(),.65+Math.random()*1.6])
    function paint(t:number){
      const w=dust.width,h=dust.height
      ctx.clearRect(0,0,w,h)
      const dark=document.documentElement.dataset.theme==='dark'
      ctx.fillStyle=dark?'#dceaff':'#5775ce'
      for(const [a,b,r] of particles){

        let sx=a*w+Math.sin(t*.73+b*14)*28+x*14*r
        let sy=(b*h+Math.cos(t*.85+a*9)*17-y*15*r-t*7*r+h*100)%h
        if(w<800&&sy<h*.51)continue
        const glint=.5+.5*Math.sin(t*2.2+a*80)
        const dx=sx-(tx+1)*w*.5,dy=sy-(1-ty)*h*.5
        const force=interacting?Math.max(0,1-Math.hypot(dx,dy)/155)**2:0
        sx+=dx*force*.85
        sy+=dy*force*.85
        ctx.globalAlpha=Math.min(1,(.18+.56*glint)*(w>800&&sx<w*.52?.48:1)+force*.8)
        ctx.beginPath()
        if(r>1.95){
          const size=r*(1.6+force*2+glint*1.1)
          for(let i=0;i<8;i++){
            const dist=i%2?size*.22:size
            ctx.lineTo(sx+Math.cos(i*Math.PI/4)*dist,sy+Math.sin(i*Math.PI/4)*dist)
          }
        }else ctx.arc(sx,sy,r*(1+force),0,Math.PI*2)
        ctx.fill()
      }
      ctx.globalAlpha=1
      ctx.lineWidth=.9
      ctx.strokeStyle='rgba(112,143,223,.29)'
      for(let i=0;i<17;i++){
        const v=i/16
        const shift=Math.sin(t*1.03+v*1.7)*h*.086
        ctx.beginPath()
        ctx.moveTo(0,h*(.78+.16*v)+shift)
        ctx.bezierCurveTo(w*.33,h*(.45+v*.39)-shift,w*.57,h*(1.43-v*.29)+shift,w,h*(.42+v*.26)+shift)
        ctx.stroke()
      }
    }
    function run(now:number){
      if (!visible||done) return
      if(dirty||(!frozen.current && now-last>=15)){
        if(!frozen.current) elapsed+=Math.min(50,now-last)*.001
        last=now
        x+=(tx-x)*.09
        y+=(ty-y)*.09
        layer.style.setProperty('--mx',(70+x*15)+'%')
        layer.style.setProperty('--my',(46-y*18)+'%')
        paint(elapsed)
        portrait.style.transform='translate3d('+(x*18)+'px,'+(-y*15)+'px,0)'
        portrait.style.setProperty('--px',(-x*15)+'px')
        portrait.style.setProperty('--py',(y*13)+'px')
        dirty=false
      }
      if(!frozen.current) frame=requestAnimationFrame(run)
    }
    function start(){
      cancelAnimationFrame(frame)
      if(visible&&!done) frame=requestAnimationFrame(run)
    }
    restart.current=start
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting
      start()
    })
    observer.observe(layer)
    resize.observe(layer)
    hero.addEventListener('pointermove',pointer)
    hero.addEventListener('pointerleave',reset)
    return ()=>{
      done=true
      observer.disconnect()
      resize.disconnect()
      hero.removeEventListener('pointermove',pointer)
      hero.removeEventListener('pointerleave',reset)
      cancelAnimationFrame(frame)

    }
  },[])
  return <div ref={scene} className="atmosphere">
    <canvas className="dust" aria-hidden="true"/>
    <div className="portrait-system">
      <div aria-hidden="true" className="halo-morph"/>
      <div className="paths" aria-hidden="true">
        <i className="orbit-track"/><i className="orbit-track"/><i className="orbit-track"/>
      </div>
      <div className="hero-photo">
        <img src="/Umesh.jpeg" width="960" height="1280" alt="Umesh Reddy Vadisela" fetchPriority="high"/>
      </div>
    </div>
  </div>
}
