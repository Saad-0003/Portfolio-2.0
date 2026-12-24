"use client"
import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ArrowUpRight, Pause, Play, RotateCcw } from "lucide-react"
import { studies, type Study } from "@/content"
import { createStudy } from "@/graphics/studies"
import { Reel } from "./Reel"
import { useCompact } from "./useCompact"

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
      const w = Math.round(el.clientWidth * dpr), h = Math.round(el.clientHeight * dpr)
      if (el.width !== w) el.width = w
      if (el.height !== h) el.height = h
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
  const compact = useCompact()
  const [hovered, setHovered] = useState("")
  const [active, setActive] = useState(0)
  const links = useRef<(HTMLAnchorElement | null)[]>([])

  useEffect(() => {
    if (!compact) return
    const url = new URL(location.href)
    const index = studies.findIndex((study) => study.slug === url.searchParams.get("study"))
    const link = links.current[index]
    if (!link) return
    url.searchParams.delete("study")
    history.replaceState(history.state, "", url)
    link.focus({ preventScroll: true })
    link.scrollIntoView({ block: "nearest", inline: "center", behavior: "instant" })
  }, [compact])

  return (
    <Reel
      className="exhibits"
      label="Playground experiments"
      item="experiment"
      entries={studies}
      enabled={compact}
      active={active}
      select={setActive}
    >
      {(i) => {
        const study = studies[i]
        return (
          <Link
            ref={(link) => { links.current[i] = link }}
            href={"/playground/" + study.slug}
            prefetch={false}
            aria-current={compact && active === i ? "true" : undefined}
            onNavigate={() => {
              if (!compact) return
              const url = new URL(location.href)
              url.searchParams.set("study", study.slug)
              history.replaceState(history.state, "", url)
            }}
            onMouseEnter={() => !compact && setHovered(study.slug)}
            onMouseLeave={() => setHovered("")}
            onFocus={() => !compact && setHovered(study.slug)}
            onBlur={() => setHovered("")}
          >
            <Artwork study={study} play={compact ? active === i : hovered === study.slug} preview />
            <span className="study-title">
              {study.title} <ArrowUpRight className="out" size={22} aria-hidden="true" />
            </span>
          </Link>
        )
      }}
    </Reel>
  )
}

export function Experiment({ study }: { study: Study }) {
  const compact = useCompact()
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
        <Link href={compact ? "/playground?study=" + study.slug : "/playground"}>
          Back to Playground
        </Link>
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
