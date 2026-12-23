"use client"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useEffect, useMemo, useRef } from "react"
import { BufferGeometry, Vector2, ShaderMaterial } from "three"
import { Quality } from "@/graphics/quality"
import { advance } from "@/graphics/neural"
import { fragment, vertex } from "@/graphics/shaders"
import { mobileScale, wave } from "@/graphics/wave"

export type SceneProps = {
  field: ReturnType<typeof wave> & {target:Float32Array}
  network:boolean
  pointer: React.RefObject<{ x:number, y:number, active:boolean }>
  running: boolean
  ready: (show:boolean)=>void
}

function Grains({field,pointer,running,ready,network}:SceneProps) {
  const gl = useThree(s=>s.gl)
  const geometry=useRef<BufferGeometry>(null)
  const quality=useRef(new Quality())
  const fraction=useRef(1)
  const speed=useRef(0)
  const material=useRef<ShaderMaterial>(null)
  const initial = useMemo(()=>({
    travel:{value:0},blend:{value:0}, time:{value:0}, mouse:{value:new Vector2(.5,.5)}, velocity:{value:new Vector2()},
    pull:{value:0}, screenSize:{value:new Vector2()}, fit:{value:1}, dpr:{value:1}
  }),[])
  useEffect(()=>{
    const lost=(e:Event)=>{e.preventDefault();ready(false)}
    const restored=()=>ready(true)
    const canvas=gl.domElement
    canvas.addEventListener("webglcontextlost",lost)
    canvas.addEventListener("webglcontextrestored",restored)
    return ()=>{
      canvas.removeEventListener("webglcontextlost",lost)
      canvas.removeEventListener("webglcontextrestored",restored)
    }
  },[gl,ready])
  useFrame(({size,setDpr},dt)=>{
    if(!material.current) return
    const uniform=material.current.uniforms as typeof initial
    const {width:w,height:h}=size
    if(running && Reflect.get(window,"__waveTime")===undefined){
      const tier=quality.current.sample(dt)
      if(tier===1)fraction.current=.64
      if(tier===2)setDpr(1)
    }
    const capacity=Math.min(field.position.length/3,Math.max(27000,Math.round(w*h*.085)))
    const drawCount=Math.round(capacity*fraction.current)
    if(geometry.current && geometry.current.drawRange.count!==drawCount)geometry.current.setDrawRange(0,drawCount)
    const delta=Math.min(dt,.05)
    uniform.screenSize.value.set(w,h)
    uniform.dpr.value=gl.getPixelRatio()
    uniform.fit.value=mobileScale(w,h)
    uniform.travel.value=Math.max(0,Math.min(1,window.scrollY/h))
    const [next,velocity]=running ? advance(uniform.blend.value,speed.current,+network,delta) : [+network,0]
    uniform.blend.value=Reflect.get(window,"__blend") ?? next
    speed.current=velocity
    if(running) {
      uniform.time.value=Reflect.get(window,'__waveTime') ?? uniform.time.value+delta
      const m=uniform.mouse.value, v=uniform.velocity.value
      const dx=pointer.current.x-m.x,dy=pointer.current.y-m.y
      const k=1-Math.exp(-delta*12)
      if(uniform.pull.value<.01) m.set(pointer.current.x,pointer.current.y)
      else m.set(m.x+dx*k,m.y+dy*k)
      v.set(dx,dy*h/w).clampLength(0,.12)
      uniform.pull.value+=((pointer.current.active?1:0)-uniform.pull.value)*(1-Math.exp(-delta*7))
    }
    if(!gl.getContext().isContextLost()) ready(true)
  })
  return <points frustumCulled={false}>
    <bufferGeometry ref={geometry}>
      <bufferAttribute attach="attributes-position" args={[field.position,3]} />
      <bufferAttribute attach="attributes-target" args={[field.target,4]} />
      <bufferAttribute attach="attributes-grain" args={[field.grain,4]} />
    </bufferGeometry>
    <shaderMaterial transparent depthWrite={false} depthTest={false} ref={material} uniforms={initial}
      vertexShader={vertex} fragmentShader={fragment}/>
  </points>
}

export default function WaveScene(props:SceneProps) {
  return <Canvas orthographic dpr={[1,innerWidth<700?1.25:1.5]} frameloop={props.running?"always":"demand"}
    gl={{alpha:true,antialias:false,powerPreference:"low-power"}} fallback={null}>
    <Grains {...props}/>
  </Canvas>
}
