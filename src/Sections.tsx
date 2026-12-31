import { useLayoutEffect, useRef, useState } from 'react'
import { ArrowUp, ArrowUpRight, Download, Code2, Globe, Database, Wrench, Cpu, Plus, GraduationCap, Award, MoveUpRight, Mail } from 'lucide-react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { certificates, education, profiles, skills } from './content'

import { Projects } from './Work'

gsap.registerPlugin(ScrollTrigger)

export function Sections() {
  const [skill, setSkill]=useState(0)
  const icons=[Code2, Globe, Database, Wrench, Cpu]
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const media = gsap.matchMedia()
    media.add('(prefers-reduced-motion: no-preference)', () => {
      const select = (selector: string) => root.current!.querySelectorAll<HTMLElement>(selector)
      select('section:not(#projects), footer, .work-heading').forEach(section => {
        gsap.from(Array.from(section.children), {
          y:24, opacity:.4, duration:.62, stagger:.05, ease:'power3.out', clearProps:'transform',
          scrollTrigger:{trigger:section, start:'top 95%', once:true},
        })
      })
      select('.step').forEach(row => {
        gsap.from(row, {x:-12, opacity:.4, duration:.48,
          scrollTrigger:{trigger:row, start:'top 94%', once:true}})
      })
      gsap.from('.progress-line', {scaleY:0, transformOrigin:'top', ease:'none',
        scrollTrigger:{trigger:'.timeline', start:'top 80%', end:'bottom 70%', scrub:.4}})
      gsap.from('.frame .art',{scale:1.12,duration:1.1,ease:'power3.out',
        scrollTrigger:{trigger:'.rail',start:'top 96%',once:true}})
      gsap.to('.orbit',{rotation:90,borderRadius:'66% 34% 30% 70% / 60% 56% 44% 40%',ease:'none',
        scrollTrigger:{trigger:'#internship',start:'top bottom',end:'bottom top',scrub:.5}})
    },root)
    return ()=>media.revert()
  },[])
  return <div ref={root} className="chapters">
    <Projects/>
    <div className="bento">
      <section id="about">
        <h2>About me</h2>
        <p className="statement">I’m Umesh Reddy Vadisela, a computer science student from <em>Nandyal, India.</em></p>
        <p>I like tracing a feature from the interface down to the database. My emergency response project brought those pieces together with Java microservices and PostgreSQL.</p>
      </section>
      <section id="skills">
        <h2>Technical skills</h2>
        <div className="stack" role="group" aria-label="Technology categories">
          {skills.map(([name],i)=>{
            const Icon=icons[i]
            return <button key={name} title={name} aria-label={name} aria-controls="skill-list" aria-pressed={skill===i} onClick={()=>setSkill(i)}><Icon/></button>
          })}
        </div>
        <div id="skill-list" aria-live="polite">
          <h3>{skills[skill][0]}</h3><p key={skill}>{skills[skill][1]}</p>
        </div>
      </section>
      <section id="education">
        <h2><GraduationCap/> Education</h2>
        <ol className="timeline">
          {education.map(([years, school, course, grade], i) =>
            <li key={school}>
              {i===0 && <span className="progress-line" aria-hidden="true"/>}
              <div className="step"><small>{years}</small><h3>{school}</h3><p>{course}</p><strong>{grade}</strong></div>
            </li>)}
        </ol>
      </section>
      <section id="certifications">
        <h2><Award/> Certifications</h2>
        {certificates.map(([name,issuer,date])=><details key={name} onToggle={()=>ScrollTrigger.refresh(true)}>
          <summary>{name}<Plus/></summary><p>{issuer} · {date}</p>
        </details>)}
      </section>
      <section id="internship">
        <div className="orbit" aria-hidden="true"/>
        <small>Internship / April – June 2026</small>
        <h2>Data Analytics<br/> Virtual Internship</h2>
        <p>Eight weeks with EduSkills and AICTE, supported by Google Cloud.</p>
      </section>
      <section id="profiles">
        <h2>Coding profiles</h2>
        {profiles.map(([name,user,url])=>
          <a className="profile" key={name} href={url} target="_blank" rel="noreferrer">
            {name}<span>{user}</span><ArrowUpRight aria-hidden="true"/>
          </a>)}
      </section>
      <section id="resume">
        <Download size={36}/>
        <h2>Resume</h2>
        <a className="pill" download="Umesh-Reddy-Vadisela-Resume.pdf" href="/resume.pdf">Download PDF <MoveUpRight size={20}/></a>
      </section>
    </div>
    <footer id="contact" aria-label="Contact">
      <small><Mail size={16}/> Get in Touch</small>
      <h2>Let’s <em>connect.</em></h2>
      <a className="email" href="mailto:2400030370cse1@gmail.com">2400030370cse1@gmail.com <ArrowUpRight aria-hidden="true"/></a>
      <div className="end">
        <span>© {new Date().getFullYear()} Umesh Reddy Vadisela</span>
        <a href="https://www.linkedin.com/in/umeshreddy-vadisela-46198a343" target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight aria-hidden="true"/></a>
        <a href="#home">Back to top <ArrowUp aria-hidden="true"/></a>
      </div>
    </footer>
  </div>
}
