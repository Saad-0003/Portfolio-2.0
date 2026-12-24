import { useImperativeHandle, useLayoutEffect, useRef, useState, type Ref } from "react"
import { projects } from "@/content"
import { ProjectCard } from "./ProjectCard"

export type DeckHandle = { go: (index: number) => void }

export function ProjectDeck({ ref }: { ref: Ref<DeckHandle> }) {
  const deck = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const current = useRef(0)

  useLayoutEffect(() => {
    const el = deck.current!
    const section = el.closest("section")!
    const screen = el.parentElement!
    let frame = 0, top = 0, step = 0, moving = false

    function paint() {
      frame = 0
      if (!step) return
      const progress = Math.max(0, Math.min(projects.length - 1, (scrollY - top) / step))
      const selected = Math.round(progress)
      if (selected !== current.current) {
        current.current = selected
        setActive(selected)
      }
    }
    function scroll() {
      if (step && !frame) frame = requestAnimationFrame(paint)
    }
    function measure() {
      const wasVisible = moving && window.scrollY >= top - 1
      top = section.offsetTop
      moving = el.offsetWidth > 0
      step = moving ? (section.offsetHeight - screen.offsetHeight) / Math.max(1, projects.length - 1) : 0
      if (wasVisible && step) window.scrollTo(0, top + step * current.current)
      paint()
    }
    const observer = new ResizeObserver(measure)
    observer.observe(section)
    observer.observe(screen)
    measure()
    window.addEventListener("scroll", scroll, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", scroll)
      observer.disconnect()
    }
  }, [])

  function go(index: number) {
    const el = deck.current!
    if (!el.offsetWidth) return
    current.current = index
    setActive(index)
    const section = el.closest("section")!
    const range = section.offsetHeight - el.parentElement!.offsetHeight
    window.scrollTo({ top: section.offsetTop + range * index / Math.max(1, projects.length - 1),
      behavior: "instant" })
  }

  useImperativeHandle(ref, () => ({ go }))

  return (
    <div className="project-deck" ref={deck} role="group" aria-label="Project cards"
      onKeyDown={event => {
        if (event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return
        if (!["ArrowUp", "ArrowDown"].includes(event.key)) return
        const i = active + (event.key === "ArrowDown" ? 1 : -1)
        if (!projects[i]) return
        event.preventDefault()
        deck.current?.querySelectorAll("button")[i].focus({ preventScroll: true })
        go(i)
      }}>
      <ol>
        {projects.map((project, i) => (
          <li key={project.slug} inert={i !== active} data-side={i < active ? "above" : i > active ? "below" : "current"}>
            <ProjectCard project={project} />
          </li>
        ))}
      </ol>
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {projects[active].title}, project {active + 1} of {projects.length}
      </span>
      <div className="project-dots">
        {projects.map((project, i) => (
          <button key={project.slug} aria-label={"Show " + project.title}
            aria-current={active === i ? "true" : undefined} onClick={() => go(i)} />
        ))}
      </div>
    </div>
  )
}
