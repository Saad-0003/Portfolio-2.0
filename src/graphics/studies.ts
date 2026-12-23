import { randomSequence } from "./wave"
import type { Study } from "../content"

type Point={x:number,y:number}
const {sin,cos,PI,exp}=Math
const tau=PI*2
const clamp=(x:number)=>Math.max(.08,Math.min(.92,x))
const silver=(a:number)=>"rgba(255,255,255,"+a+")"

export function createStudy(canvas:HTMLCanvasElement,slug:Study["slug"],preview:boolean){
  const ctx=canvas.getContext("2d")!
  const random=randomSequence(417)
  const vortex=slug==="double-vortex",fabric=slug==="living-fabric"
  let t=0, held=false, selected=0, release=-8
  const pin={x:.5,y:.5}
  const centers=[{x:.36,y:.395},{x:.705,y:.68}]
  const plumes=[{x:.38,y:.83,time:-3.7}]
  const count=preview?25200:41000
  const stars=Float32Array.from({length:count*4},random)
  const grid=new Float32Array(2*161*101)

  function inject(p:Point){
    if(plumes.length>=4) plumes.shift()
    plumes.push({...p,time:t})
  }
  function down(p:Point){
    held=true
    if(vortex){
      const dist=(c:Point)=>Math.hypot(p.x-c.x,p.y-c.y)
      selected=+(dist(centers[0])>dist(centers[1]))
    }else if(!fabric) inject(p)
    move(p)
  }
  function move(p:Point){
    if(!held)return
    if(vortex) centers[selected]={x:clamp(p.x),y:clamp(p.y)}
    else if(fabric)Object.assign(pin,p)
  }
  function up(){
    if(held) release=t
    held=false
  }
  function key(key:string){
    const dx=Number(key==="ArrowRight")-Number(key==="ArrowLeft")
    const dy=Number(key==="ArrowDown")-Number(key==="ArrowUp")
    if(vortex){
      centers[0].x=clamp(centers[0].x-(dx-dy)*.035)
      centers[1].x=clamp(centers[1].x+(dx-dy)*.035)
    }else{
      pin.x=clamp(pin.x+dx*.045)
      pin.y=clamp(pin.y+dy*.045)
      if(key===" "){
        if(fabric) release=t
        else inject(pin)
      }
    }
  }

  function spirals(w:number,h:number){
    const scale=Math.min(w,h)
    ctx.fillStyle="#fff"
    for(let i=0;i<count;i++){
      const side=i%2,dir=side?1:-1, center=centers[side]
      const a=stars[4*i], b=stars[4*i+1], c=stars[4*i+2], d=stars[4*i+3]
      let x,y
      if(a<.12){
        // The bridge follows the live centers, carrying grains in both directions.
        const u=(c+t*.13)%1
        const v=side?u:1-u
        x=(centers[0].x*(1-v)+centers[1].x*v)*w
        y=(centers[0].y*(1-v)+centers[1].y*v)*h+sin(v*tau)*scale*.093+(d-.5)*scale*(.025+b**4*.19)
      }else{
        const radius=(side?.275:.345)*(a-.12)/.88
        const r=radius*(.82+b*.37)
        const angle=dir*(Math.log(.034+r)*3.15+t*(.33+.022/(.06+r))+Math.floor(c*3)*tau/3+(b-.5)*(.47+3.4*d**4))+.6
        x=center.x*w+cos(angle)*r*scale
        y=center.y*h+sin(angle)*r*scale*.87
      }
      ctx.globalAlpha=(.34+.65*d)*(1-.63*a)
      const size=(.74+1.46*b*b)*Math.max(.85,scale/680)
      ctx.fillRect(x,y,size,size)
    }
    ctx.globalAlpha=1
  }

  function mesh(w:number,h:number){
    const nx=preview?106:160,ny=preview?68:100
    const age=t-release
    for(let i=0;i<=nx;i++) for(let j=0;j<=ny;j++){
      const u=i/nx,v=j/ny
      const a=v*5.8+u*2.1-.65+.16*sin(t*.81+u*7)
      const r=.112+.196*u+.09*sin(9*u+v*3+t*.4)
      const x=.07+u*.86+.06*sin(a*1.6+u*5)
      let y=.48+.018*u+.115*sin(u*5.6-.6+v*1.9+t*.45)+r*sin(a+u*2)+.071*cos(12*u+v*4)+.062*sin(v*10-u*6+t*.5)
      const d=Math.hypot((pin.x-x)*w/h,pin.y-y)
      if(held)y-=.18*exp(-d*d*24)
      else y+=.128*cos(34*d-age*11)*exp(-age*1.7-16*(d-age*.37)**2)
      const k=2*(i*(ny+1)+j)
      grid[k]=w*x
      grid[k+1]=h*(.5+(y-.47)*(preview?.92:.91))
    }
    for(let pass=0;pass<2;pass++){
      const rows=pass?nx:ny,cols=pass?ny:nx
      for(let i=0;i<=rows;i++){
        ctx.strokeStyle=silver((pass?.31:.48)*(.74+.24*cos(i*.042+t*.24)))
        ctx.lineWidth=Math.max(.72,h/850)
        ctx.beginPath()
        for(let j=0;j<=cols;j++){
          const k=2*(pass?i*(ny+1)+j:j*(ny+1)+i)
          ctx.lineTo(grid[k],grid[k+1])
        }
        ctx.stroke()
      }
    }
  }

  function ink(w:number,h:number){
    // Advect a continuous sheet of grains upward through a nested curl field.
    // Sample along streamlines so a paused frame needs no simulation history.
    const size=Math.min(w,h)
    for(const plume of plumes){
      const age=t-plume.time
      if(age>7 && plume.time>=0)continue
      const base=plume.time<0
      const strands=preview?335:410
      const reach=base?1:Math.min(1,.14+age*.36)
      const alpha=base?1:Math.min(1,(7-age)/2)
      const steps=preview?164:208
      for(let i=0;i<strands;i++){
        const v=stars[i*4]*2-1,phase=stars[i*4+1]*tau
        const shape=stars[i*4+2]
        const swirl=t*.37+phase*.04
        ctx.strokeStyle=silver((.061+.088*shape)*alpha)
        ctx.lineWidth=Math.max(.8,size/530)
        ctx.beginPath()
        for(let j=0;j<=steps;j++){
          const u=j/steps*reach*(shape<.58?.24+shape*.7:1)
          const q=u*8+swirl
          const width=(.25-.201*u)*(.91+.31*sin(q*1.55))*(base?1:reach)
          const a=v*3.8+q*1.6
          let x=cos(a)*width+.27*u+.085*sin(q)+.035*cos(q*2.42+v*4)+.029*cos(phase+q)
          let y=-u*.74+.084*sin(a*1.42+u*4)*(.9-u*.5)+.035*sin(v*9+phase+u*15)
          // Rotate the local velocity basis at successive spatial frequencies.
          for(let octave=0;octave<3;octave++){
            const k=12*2.32**octave
            const turn=k*(x*.78+y*.625)+swirl+octave
            const lift=k*(x*.625-y*.78)-swirl*.88
            x+=(.69*sin(lift)+.31*cos(turn+lift))/k
            y+=(.68*sin(turn)+.22*sin(lift-turn))/k
          }
          ctx.lineTo(w*plume.x+x*size,h*plume.y+y*size)
        }
        ctx.stroke()
      }
    }
  }
  function draw(dt:number){
    t+=Math.min(.05,dt)
    const {width:w,height:h}=canvas
    ctx.clearRect(0,0,w,h)
    if(vortex)spirals(w,h)
    else if(fabric)mesh(w,h)
    else ink(w,h)
    if(!preview && !vortex && document.activeElement===canvas){
      ctx.strokeStyle=silver(.85)
      ctx.beginPath()
      ctx.arc(w*pin.x,h*pin.y,9,0,tau)
      ctx.stroke()
    }
  }
  return {draw,down,move,up,key}
}
