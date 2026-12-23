import { randomSequence } from "./wave"

export function advance(m:number,speed:number,target:number,dt:number) {
  const step=Math.min(.05,dt)
  const w=4.9, d=m-target, c=speed+w*d
  const k=Math.exp(-w*step)
  const value=target+(d+c*step)*k
  return Math.abs(value-target)<.001 && Math.abs(speed)<.01
    ? [target,0] : [value,(speed-w*c*step)*k]
}

export function neural(position: Float32Array) {
  const random=randomSequence(601)
  const count=position.length/3
  const nodes=[3,5,6,5,3].map((n,i)=>Array.from({length:n},(_,j)=>
    [.109+i*.195+.009*Math.sin(i*4+j*3),.5+(j-(n-1)/2)*.12+.01*Math.cos(j*4+i)]))
  const flat=nodes.flat()
  const links=nodes.slice(1).flatMap((layer,i)=>layer.flatMap(to=>
    nodes[i].filter(from=>Math.abs(from[1]-to[1])<.209).map(from=>({from,to,bend:random()*.044-.022}))))
  // Match vertical bands within ordered x slices. Preserve the array order used by the GPU.
  const bins=()=>Array.from({length:16*32},()=>[] as number[])
  const source=bins(), dest=bins(), raw=new Float32Array(count*4)
  function key(x:number,y:number){
    return Math.min(15,Math.max(0,Math.floor(x*16)))*32+Math.min(31,Math.max(0,Math.floor(y*32)))
  }
  for(let i=0;i<count;i++){
    const r=random(),angle=random()*Math.PI*2
    let x,y,kind=-1,gain=1
    if(r<.53){
      const center=flat[Math.floor(random()*flat.length)]
      const radius=random()<.7?.009+random()*.009:.048*random()**2
      x=center[0]+Math.cos(angle)*radius*.64
      y=center[1]+Math.sin(angle)*radius
      gain=radius>.02?.56:.92
    }else if(r<.91){
      const {from,to,bend}=links[Math.floor(random()*links.length)]
      const t=random(), noise=(random()-.5)*(random()**5*.022+.0025)
      x=from[0]+(to[0]-from[0])*t
      y=from[1]+(to[1]-from[1])*t+Math.sin(t*Math.PI)*bend+noise
      kind=t
      gain=.56
    }else{
      x=random()*.89+.055;y=random()*.66+.17
      kind=-2;gain=.32
    }
    raw.set([x,y,kind,gain],i*4)
    source[key(position[i*3],position[i*3+1])].push(i)
    dest[key(x,y)].push(i)
  }
  const a=source.flat(), b=dest.flat(), target=new Float32Array(count*4)
  for(let i=0;i<count;i++) for(let j=0;j<4;j++) target[a[i]*4+j]=raw[b[i]*4+j]
  return target
}
