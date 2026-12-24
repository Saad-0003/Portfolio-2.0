"use client"
import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ArrowUpRight, Pause, Play, RotateCcw } from "lucide-react"
import { studies, type Study } from "@/content"
import { createStudy } from "@/graphics/studies"

function Artwork({
  study,
  play,
  preview = false,
}: {
  study: Study
  play: boolean
  preview?: boolean
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const live = useRef<ReturnType<typeof createStudy> | null>(null)
  useEffect(() => {
    const el = canvas.current!
    const engine = createStudy(el, study.slug, preview)
    live.current = engine
    const resize = new ResizeObserver(() => {
      const dpr = Math.min(devicePixelRatio, 1.5)
      el.width = Math.round(el.clientWidth * dpr)
      el.height = Math.round(el.clientHeight * dpr)
      engine.draw(0)
    })
    resize.observe(el)
    return () => {
      live.current = null
      resize.disconnect()
    }
  }, [study, preview])
  useEffect(() => {
    if (!play) return
    let id = 0,
      last = 0,
      visible = true
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    const frame = (now: number) => {
      if (!last || now - last >= 1000 / 60 - 1) {
        live.current?.draw(last ? (now - last) / 1000 : 0)
        last = now
      }
      id = requestAnimationFrame(frame)
    }
    const update = () => {
      cancelAnimationFrame(id)
      last = 0
      if (!document.hidden && visible && !(preview && motion.matches))
        id = requestAnimationFrame(frame)
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    observer.observe(canvas.current!)
    document.addEventListener("visibilitychange", update)
    motion.addEventListener("change", update)
    return () => {
      observer.disconnect()
      document.removeEventListener("visibilitychange", update)
      motion.removeEventListener("change", update)
      cancelAnimationFrame(id)
    }
  }, [play, preview])
  function point(e: React.PointerEvent<HTMLCanvasElement>) {
    const r = e.currentTarget.getBoundingClientRect()
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }
  }
  return (
    <canvas
      ref={canvas}
      className="study-art"
      data-study={study.slug}
      aria-hidden={preview || undefined}
      tabIndex={preview ? undefined : 0}
      role={preview ? undefined : "application"}
      aria-label={preview ? undefined : study.title}
      aria-describedby={preview ? undefined : "instructions"}
      onPointerDown={(e) => {
        if (preview || !e.isPrimary) return
        e.currentTarget.setPointerCapture(e.pointerId)
        live.current?.down(point(e))
        if (!play) live.current?.draw(0)
      }}
      onPointerMove={(e) => {
        if (!e.currentTarget.hasPointerCapture(e.pointerId)) return
        live.current?.move(point(e))
        if (!play) live.current?.draw(0)
      }}
      onLostPointerCapture={() => {
        live.current?.up()
        if (!play) live.current?.draw(0)
      }}
      onKeyDown={(e) => {
        if (e.key !== " " && !e.key.startsWith("Arrow")) return
        e.preventDefault()
        live.current?.key(e.key)
        if (!play) live.current?.draw(0)
      }}
    />
  )
}

export function Exhibition() {
  const [active, setActive] = useState("")
  return (
    <div className="exhibits">
      {studies.map((s) => (
        <Link
          key={s.slug}
          href={"/playground/" + s.slug}
          prefetch={false}
          onMouseEnter={() => setActive(s.slug)}
          onMouseLeave={() => setActive("")}
          onFocus={() => setActive(s.slug)}
          onBlur={() => setActive("")}
        >
          <Artwork study={s} play={active === s.slug} preview />
          <span>
            {s.title} <ArrowUpRight className="out" size={22} />
          </span>
        </Link>
      ))}
    </div>
  )
}

export function Experiment({ study }: { study: Study }) {
  const [play, setPlay] = useState(false)
  const [reset, setReset] = useState(0)
  useEffect(() => {
    const query = matchMedia("(prefers-reduced-motion: reduce)")
    const change = () => setPlay(!query.matches)
    const id = requestAnimationFrame(change)
    query.addEventListener("change", change)
    return () => {
      cancelAnimationFrame(id)
      query.removeEventListener("change", change)
    }
  }, [])
  return (
    <section className="experiment">
      <div className="tools">
        <Link href="/playground">Back to Playground</Link>
        <button onClick={() => setPlay(!play)}>
          {play ? <Pause /> : <Play />}
          {play ? "Pause" : "Resume"}
        </button>
        <button onClick={() => setReset((n) => n + 1)}>
          <RotateCcw />
          Reset
        </button>
      </div>
      <h1>{study.title}</h1>
      <Artwork key={reset} study={study} play={play} />
      <p id="instructions">{study.instruction}</p>
    </section>
  )
}
