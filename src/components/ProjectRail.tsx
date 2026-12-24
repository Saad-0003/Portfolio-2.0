import Image from "next/image"
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react"
import { useLayoutEffect, useRef } from "react"
import { projects } from "@/content"

type Props = {
  active: number
  select: (index: number) => void
  remember: (index: number) => void
}

const number = (value: number) => String(value).padStart(2, "0")
const last = projects.length - 1

export function ProjectRail({ active, select, remember }: Props) {
  const track = useRef<HTMLOListElement>(null)
  const step = useRef(0)
  const measuredWidth = useRef(0)
  const position = useRef(active)

  useLayoutEffect(() => {
    const el = track.current!
    // Keep the same project centered on rotation or return from a case study.
    const measure = () => {
      measuredWidth.current = el.clientWidth
      step.current = (el.scrollWidth - measuredWidth.current) / last
      el.scrollLeft = position.current * step.current
    }
    measure()
    const resize = new ResizeObserver(measure)
    resize.observe(el)
    return () => resize.disconnect()
  }, [])

  function move(i: number) {
    if (i < 0 || i > last) return
    track.current?.scrollTo({
      left: i * step.current,
      behavior: "smooth",
    })
  }

  return (
    <div
      className="reel"
      role="group"
      aria-roledescription="carousel"
      aria-label="Selected projects"
      onKeyDown={(e) => {
        if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return
        e.preventDefault()
        const next = active + (e.key === "ArrowRight" ? 1 : -1)
        if (next < 0 || next > last) return
        if (track.current?.contains(e.target as Node)) {
          track.current.querySelectorAll("a")[next].focus({ preventScroll: true })
        }
        move(next)
      }}
    >
      <ol
        ref={track}
        className="reel-track"
        onScroll={(e) => {
          // Browsers can re-snap during resize before ResizeObserver runs.
          // Never interpret a new scroll offset with the previous slide width.
          if (!step.current || e.currentTarget.clientWidth !== measuredWidth.current) return
          const nearest = Math.round(e.currentTarget.scrollLeft / step.current)
          const i = Math.max(0, Math.min(last, nearest))
          if (i !== position.current) {
            position.current = i
            select(i)
          }
        }}
      >
        {projects.map((project, i) => (
          <li key={project.slug}>
            <a
              href={"/projects/" + project.slug}
              aria-current={active === i ? "true" : undefined}
              onFocus={(e) => {
                if (e.currentTarget.matches(":focus-visible")) move(i)
              }}
              onClick={(e) => {
                if (i !== active && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
                  e.preventDefault()
                  move(i)
                } else remember(i)
              }}
            >
              <Image
                src={project.cover}
                width={1912}
                height={823}
                sizes="(max-width: 600px) 140vw, 90vw"
                alt={project.alt}
                draggable={false}
              />
              <div className="reel-caption">
                <h3>{project.title}</h3>
                <p>{project.scope}</p>
                <ArrowUpRight aria-hidden="true" className="out" />
              </div>
            </a>
          </li>
        ))}
      </ol>
      <div className="reel-controls">
        <span className="sr-only" aria-live="polite" aria-atomic="true">
          {projects[active].title}, {active + 1} of {projects.length}
        </span>
        <div className="reel-count" aria-hidden="true">
          {number(active + 1)}
          <span>
            <i style={{ transform: `scaleX(${(active + 1) / projects.length})` }} />
          </span>
          {number(projects.length)}
        </div>
        <button aria-label="Previous project" disabled={active === 0} onClick={() => move(active - 1)}>
          <ChevronLeft />
        </button>
        <button aria-label="Next project" disabled={active === last} onClick={() => move(active + 1)}>
          <ChevronRight />
        </button>
      </div>
    </div>
  )
}
