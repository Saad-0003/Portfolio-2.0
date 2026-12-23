"use client"

import {useEffect,useRef,useState} from "react"
import {Pause,Play} from "lucide-react"
import {randomSequence} from "@/graphics/wave"

export function Knot(){
  const ref=useRef<HTMLCanvasElement>(null)
  const [pause,setPause]=useState(false)
  const [reduced,setReduced]=useState(false)
  const clock=useRef(0)
  useEffect(()=>{
    const canvas=ref.current!
    const ctx=canvas.getContext("2d")!
    const random=randomSequence(420)
    const {cos,sin}=Math
    const count=innerWidth<600?16000:44000
    const field=new Float32Array(count*5)
    // Two periodic splines define the twisting edges of a closed ribbon.
    const inner=[[160,522],[210,570],[297,561],[398,474],[509,438],[614,488],[719,546],[704,612],[588,651],[474,632],[344,587],[288,505],[350,399],[459,286],[591,251],[636,327],[540,414],[421,392],[303,380],[192,423]]
    const outer=[[165,520],[261,609],[331,701],[391,735],[490,694],[591,639],[718,605],[690,561],[570,539],[506,486],[443,443],[363,481],[331,580],[417,682],[528,662],[538,499],[512,413],[438,364],[318,389],[184,434]]
    function spline(points:number[][],t:number,axis:number){
      const i=Math.floor(t), f=t-i, n=points.length
      const a=points[(i+n-1)%n][axis],b=points[i][axis],c=points[(i+1)%n][axis],d=points[(i+2)%n][axis]
      return b+.5*f*(c-a+f*(2*a-5*b+4*c-d+f*(3*(b-c)+d-a)))
    }
    for(let i=0;i<count;i++){
      const t=random()*inner.length, angle=random()*Math.PI*2
      const v=(1+cos(angle))*.5
      const spread=random()<.14?32:3.8
      for(let axis=0;axis<2;axis++){
        const x=spline(inner,t,axis)*(1-v)+spline(outer,t,axis)*v
        field[i*5+axis]=(x-(axis?492:440)+(random()+random()-1)*spread+sin(angle)*sin(t*.7+axis)*14)/(axis?660:700)
      }
      field.set([sin(t*Math.PI/5)*.15+sin(angle)*.13,random(),random()],i*5+2)
    }
    let id=0,last=0
    const media=matchMedia("(prefers-reduced-motion: reduce)")
    const frame=(now:number)=>{
      if(now-last>40||!last){
        const w=canvas.width,h=canvas.height
        if(!pause&&!media.matches)clock.current+=last?Math.min((now-last)*.001,.06):0
        const a=clock.current,tilt=.045+.12*sin(a*.4),turn=.015+.055*sin(a*.35)
        const scale=1+.013*sin(a*.6)
        ctx.clearRect(0,0,w,h)
        ctx.fillStyle="#fff"
        for(let i=0;i<count;i++){
          const k=i*5
          const x=field[k],y=field[k+1]*cos(tilt)+field[k+2]*sin(tilt)
          const size=(.55+field[k+3]*1.08)*Math.max(.85,Math.min(1.4,w/680))
          ctx.globalAlpha=.10+.49*field[k+4]
          ctx.fillRect(w*(.5+scale*(x*cos(turn)-y*sin(turn))),h*(.51+scale*(x*sin(turn)+y*cos(turn))),size,size)
        }
        last=now
      }
      if(!pause&&!media.matches&&!document.hidden) id=requestAnimationFrame(frame)
    }
    const update=()=>{
      cancelAnimationFrame(id)
      setReduced(media.matches)
      const dpr=Math.min(1.4,devicePixelRatio)
      canvas.width=canvas.clientWidth*dpr
      canvas.height=canvas.clientHeight*dpr
      last=0
      frame(performance.now())
    }
    const resize=new ResizeObserver(update)
    resize.observe(canvas)
    document.addEventListener("visibilitychange",update)
    media.addEventListener("change",update)
    return ()=>{
      resize.disconnect()
      cancelAnimationFrame(id)
      document.removeEventListener("visibilitychange",update)
      media.removeEventListener("change",update)
    }
  },[pause])
  return <div className="portrait">
    <canvas ref={ref} className="study-art" aria-hidden="true"/>
    {!reduced && <button className="pause" aria-label={pause?"Resume animation":"Pause animation"} onClick={()=>setPause(!pause)}>
      {pause?<Play size={16}/>:<Pause size={16}/>}
    </button>}
  </div>
}
