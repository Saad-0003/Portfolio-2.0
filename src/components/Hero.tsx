"use client"
import dynamic from "next/dynamic"
import { Component, useCallback, useEffect, useRef, useState } from "react"
import { createField, type Field } from "@/graphics/field"
import { drawEmber, prepareOverlay } from "@/graphics/ember"
import { diskHeight, gravityScale, tilt } from "@/graphics/gravity"
import { grainCount } from "@/graphics/grainCount"
import { heroCenter, mobileScale } from "@/graphics/wave"

const loadScene = () => import("./WaveScene")
const Scene = dynamic(loadScene, { ssr: false })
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
  const [field, setField] = useState<Field>()
  const [active, setActive] = useState(false)
  const gesture = useRef({ down: false, x: 0, y: 0, cancel: false })
  const redraw = useRef<(value?: boolean) => void>(() => {})
  useEffect(() => redraw.current(active), [active])
  const pointer = useRef({ x: 0, y: 0, active: false })
  const [visible, setVisible] = useState(false)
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
    let data: Field | undefined
    let worker: Worker | undefined
    let timeout: number | undefined
    let started = false
    let disposed = false
    let collapsed = false
    const draw = (value = collapsed) => {
      collapsed = value
      if (!data || target.classList.contains("live")) return
      const w = target.clientWidth, h = target.clientHeight
      if (!w || !h) return
      const dpr = Math.min(devicePixelRatio, w < 700 ? 2 : 1.5)
      const ctx = prepareOverlay(canvas, w, h, dpr)
      const light = document.documentElement.classList.contains("light")
      if (!light) {
        const { position, target: orbit, grain } = data
        const cy = heroCenter(w, h) * h, scale = mobileScale(w, h) * h
        const size = w < 700 ? .88 : 1.1
        const count = Math.min(position.length / 3, grainCount(w, h))
        const radius = gravityScale(w, h) * h
        ctx.fillStyle = "white"
        for (let i = 0; i < count; i++) {
          const k = i * 4
          ctx.globalAlpha = grain[k + 1] * .5
          if (collapsed) {
            const x = orbit[k + 1] * Math.cos(orbit[k])
            const y = diskHeight(x, Math.sin(orbit[k]), orbit[k + 1]) + orbit[k + 2]
            ctx.globalAlpha *= orbit[k + 3]
            ctx.fillRect(w * .5 + radius * (x * Math.cos(tilt) - y * Math.sin(tilt)),
              cy + radius * (x * Math.sin(tilt) + y * Math.cos(tilt)), size, size)
          } else {
            ctx.fillRect(position[3 * i] * w, cy + (position[3 * i + 1] - .5) * scale, size, size)
          }
        }
      }
      drawEmber(ctx, w, h, 0, +collapsed, +collapsed, light)
    }
    redraw.current = draw
    const resize = new ResizeObserver(() => draw())
    resize.observe(target)
    const theme = new MutationObserver(() => draw())
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] })
    const finish = (field: Field) => {
      clearTimeout(timeout)
      worker?.terminate()
      worker = undefined
      if (disposed || data) return
      data = field
      draw()
      setField(field)
    }
    const start = () => {
      // Reserve enough samples to rotate a phone without rebuilding the field.
      const count = innerWidth < 700
        ? Math.max(27000, grainCount(innerWidth, innerHeight), grainCount(innerHeight, innerWidth))
        : 95000
      const fallback = () => {
        if (!disposed && !data) finish(createField(count))
      }
      try {
        worker = new Worker(new URL("../graphics/field.worker.ts", import.meta.url))
        worker.onmessage = (event: MessageEvent<Field>) => finish(event.data)
        worker.onerror = (event) => {
          event.preventDefault()
          fallback()
        }
        worker.onmessageerror = fallback
        worker.postMessage(count)
        timeout = window.setTimeout(fallback, 3000)
      } catch {
        // Restrictive browser policies can disable workers.
        fallback()
      }
      if (typeof WebGL2RenderingContext !== "undefined") {
        const probe = document.createElement("canvas").getContext("webgl2")
        setCapable(!!probe)
        // Start the graphics download while the worker generates the coordinates.
        // The render boundary keeps the poster visible if the chunk fails.
        if (probe) void loadScene().catch(() => {})
        probe?.getExtension("WEBGL_lose_context")?.loseContext()
      }
    }
    const update = () => {
      if (disposed) return
      const visible = !document.hidden && target.getBoundingClientRect().bottom > 0
      setVisible(visible)
      if (visible && !started) {
        started = true
        start()
      }
    }
    // A direct Projects visit can skip both particle generation and the WebGL bundle.
    const observe = new IntersectionObserver(update, { threshold: [0, 0.001] })
    observe.observe(target)
    const home = () => setActive(false)
    window.addEventListener("home-wave", home)
    const preference = () => setReduced(motion.matches)
    motion.addEventListener("change", preference)
    document.addEventListener("visibilitychange", update)
    preference()
    return () => {
      disposed = true
      clearTimeout(timeout)
      worker?.terminate()
      window.removeEventListener("home-wave", home)
      resize.disconnect()
      theme.disconnect()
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
              const dy = ((py - 0.5) * scale + heroCenter(rect.width, rect.height) - y) * rect.height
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
            overlay={poster}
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
