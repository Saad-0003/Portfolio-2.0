"use client"
import { Canvas, useFrame, useThree } from "@react-three/fiber"
import { useEffect, useMemo, useRef } from "react"
import { BufferGeometry, Vector2, ShaderMaterial } from "three"
import { Quality } from "@/graphics/quality"
import { Collapse, gravityScale } from "@/graphics/gravity"
import { useTheme } from "next-themes"
import { fragment, vertex } from "@/graphics/shaders"
import { mobileScale, wave } from "@/graphics/wave"

export type SceneProps = {
  field: ReturnType<typeof wave> & { target: Float32Array }
  active: boolean
  tap: React.RefObject<{ x: number; y: number }>
  reduced: boolean
  pointer: React.RefObject<{ x: number; y: number; active: boolean }>
  running: boolean
  ready: (show: boolean) => void
}

function Grains({ field, pointer, tap, reduced, running, ready, active }: SceneProps) {
  const gl = useThree((s) => s.gl)
  const invalidate = useThree((s) => s.invalidate)
  const geometry = useRef<BufferGeometry>(null)
  const quality = useRef(new Quality())
  const fraction = useRef(1)
  const motion = useMemo(() => new Collapse(), [])
  const { resolvedTheme } = useTheme()
  const material = useRef<ShaderMaterial>(null)
  const initial = useMemo(
    () => ({
      phase: { value: 0 },
      impulse: { value: 0 },
      light: { value: 0 },
      origin: { value: new Vector2(0.5, 0.5) },
      center: { value: new Vector2() },
      blend: { value: 0 },
      time: { value: 0 },
      mouse: { value: new Vector2(0.5, 0.5) },
      pull: { value: 0 },
      screenSize: { value: new Vector2() },
      fit: { value: 1 },
      orbitFit: { value: 1 },
      dpr: { value: 1 },
    }),
    [],
  )
  useEffect(() => {
    // In demand mode a changed uniform alone does not schedule a render.
    if (reduced) invalidate()
  }, [active, reduced, resolvedTheme, invalidate])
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
    if (running && Reflect.get(window, "__waveTime") === undefined) {
      const tier = quality.current.sample(dt)
      if (tier === 1) fraction.current = 0.64
      if (tier === 2) setDpr(1)
    }
    const capacity = Math.min(field.position.length / 3, Math.max(27000, Math.round(w * h * 0.085)))
    const drawCount = Math.round(capacity * fraction.current)
    if (geometry.current && geometry.current.drawRange.count !== drawCount)
      geometry.current.setDrawRange(0, drawCount)
    const delta = Math.min(dt, 0.08)
    uniform.screenSize.value.set(w, h)
    uniform.dpr.value = gl.getPixelRatio()
    uniform.fit.value = mobileScale(w, h)
    uniform.orbitFit.value = gravityScale(w, h)
    uniform.light.value = Number(resolvedTheme === "light")
    if (running || reduced) motion.step(active, delta, reduced)
    uniform.blend.value = motion.blend
    uniform.phase.value = motion.phase
    if (motion.phase === 0 || (active && motion.phase <= 0.004)) {
      uniform.origin.value.set(tap.current.x, tap.current.y)
    }
    if (running) {
      uniform.time.value = Reflect.get(window, "__waveTime") ?? uniform.time.value + delta
      const { x, y, active: hovering } = pointer.current
      const mouse = uniform.mouse.value
      const k = uniform.pull.value < 0.01 ? 1 : 1 - Math.exp(-delta * 24)
      mouse.x += (x - mouse.x) * k
      mouse.y += (y - mouse.y) * k
      uniform.pull.value += (Number(hovering) - uniform.pull.value) * (1 - Math.exp(-delta * 12))
      const center = uniform.center.value
      const drift = 1 - Math.exp(-delta * 3.5)
      const strength = hovering ? (w < 700 ? 0.45 : 0.8) : 0
      center.x += ((x - 0.5) * 0.08 * strength - center.x) * drift
      center.y += ((y - 0.5) * 0.06 * strength - center.y) * drift
      const flash = active && motion.phase < 0.52 ? 1 : 0
      uniform.impulse.value += (flash - uniform.impulse.value) * (1 - Math.exp(-delta * 18))
    } else if (reduced) {
      uniform.pull.value = uniform.impulse.value = 0
      uniform.center.value.set(0, 0)
    }
    if (!gl.getContext().isContextLost()) ready(true)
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
      dpr={[1, innerWidth < 700 ? 1.25 : 1.5]}
      frameloop={props.running ? "always" : "demand"}
      gl={{ alpha: true, antialias: false, powerPreference: "low-power" }}
      fallback={null}
    >
      <Grains {...props} />
    </Canvas>
  )
}
