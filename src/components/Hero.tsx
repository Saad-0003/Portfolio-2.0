"use client"
import dynamic from "next/dynamic"
import { Component, useCallback, useEffect, useRef, useState } from "react"
import { gravity, gravityScale } from "@/graphics/gravity"
import { grainCount } from "@/graphics/grainCount"
import { mobileScale, wave } from "@/graphics/wave"

const Scene = dynamic(() => import("./WaveScene"), { ssr: false })
class RenderBoundary extends Component<{ children: React.ReactNode }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}

export function Hero() {
  const poster = useRef<HTMLCanvasElement>(null)
  const surface = useRef<HTMLDivElement>(null)
  const [field, setField] = useState<ReturnType<typeof wave> & { target: Float32Array }>()
  const [active, setActive] = useState(false)
  const gesture = useRef({ down: false, x: 0, y: 0, cancel: false })
  const redraw = useRef<(value?: boolean) => void>(() => {})
  useEffect(() => redraw.current(active), [active])
  const pointer = useRef({ x: 0, y: 0, active: false })
  const [visible, setVisible] = useState(true)
  const tap = useRef({ x: 0.5, y: 0.5 })
  const [reduced, setReduced] = useState(false)
  const [capable, setCapable] = useState(false)
  const ready = useCallback((show: boolean) => {
    if (surface.current && show !== surface.current.classList.contains("live"))
      surface.current.classList.toggle("live", show)
    if (!show) redraw.current()
  }, [])
  useEffect(() => {
    const target = surface.current!
    const canvas = poster.current!
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    // Reserve enough samples to rotate a phone without rebuilding the field.
    const capacity = innerWidth < 700 ? Math.max(27000, grainCount(innerHeight, innerWidth)) : 95000
    const data = wave(capacity)
    const targetPositions = gravity(data.position)
    let collapsed = false
    const draw = (value = collapsed) => {
      collapsed = value
      if (target.classList.contains("live")) return
      const w = (canvas.width = target.clientWidth),
        h = (canvas.height = target.clientHeight)
      const ctx = canvas.getContext("2d")!
      ctx.fillStyle = "white"
      const scale = collapsed ? gravityScale(w, h) : mobileScale(w, h)
      const count = Math.min(data.position.length / 3, w <= 1024 ? grainCount(w, h) : 95000)
      for (let i = 0; i < count; i++) {
        if (collapsed) {
          ctx.globalAlpha = data.grain[4 * i + 1] * targetPositions[4 * i + 3]
          ctx.fillRect(
            targetPositions[4 * i] * w,
            ((targetPositions[4 * i + 1] - 0.5) * scale + 0.5) * h,
            1.1,
            1.1,
          )
          continue
        }
        ctx.globalAlpha = data.grain[4 * i + 1] * 0.87
        ctx.fillRect(
          data.position[3 * i] * w,
          ((data.position[3 * i + 1] - 0.5) * scale + 0.5) * h,
          1.1,
          1.1,
        )
      }
    }
    redraw.current = draw
    const resize = new ResizeObserver(() => draw())
    resize.observe(target)
    const update = () => setVisible(!document.hidden && target.getBoundingClientRect().bottom > 0)
    const observe = new IntersectionObserver(update)
    observe.observe(target)
    const home = () => setActive(false)
    window.addEventListener("home-wave", home)
    const preference = () => setReduced(motion.matches)
    motion.addEventListener("change", preference)
    document.addEventListener("visibilitychange", update)
    const frame = requestAnimationFrame(() => {
      preference()
      setField({ ...data, target: targetPositions })
      if (typeof WebGL2RenderingContext !== "undefined") {
        const probe = document.createElement("canvas").getContext("webgl2")
        setCapable(!!probe)
        probe?.getExtension("WEBGL_lose_context")?.loseContext()
      }
    })
    return () => {
      window.removeEventListener("home-wave", home)
      cancelAnimationFrame(frame)
      resize.disconnect()
      observe.disconnect()
      motion.removeEventListener("change", preference)
      document.removeEventListener("visibilitychange", update)
    }
  }, [])
  return (
    <div
      ref={surface}
      className="surface"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect()
        pointer.current.x = (e.clientX - rect.left) / rect.width
        pointer.current.y = (e.clientY - rect.top) / rect.height
        pointer.current.active = true
      }}
      onPointerLeave={() => (pointer.current.active = false)}
    >
      <canvas ref={poster} aria-hidden="true" />
      <button
        className="art-hit"
        aria-label="Gravitational collapse"
        aria-pressed={active}
        onPointerDown={(e) => {
          const g = gesture.current
          if (!e.isPrimary || e.button !== 0 || g.down) {
            g.cancel = true
            return
          }
          Object.assign(g, { x: e.clientX, y: e.clientY, down: true, cancel: false })
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          const g = gesture.current
          if (g.down && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 8) g.cancel = true
        }}
        onPointerCancel={() => Object.assign(gesture.current, { cancel: true, down: false })}
        onPointerUp={(e) => {
          const g = gesture.current
          if (Math.hypot(e.clientX - g.x, e.clientY - g.y) > 8) g.cancel = true
          g.down = false
          if (e.pointerType !== "mouse") pointer.current.active = false
        }}
        onClick={(e) => {
          if (e.detail && gesture.current.cancel) return
          if (!active && field) {
            const rect = surface.current!.getBoundingClientRect()
            const x = e.detail ? (e.clientX - rect.left) / rect.width : 0.5
            const y = e.detail ? (e.clientY - rect.top) / rect.height : 0.5
            const scale = mobileScale(rect.width, rect.height)
            // Find a nearby visible grain even for taps in empty space.
            let best = Infinity
            const limit = rect.width <= 1024
              ? Math.min(field.position.length, 3 * grainCount(rect.width, rect.height))
              : field.position.length
            for (let i = 0; i < limit; i += 24) {
              const px = field.position[i], py = field.position[i + 1]
              const dx = (px - x) * rect.width
              const dy = ((py - 0.5) * scale + 0.5 - y) * rect.height
              const d = dx * dx + dy * dy
              if (d < best) {
                best = d
                tap.current.x = px
                tap.current.y = py
              }
            }
          }
          setActive((value) => !value)
        }}
      >
        <span>{active ? "Return to wave" : "Form gravity well"}</span>
      </button>
      {field && capable && (
        <RenderBoundary>
          <Scene
            active={active}
            field={field}
            pointer={pointer}
            ready={ready}
            tap={tap}
            reduced={reduced}
            running={visible && !reduced}
          />
        </RenderBoundary>
      )}
    </div>
  )
}
