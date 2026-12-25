"use client"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useEffect, useMemo, useRef } from "react"
import { BufferGeometry, Vector2, ShaderMaterial } from "three"
import { Quality } from "@/graphics/quality"
import { grainCount } from "@/graphics/grainCount"
import { Collapse, gravityScale } from "@/graphics/gravity"
import { Wake } from "@/graphics/wake"
import { fragment, vertex } from "@/graphics/shaders"
import { heroCenter, mobileScale } from "@/graphics/wave"
import { drawEmber, prepareOverlay } from "@/graphics/ember"
import type { Field } from "@/graphics/field"

export type SceneProps = {
  overlay: React.RefObject<HTMLCanvasElement | null>
  field: Field
  active: boolean
  tap: React.RefObject<{ x: number; y: number }>
  reduced: boolean
  pointer: React.RefObject<{ x: number; y: number; active: boolean }>
  running: boolean
  ready: (show: boolean) => void
}

function Grains({ field, pointer, tap, reduced, running, ready, active, overlay }: SceneProps) {
  const gl = useThree((s) => s.gl)
  const invalidate = useThree((s) => s.invalidate)
  const geometry = useRef<BufferGeometry>(null)
  const quality = useRef(new Quality())
  const fraction = useRef(1)
  const motion = useMemo(() => new Collapse(), [])
  const wake = useMemo(() => new Wake(), [])
  const material = useRef<ShaderMaterial>(null)
  const initial = useMemo(
    () => ({
      phase: { value: 0 },
      impulse: { value: 0 },
      origin: { value: new Vector2(0.5, 0.5) },
      strokes: { value: wake.path },
      forces: { value: wake.strength },
      blend: { value: 0 },
      time: { value: 0 },
      moving: { value: false },
      screenSize: { value: new Vector2() },
      fit: { value: 1 },
      center: { value: 0.5 },
      orbitFit: { value: 1 },
      dpr: { value: 1 },
    }),
    [wake],
  )
  useEffect(() => {
    // In demand mode a changed uniform alone does not schedule a render.
    if (!reduced) return
    invalidate()
    const observer = new MutationObserver(() => invalidate())
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
    return () => observer.disconnect()
  }, [active, reduced, invalidate])
  useEffect(() => {
    const lost = (e: Event) => {
      e.preventDefault()
      ready(false)
    }
    const restored = () => invalidate()
    const canvas = gl.domElement
    canvas.addEventListener("webglcontextlost", lost)
    canvas.addEventListener("webglcontextrestored", restored)
    return () => {
      canvas.removeEventListener("webglcontextlost", lost)
      canvas.removeEventListener("webglcontextrestored", restored)
    }
  }, [gl, ready, invalidate])
  useFrame(({ size, setDpr }, dt) => {
    if (!material.current) return
    const uniform = material.current.uniforms as typeof initial
    const { width: w, height: h } = size
    if (!w || !h || gl.getContext().isContextLost()) return
    if (running && Reflect.get(window, "__waveTime") === undefined) {
      const tier = quality.current.sample(dt)
      if (tier === 1) fraction.current = 0.64
      if (tier === 2) setDpr(1)
    }
    const capacity = Math.min(field.position.length / 3, grainCount(w, h))
    // In daylight the silhouette replaces the dust completely.
    const light = document.documentElement.classList.contains("light")
    const drawCount = light ? 0 : Math.round(capacity * fraction.current)
    if (geometry.current && geometry.current.drawRange.count !== drawCount)
      geometry.current.setDrawRange(0, drawCount)
    const delta = Math.min(dt, 0.08)
    uniform.screenSize.value.set(w, h)
    uniform.dpr.value = gl.getPixelRatio()
    uniform.fit.value = mobileScale(w, h)
    uniform.center.value = heroCenter(w, h)
    uniform.orbitFit.value = gravityScale(w, h)
    if (running || reduced) motion.step(active, delta, reduced)
    uniform.blend.value = motion.blend
    uniform.phase.value = motion.phase
    if (motion.phase === 0 || (active && motion.phase <= 0.004)) {
      uniform.origin.value.set(tap.current.x, tap.current.y)
    }
    if (running) {
      uniform.time.value = Reflect.get(window, "__waveTime") ?? uniform.time.value + delta
      const { x, y, active: hovering } = pointer.current
      uniform.moving.value = wake.update(x * w, y * h, hovering, delta)
      const flash = active && motion.phase < 0.52 ? 1 : 0
      uniform.impulse.value += (flash - uniform.impulse.value) * (1 - Math.exp(-delta * 18))
    } else if (reduced) {
      uniform.impulse.value = 0
      uniform.moving.value = wake.update(0, 0, false, 2)
    }
    // Use the fallback canvas for the continuous ribbons above the WebGL dust.
    // Both passes sample the same clock, including during a mid-turn reversal.
    const canvas = overlay.current
    if (canvas) {
      const ctx = prepareOverlay(canvas, w, h, uniform.dpr.value)
      drawEmber(ctx, w, h, uniform.time.value, motion.blend, motion.phase,
        light, Math.max(...wake.strength), pointer.current.x, pointer.current.y)
    }
    ready(true)
  })
  return (
    <points frustumCulled={false}>
      <bufferGeometry ref={geometry}>
        <bufferAttribute attach="attributes-position" args={[field.position, 3]} />
        <bufferAttribute attach="attributes-target" args={[field.target, 4]} />
        <bufferAttribute attach="attributes-grain" args={[field.grain, 4]} />
      </bufferGeometry>
      <shaderMaterial
        transparent
        depthWrite={false}
        depthTest={false}
        ref={material}
        uniforms={initial}
        vertexShader={vertex}
        fragmentShader={fragment}
      />
    </points>
  )
}

export default function WaveScene(props: SceneProps) {
  return (
    <Canvas
      orthographic
      dpr={[1, innerWidth < 700 ? 2 : 1.5]}
      frameloop={props.running ? "always" : "demand"}
      gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
      fallback={null}
    >
      <Grains {...props} />
    </Canvas>
  )
}
