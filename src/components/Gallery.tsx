"use client"

import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react"
import { categories, projects, type Category, type Project } from "@/content"
import { Footer } from "./Footer"
import { ProjectCard } from "./ProjectCard"
import { ProjectLine } from "./ProjectLine"
import { ProjectDeck, type DeckHandle } from "./ProjectDeck"
import "./projects.css"

function takeProjectSelection() {
  // The detail page's return links create a new history entry in this tab.
  try {
    const selection = sessionStorage.getItem("projectIndex")
    sessionStorage.removeItem("projectIndex")
    return selection ? JSON.parse(selection) : null
  } catch {
    return null
  }
}

export function Gallery() {
  const [filters, setFilters] = useState<Category[]>([])
  const [hover, preview] = useState<Project | null>(null)
  const [pinned, pin] = useState<Project | null>(null)
  const active = hover ?? pinned
  const root = useRef<HTMLElement>(null)
  const deck = useRef<DeckHandle>(null)
  const restoring = useRef(false)
  const leave = useRef<number>(undefined)
  const visible = projects.filter(p => filters.every(tag => p.categories.includes(tag)))

  function clear() {
    clearTimeout(leave.current)
    preview(null)
    pin(null)
  }

  function toggle(tag: Category) {
    clear()
    if (filters.includes(tag)) setFilters(filters.filter(t => t !== tag))
    else if (visible.some(p => p.categories.includes(tag))) setFilters([...filters, tag])
    else setFilters([tag])
  }

  useEffect(() => {
    const section = root.current
    if (!section || !pinned || !restoring.current) return
    restoring.current = false
    const name = section.querySelector<HTMLElement>(".project-name[data-pinned]")
    if (name?.offsetWidth) name.focus({ preventScroll: true })
    else section.querySelector<HTMLElement>(".project-deck li:not([inert]) a")?.focus({ preventScroll: true })
  }, [pinned])

  useEffect(() => {
    const section = root.current
    if (!section) return
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) clear()
    })
    observer.observe(section)
    const dismiss = (event: PointerEvent) => {
      if (!(event.target as Element).closest(".project-name, .project-card")) clear()
    }
    const restore = () => {
      const url = new URL(location.href)
      const requested = url.hash === "#projects" ? url.searchParams.get("project") : null
      const saved = requested ? takeProjectSelection() : history.state?.projectIndex
      const index = projects.findIndex(p => p.slug === (requested ?? saved?.slug))
      if (index < 0) return
      const project = projects[index]
      const filters = saved?.slug === project.slug && Array.isArray(saved.filters)
        ? project.categories.filter(tag => saved.filters.includes(tag))
        : []
      if (requested) {
        // Keep the ordinary section URL and preserve the selection on this history entry.
        url.searchParams.delete("project")
        history.replaceState({ ...history.state, projectIndex: { slug: project.slug, filters } }, "", url)
        section.scrollIntoView({ behavior: "instant" })
      }
      restoring.current = true
      setFilters(filters)
      preview(null)
      pin(project)
      deck.current?.go(index)
    }
    const frame = requestAnimationFrame(restore)
    window.addEventListener("pageshow", restore)
    document.addEventListener("pointerdown", dismiss)
    return () => {
      clearTimeout(leave.current)
      cancelAnimationFrame(frame)
      window.removeEventListener("pageshow", restore)
      document.removeEventListener("pointerdown", dismiss)
      observer.disconnect()
    }
  }, [])

  function remember(event: MouseEvent<HTMLElement>) {
    if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    const link = (event.target as Element).closest<HTMLAnchorElement>("a[data-slug]")
    if (!link) return
    const projectIndex = { slug: link.dataset.slug, filters }
    history.replaceState({ ...history.state, projectIndex }, "")
    try {
      if (filters.length) sessionStorage.setItem("projectIndex", JSON.stringify(projectIndex))
      else sessionStorage.removeItem("projectIndex")
    } catch {
      // Browser Back still works when storage is disabled.
    }
  }

  function activate(event: MouseEvent, project: Project) {
    // Firefox also reports detail=1 for Enter. Preserve native keyboard activation.
    if (event.currentTarget.matches(":focus-visible")) return
    if (!event.detail || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
    if (pinned !== project) {
      event.preventDefault()
      preview(null)
      pin(project)
    }
  }

  if (!projects.length) return null
  return (
    <section id="projects" ref={root} aria-label="Projects" onClick={remember}
      style={{ "--pages": projects.length - 1 } as CSSProperties}
      onKeyDown={event => {
        if (event.key === "Escape") {
          if ((event.target as HTMLElement).closest(".project-stage .project-card"))
            root.current?.querySelector<HTMLElement>(".project-name[data-active]")?.focus()
          clear()
        }
      }}>
      <h2 className="sr-only">Projects</h2>
      <div className="project-screen">
        <div className="project-stage" onPointerLeave={() => preview(null)}
          onPointerOver={event => {
            if ((event.target as Element).closest(".project-card")) clearTimeout(leave.current)
          }}
          onBlur={event => {
            // WebKit may focus <main> between pressing a link and dispatching its click.
            if (event.currentTarget.querySelector(".project-card:active, .project-name:active")) return
            if (!event.currentTarget.contains(event.relatedTarget)) clear()
          }}>
          <div className="project-filters" role="group" aria-label="Filter projects"
            onPointerEnter={() => preview(null)}>
            {categories.map(tag => (
              <button key={tag} aria-pressed={filters.includes(tag)} onClick={() => toggle(tag)}>
                <span>{tag}</span>
              </button>
            ))}
          </div>
          <span className="sr-only" role="status">{visible.length} of {projects.length} projects</span>
          <ol className="project-names" data-previewing={active ? "" : undefined}>
            {visible.map(project => (
              <li key={project.slug}>
                <a className="project-name" href={"/projects/" + project.slug}
                  data-active={active === project ? "" : undefined}
                  data-slug={project.slug}
                  data-pinned={pinned === project ? "" : undefined}
                  onFocus={() => {
                    clearTimeout(leave.current)
                    preview(project)
                  }}
                  onPointerEnter={event => {
                    clearTimeout(leave.current)
                    if (event.pointerType === "mouse") preview(project)
                  }}
                  onPointerLeave={event => {
                    if (event.pointerType === "mouse" && !event.currentTarget.matches(":focus-visible"))
                      leave.current = window.setTimeout(() => preview(null), 240)
                  }}
                  onPointerMove={event => {
                    if (event.pointerType !== "mouse") return
                    const el = event.currentTarget
                    const rect = el.getBoundingClientRect()
                    el.style.setProperty("--cursor-x", event.clientX - rect.left + "px")
                    el.style.setProperty("--cursor-y", event.clientY - rect.top + "px")
                  }}
                  onClick={event => activate(event, project)}>
                  <span>{project.title}</span>
                  <span className="project-note" aria-hidden>{project.note}</span>
                </a>
              </li>
            ))}
          </ol>
          {active && (
            <>
              <ProjectLine slug={active.slug} />
              <ProjectCard project={active} key={active.slug} />
            </>
          )}
        </div>
        <ProjectDeck ref={deck} />
        <Footer />
      </div>
    </section>
  )
}
