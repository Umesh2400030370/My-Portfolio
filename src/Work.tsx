import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { projects } from './content'

function Artwork({ index }: { index: number }) {
  return <svg className="art" viewBox="0 0 960 550" aria-hidden="true" preserveAspectRatio="xMidYMid slice">
    {index === 0 ? <>
      <rect width="960" height="550" fill="#234fcb"/>
      <g stroke="#9bbcff" fill="none" opacity=".68">
        {Array.from({length:52}, (_,i) => <path key={i}
          transform={`translate(${i*16-480} ${i*8-215})`}
          d="M-500 890C180 670 90 270 260 284S490 657 610 306S870 375 990 -300"/>)}
      </g>
      <g stroke="white" opacity=".5" fill="none" strokeDasharray="4 7">
        <circle cx="480" cy="275" r="223"/><circle cx="480" cy="275" r="178"/>
        <path d="M480 0V550M0 275H960"/>
      </g>
      <path d="M-10 423H148L212 359H360L402 317 M565 239H640L725 154H990" stroke="#f4f4ec" fill="none" strokeWidth="5"/>
      <g fill="#f4f4ec">
        <circle cx="212" cy="359" r="12"/><circle cx="725" cy="154" r="12"/>
        <path className="pin" fillRule="evenodd" d="M480 401C448 360 376 298 376 229a104 104 0 1 1 208 0C584 298 512 360 480 401ZM462 174h36v37h37v36h-37v37h-36v-37h-37v-36h37Z"/>
      </g>
    </> : <>
      <defs>
        <pattern id="weave" width="104" height="104" patternUnits="userSpaceOnUse">
          <rect width="104" height="104" fill="#edb574"/>
          <path fill="#9f321e" d="M0 52 52 0 104 52 52 104Z"/>
          <path stroke="#ffe9ba" strokeWidth="4" fill="#34293a" d="M16 52 52 16 88 52 52 88Z"/>
          <path fill="#de6033" d="M31 52 52 31 73 52 52 73Z"/>
          <path fill="#423047" d="M0 0h30L0 30ZM104 0H74l30 30ZM0 104V74l30 30ZM104 104V74l-30 30Z"/>
          <circle cx="52" cy="52" r="6" fill="#ffdfa8"/>
        </pattern>
        <pattern id="threads" width="4" height="4" patternUnits="userSpaceOnUse">
          <path d="M0 0H4M0 0V4" stroke="#482b16" opacity=".32"/>
        </pattern>
      </defs>
      <rect width="960" height="550" fill="#edc792"/>
      <g transform="rotate(-14 480 275)">
        <rect x="-100" y="-230" width="1160" height="995" fill="url(#weave)"/>
        {[-50,836].map(x=><g key={x} transform={`translate(${x})`}>
          <rect y="-200" width="180" height="950" fill="#372638"/>
          {[10,22,34,145,157,169].map(n=><path key={n} d={`M${n} -200V750`} stroke="#e5ab63" strokeWidth="4"/>)}
          <rect x="40" y="-200" width="100" height="950" fill="url(#weave)"/>
        </g>)}
      </g>
      <rect width="960" height="550" fill="url(#threads)"/>
      <g className="tag" transform="rotate(9 480 275)">
        <rect x="370" y="121" width="220" height="308" fill="#3c2319" opacity=".25"/>
        <rect x="364" y="113" width="220" height="308" fill="#fff5dc"/>
        <circle cx="474" cy="143" r="9" fill="#693425"/>
        <path d="M474 143Q424 29 532 -80" stroke="#e8bb7d" strokeWidth="5" fill="none"/>
        <path d="M474 180 555 261 474 342 393 261Z" fill="url(#weave)"/>
        <path d="M406 370H542M426 383H522" stroke="#672d1a" strokeWidth="5"/>
      </g>
    </>}
  </svg>
}

const pathFor = (index:number) => '/work/' + projects[index].slug + '/'

export function Projects() {
  const rail = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  function move(index:number) {
    const track = rail.current!
    track.scrollTo({left:index === 0 ? 0 : track.scrollWidth - track.clientWidth})
  }
  return <section id="projects" aria-labelledby="work-title" aria-roledescription="carousel" tabIndex={-1}>
    <div className="work-heading">
      <h2 id="work-title" className="display">Selected <em>work</em></h2>
      <div className="controls">
        <span aria-live="polite">0{active+1} / 02</span>
        <button aria-label="Previous project" disabled={active===0} onClick={()=>move(0)}><ArrowLeft/></button>
        <button aria-label="Next project" disabled={active===1} onClick={()=>move(1)}><ArrowRight/></button>
      </div>
    </div>
    <div className="rail" ref={rail}
      onKeyDown={event=>{
        if (!['ArrowRight','ArrowLeft'].includes(event.key)) return
        event.preventDefault()
        const index = event.key === 'ArrowRight' ? 1 : 0
        move(index)
        event.currentTarget.querySelectorAll('a')[index].focus({preventScroll:true})
      }}
      onScroll={({currentTarget:t})=>setActive(t.scrollLeft > (t.scrollWidth-t.clientWidth)/2 ? 1 : 0)}>
      {projects.map((project,index)=>
        <a key={project.slug} href={pathFor(index)} className="project" onFocus={e=>{if(e.currentTarget.matches(':focus-visible')) move(index)}}>
          <div className="frame">
            <Artwork index={index}/>
            <span className="peek">View case study <ArrowUpRight size={18}/></span>
          </div>
          <div className="caption"><div><small>0{index+1} / {project.type}</small>
            <h3>{project.name}</h3></div><ArrowUpRight aria-hidden="true"/></div>
        </a>
      )}
    </div>
  </section>
}

export function CaseStudy({index,theme}:{index:number,theme:ReactNode}) {
  const project = projects[index]
  const next = (index + 1) % projects.length
  const reduced = useReducedMotion()
  useEffect(()=>{ document.title = project.name + ' | Umesh Reddy Vadisela' },[project])
  return <main className="study">
    <header className="flex items-center justify-between">
      <a href="/" className="logo" aria-label="Umesh Reddy home">UR<span>.</span></a>
      <a className="back" href="/#projects"><ArrowLeft size={18}/> Selected work</a>
      {theme}
    </header>
    <motion.div initial={reduced ? false : {opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:.55, delay:reduced ? 0 : .16}}>
      <small>Case study 0{index+1} / {project.type}</small>
      <h1>{project.name}</h1>
      <p className="subtitle">{project.title}</p>
      <div className="frame"><Artwork index={index}/></div>
    </motion.div>
    {[
      ['Problem',project.problem], ['Solution',project.description],
      [index ? 'Planned architecture' : 'Architecture',project.detail],
      ['Technologies',project.technology],
    ].map(([title,copy],i)=>
      <motion.section key={title} initial={reduced ? false : {y:25}} whileInView={{y:0}} viewport={{once:true}}>
        <h2>{title}</h2><div><p>{copy}</p>
        {i===2 && <ol aria-label={index ? 'Planned customer journey':'System overview'}>
          {project.flow.map(step=><li key={step}>{step}</li>)}
        </ol>}</div>
      </motion.section>)}
    <a className="next" href={pathFor(next)}><small>Next project</small>{projects[next].name}<ArrowRight/></a>
  </main>
}
