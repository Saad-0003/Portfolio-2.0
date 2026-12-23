"use client"

import Link from "next/link"
import Image from "next/image"
import { useRef, useState } from "react"
import { useGSAP } from "@gsap/react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { ArrowUpRight, ChevronUp, ChevronDown, List, GalleryVerticalEnd } from "lucide-react"
import { projects } from "@/content"
import { panel, wheel } from "@/graphics/wheel"
import { Footer } from "./Footer"

gsap.registerPlugin(useGSAP,ScrollTrigger)
const number=(i:number)=>String(i).padStart(2,"0")
const path=(i:number)=>"/projects/"+projects[i].slug

export function Gallery(){
  const root=useRef<HTMLElement>(null)
  const [large,setLarge]=useState(false)
  const [index,setIndex]=useState(false)
  const [active,setActive]=useState(0)
  const selected=useRef(0)
  const switching=useRef(false)
  const pending=useRef<number|null>(null)
  const total=projects.length
  const show=large && !index
  const project=projects[active]

  function go(i:number,instant=false){
    const el=root.current
    if(!el || i<0 || i>=total) return
    const distance=show?el.offsetHeight-innerHeight:innerHeight*.8*(total-1)
    window.scrollTo({top:el.offsetTop+distance*i/Math.max(1,total-1),behavior:instant?"instant":"smooth"})
  }

  useGSAP(()=>{
    const query=matchMedia("(min-width: 900px) and (min-height: 630px) and (prefers-reduced-motion: no-preference)")
    const change=()=>setLarge(query.matches && total>1)
    change()
    query.addEventListener("change",change)
    return ()=>query.removeEventListener("change",change)
  },{scope:root})

  useGSAP(()=>{
    const el=root.current
    if(!el || !show) return
    switching.current=false
    const restore=pending.current
    pending.current=null
    if(restore!==null) go(restore,true)
    const cards=Array.from(el.querySelectorAll<HTMLElement>(".wheel-panel"))
    function paint(progress:number){
      if(switching.current || !cards[0]?.isConnected) return
      const {active:i,t}=wheel(total,progress)
      if(selected.current!==i){
        selected.current=i
        setActive(i)
      }
      cards.forEach((card,j)=>{
        const diff=j-t
        card.hidden=Math.abs(diff)>1.29
        if(card.hidden)return
        const {y,scale,angle,opacity}=panel(diff)
        card.style.transform="translate(-50%,-50%) translateY("+y+"svh) perspective(145svh) rotateX("+(-angle)+"deg) scale("+scale+")"
        card.style.opacity=String(opacity)
        card.style.zIndex=String(j===i?2:1)
      })
    }
    const proxy={progress:0}
    const animation=gsap.to(proxy,{
      progress:1,ease:"none",onUpdate:()=>paint(proxy.progress),
      scrollTrigger:{trigger:el,start:"top top",end:"bottom bottom",scrub:.14,invalidateOnRefresh:true}
    })
    paint(restore===null ? animation.scrollTrigger?.progress ?? 0 : restore/(total-1))
    const intro=gsap.fromTo(".wheel-stage",{opacity:0},{opacity:1,ease:"none",
      scrollTrigger:{trigger:el,start:"top 97%",end:"top 15%",scrub:true}})
    const refresh=()=>ScrollTrigger.refresh()
    document.fonts.ready.then(()=>{if(el.isConnected) refresh()})
    return ()=>{intro.kill();animation.kill()}
  },{scope:root,dependencies:[show],revertOnUpdate:true})

  function switchView(){
    switching.current=true
    if(index && large) pending.current=selected.current
    setIndex(!index)
    requestAnimationFrame(()=>{
      if(!index || !large) root.current?.scrollIntoView()
      root.current?.querySelector<HTMLButtonElement>(".view-mode")?.focus({preventScroll:true})
    })
  }

  return <section ref={root} id="projects" aria-label="Projects" className={show?"wheel":"project-list"}
    style={show?{height:(100+80*(total-1))+"svh"}:undefined}
    onKeyDown={e=>{
      if(!show || (e.key!=="ArrowDown" && e.key!=="ArrowUp"))return
      const next=active+(e.key==="ArrowDown"?1:-1)
      if(next>=0 && next<total){e.preventDefault();go(next)}
    }}>
    <div className={show?"wheel-sticky":"screen"}>
      <h2 className={show?"sr-only":"list-title"}>Projects</h2>
      {show && <svg width="0" height="0" aria-hidden="true" className="absolute">
        <defs><clipPath id="bow" clipPathUnits="objectBoundingBox">
          <path d="M.041 .004 Q.027 0 .023 .033 Q-.023 .5 .023 .966 Q.026 1 .043 .997 Q.5 .911 .957 .997 Q.974 1 .977 .966 Q1.023 .5 .977 .033 Q.973 0 .959 .004 Q.5 .116 .041 .004Z"/>
        </clipPath></defs>
      </svg>}
      <ol key={show?"wheel":"list"} className={show?"wheel-stage":index?"compact":"cards"}>
        {projects.map((p,i)=><li key={p.slug} className={show?"wheel-panel":""} aria-hidden={show && i!==active}>
          <Link aria-current={!show && i===active?"true":undefined} href={path(i)} prefetch={false} tabIndex={show?-1:0} aria-label={p.title}
            onFocus={()=>{if(!show){selected.current=i;setActive(i)}}}>
            {(!index||show) && <Image src={p.cover} width={1912} height={823} alt={p.alt}
              sizes="(min-width: 900px) 65vw, 90vw" onLoad={()=>{if(show) ScrollTrigger.refresh()}}/>}
            {!show && <div className="row"><strong>{p.title}</strong><span>{p.scope}</span><ArrowUpRight className="out"/></div>}
          </Link>
        </li>)}
      </ol>
      {show && project && <>
        <div className="counter">{number(active+1)} / {number(total)}</div>
        <div className="arrows">
          <button aria-label="Previous project" disabled={!active} onClick={()=>go(active-1)}><ChevronUp/></button>
          <button aria-label="Next project" disabled={active===total-1} onClick={()=>go(active+1)}><ChevronDown/></button>
        </div>
        <div className="caption">
          <div aria-live="polite" aria-atomic="true"><div key={project.slug}>
            <h3>{project.title}</h3><p>{project.scope}</p>
          </div></div>
          <Link href={path(active)} aria-label={"View project "+project.title}>View project <ArrowUpRight className="out" size={18}/></Link>
        </div>
      </>}
      <Footer>{total>1 && <button className="view-mode" onClick={switchView}>
        {index?<><GalleryVerticalEnd size={18}/>Gallery</>:<><List size={20}/>Index</>}
      </button>}</Footer>
    </div>
  </section>
}
