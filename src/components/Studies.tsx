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
      started = 0,
      visible = true
    const motion = matchMedia("(prefers-reduced-motion: reduce)")
    const frame = (now: number) => {
      if (!started) started = now
      // Let previews settle, even if a touch selection or focus stays put.
      if (preview && now - started >= 4800) return
      if (!last || now - last >= 1000 / 60 - 1) {
        live.current?.draw(last ? (now - last) / 1000 : 0)
        last = now
      }
      id = requestAnimationFrame(frame)
    }
    const update = () => {
      cancelAnimationFrame(id)
      last = 0
      started = 0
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

function StudyMark({ slug }: { slug: Study["slug"] }) {
  return (
    <svg className="study-mark" width="48" height="36" viewBox="0 0 48 36" fill="none"
      stroke="currentColor" aria-hidden>
      {slug === "double-vortex" ? (
        [0, 180].map(angle => (
          <path key={angle} transform={`rotate(${angle} 24 18)`}
            d="M14 14c-2 0-1-4 2-3 5 1 3 8-2 8-8 0-9-11-1-13 10-3 14 10 11 12S15 27 6 21C-3 14 6 0 19 2" />
        ))
      ) : slug === "living-fabric" ? (
        [0, 4, 8, 12, 16].map(y => (
          <path key={y} transform={`translate(0 ${y})`} d="M2 13Q9 0 17 8T32 12T46 5" />
        ))
      ) : (
        [0, 30, 60, 90, 120, 150].map(angle => (
          <ellipse key={angle} cx="24" cy="18" rx="16" ry="7" transform={`rotate(${angle} 24 18)`} />
        ))
      )}
    </svg>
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
            data-study={study.slug}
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
            <span className="study-caption">
              <span className="study-title">
                {study.title} <ArrowUpRight className="out" size={17} aria-hidden />
              </span>
              <span>{study.cue}</span>
              <StudyMark slug={study.slug} />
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
