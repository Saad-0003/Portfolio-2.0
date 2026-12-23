"use client"
import dynamic from "next/dynamic"
import { Component, useCallback, useEffect, useRef, useState } from "react"
import { Pause, Play } from "lucide-react"
import { neural } from "@/graphics/neural"
import { mobileScale, wave } from "@/graphics/wave"

const Scene = dynamic(()=>import("./WaveScene"),{ssr:false})
class RenderBoundary extends Component<{children:React.ReactNode}> {
  state = {failed:false}
  static getDerivedStateFromError(){ return {failed:true} }
  render(){return this.state.failed ? null : this.props.children}
}

export function Hero(){
  const poster=useRef<HTMLCanvasElement>(null)
  const surface=useRef<HTMLDivElement>(null)
  const [field,setField]=useState<ReturnType<typeof wave> & {target:Float32Array}>()
  const [network,setNetwork]=useState(false)
  const gesture=useRef({down:false,x:0,y:0,cancel:false})
  const redraw=useRef<(value?:boolean)=>void>(()=>{})
  useEffect(()=>redraw.current(network),[network])
  const pointer=useRef({x:0,y:0,active:false})
  const [visible,setVisible]=useState(true)
  const [paused,setPaused]=useState(false)
  const [reduced,setReduced]=useState(false)
  const [capable,setCapable]=useState(false)
  const ready=useCallback((show:boolean)=>{
    if(surface.current && show!==surface.current.classList.contains("live"))
      surface.current.classList.toggle("live",show)
    if(!show)redraw.current()
  },[])
  useEffect(()=>{
    const target=surface.current!
    const canvas=poster.current!
    const motion=matchMedia("(prefers-reduced-motion: reduce)")
    const data=wave(innerWidth<700 ? 27000 : 95000)
    const targetPositions=neural(data.position)
    let graph=false
    const draw=(value=graph)=>{
      graph=value
      if(target.classList.contains('live'))return
      const w=canvas.width=target.clientWidth, h=canvas.height=target.clientHeight
      const ctx=canvas.getContext("2d")!
      ctx.fillStyle="white"
      const scale=mobileScale(w,h)
      for(let i=0;i<data.position.length/3;i++){
        if(graph){
          ctx.globalAlpha=data.grain[4*i+1]*targetPositions[4*i+3]
          ctx.fillRect(targetPositions[4*i]*w,targetPositions[4*i+1]*h,1.1,1.1)
          continue
        }
        ctx.globalAlpha=data.grain[4*i+1]*.87
        ctx.fillRect(data.position[3*i]*w,((data.position[3*i+1]-.5)*scale+.5)*h,1.1,1.1)
      }
    }
    redraw.current=draw
    const resize=new ResizeObserver(()=>draw())
    resize.observe(target)
    const update=()=>setVisible(!document.hidden && target.getBoundingClientRect().bottom>0)
    const observe=new IntersectionObserver(update)
    observe.observe(target)
    const home=()=>setNetwork(false)
    window.addEventListener("home-wave",home)
    const preference=()=>setReduced(motion.matches)
    motion.addEventListener("change",preference)
    document.addEventListener("visibilitychange",update)
    const frame=requestAnimationFrame(()=>{
      preference()
      setField({...data,target:targetPositions})
      if(typeof WebGL2RenderingContext!=="undefined"){
        const probe=document.createElement("canvas").getContext("webgl2")
        setCapable(!!probe)
        probe?.getExtension("WEBGL_lose_context")?.loseContext()
      }
    })
    return ()=>{
      window.removeEventListener("home-wave",home)
      cancelAnimationFrame(frame)
      resize.disconnect()
      observe.disconnect()
      motion.removeEventListener("change",preference)
      document.removeEventListener("visibilitychange",update)
    }
  },[])
  return <>
    <div ref={surface} className="surface"
      onPointerMove={e=>{
        const rect=e.currentTarget.getBoundingClientRect()
        pointer.current.x=(e.clientX-rect.left)/rect.width
        pointer.current.y=(e.clientY-rect.top)/rect.height
        pointer.current.active=true
      }} onPointerLeave={()=>pointer.current.active=false}>
      <canvas ref={poster} aria-hidden="true"/>
      <button className="art-hit" aria-label="Neural network" aria-pressed={network}
      onPointerDown={e=>{
        const g=gesture.current
        if(!e.isPrimary || e.button!==0 || g.down){g.cancel=true;return}
        Object.assign(g,{x:e.clientX,y:e.clientY,down:true,cancel:false})
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={e=>{
        const g=gesture.current
        if(g.down && Math.hypot(e.clientX-g.x,e.clientY-g.y)>8) g.cancel=true
      }}
      onPointerCancel={()=>Object.assign(gesture.current,{cancel:true,down:false})}
      onPointerUp={e=>{
        const g=gesture.current
        if(Math.hypot(e.clientX-g.x,e.clientY-g.y)>8) g.cancel=true
        g.down=false
        if(e.pointerType!=="mouse") pointer.current.active=false
      }}
      onClick={e=>{
        if(!e.detail || !gesture.current.cancel) setNetwork(value=>!value)
      }}>
      <span>{network?"Return to wave":"Reveal network"}</span>
    </button>
      {field && capable && <RenderBoundary><Scene network={network} field={field} pointer={pointer} ready={ready}
        running={visible && !paused && !reduced}/></RenderBoundary>}
    </div>
    {capable && !reduced && <button className="pause" onClick={()=>setPaused(!paused)}
      aria-label={paused?"Resume animation":"Pause animation"}>{paused?<Play size={16}/>:<Pause size={16}/>}</button>}
  </>
}
