"use client"

import Image from "next/image"
import { useRef, useState } from "react"
import { useGSAP } from "@gsap/react"
import { gsap } from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { ArrowUpRight, ChevronUp, ChevronDown, List, GalleryVerticalEnd } from "lucide-react"
import { projects } from "@/content"
import { panel, wheel } from "@/graphics/wheel"
import { Footer } from "./Footer"
import { ProjectRail } from "./ProjectRail"

gsap.registerPlugin(useGSAP, ScrollTrigger)
const number = (i: number) => String(i).padStart(2, "0")
const path = (i: number) => "/projects/" + projects[i].slug

export function Gallery() {
  const root = useRef<HTMLElement>(null)
  const [mode, setMode] = useState<"wheel" | "rail" | "list">("list")
  const [index, setIndex] = useState(false)
  const [active, setActive] = useState(0)
  const selected = useRef(0)
  const switching = useRef(false)
  const pending = useRef<number | null>(null)
  const total = projects.length
  const large = mode === "wheel"
  const show = large && !index
  const rail = mode === "rail" && !index
  const project = projects[active]

  function select(i: number) {
    if (i === selected.current) return
    selected.current = i
    setActive(i)
  }

  function remember(i: number) {
    const url = new URL(location.href)
    url.searchParams.set("work", projects[i].slug)
    if (index) url.searchParams.set("view", "index")
    url.hash = ""
    history.replaceState(
      { ...history.state, portfolio: { slug: projects[i].slug, index } },
      "",
      url,
    )
  }

  function go(i: number, instant = false) {
    const el = root.current
    if (!el || i < 0 || i >= total) return
    const distance = el.offsetHeight - innerHeight
    window.scrollTo({
      top: el.offsetTop + (distance * i) / Math.max(1, total - 1),
      behavior: instant ? "instant" : "smooth",
    })
  }

  useGSAP(
    () => {
      const query = matchMedia(
        "(min-width: 1025px) and (min-height: 630px) and (prefers-reduced-motion: no-preference)",
      )
      const reduced = matchMedia("(prefers-reduced-motion: reduce)")
      const change = () => {
        const next = reduced.matches || total < 2 ? "list" : query.matches ? "wheel" : "rail"
        if (next === "wheel" && root.current && root.current.getBoundingClientRect().top <= 0)
          pending.current = selected.current
        setMode(next)
      }
      change()
      const url = new URL(location.href)
      const saved = history.state?.portfolio ?? {
        slug: url.searchParams.get("work"),
        index: url.searchParams.get("view") === "index",
      }
      const restoredIndex = projects.findIndex((p) => p.slug === saved?.slug)
      if (restoredIndex >= 0) {
        selected.current = restoredIndex
        setActive(restoredIndex)
        setIndex(saved.index)
        if (query.matches && !saved.index) pending.current = restoredIndex
        else
          requestAnimationFrame(() => {
            const item = root.current?.querySelectorAll("li")[restoredIndex]
            if (saved.index || !reduced.matches) root.current?.scrollIntoView()
            else item?.scrollIntoView({ block: "center" })
            item?.querySelector("a")?.focus({ preventScroll: true })
          })
        const state = { ...history.state }
        delete state.portfolio
        url.searchParams.delete("work")
        url.searchParams.delete("view")
        history.replaceState(state, "", url)
      }
      query.addEventListener("change", change)
      reduced.addEventListener("change", change)
      return () => {
        query.removeEventListener("change", change)
        reduced.removeEventListener("change", change)
      }
    },
    { scope: root },
  )

  useGSAP(
    () => {
      const el = root.current
      if (!el || !show) return
      switching.current = false
      const restore = pending.current
      pending.current = null
      if (restore !== null) {
        go(restore, true)
        el.querySelector<HTMLAnchorElement>(".caption a")?.focus({ preventScroll: true })
      }
      const cards = Array.from(el.querySelectorAll<HTMLElement>(".wheel-panel"))
      function paint(progress: number) {
        if (switching.current || !cards[0]?.isConnected) return
        const { active: i, t } = wheel(total, progress)
        select(i)
        cards.forEach((card, j) => {
          const diff = j - t
          card.hidden = Math.abs(diff) > 1.29
          if (card.hidden) return
          const { y, scale, angle, opacity } = panel(diff)
          card.style.transform =
            "translate(-50%,-50%) translateY(" +
            y +
            "svh) perspective(145svh) rotateX(" +
            -angle +
            "deg) scale(" +
            scale +
            ")"
          card.style.opacity = String(opacity)
          card.style.zIndex = String(j === i ? 2 : 1)
        })
      }
      const proxy = { progress: 0 }
      const move = gsap.quickTo(proxy, "progress", {
        duration: 0.14,
        ease: "power2.out",
        onUpdate: () => paint(proxy.progress),
      })
      const animation = ScrollTrigger.create({
        trigger: el,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => move(self.progress),
        onRefresh: (self) => {
          move.tween.pause()
          proxy.progress = self.progress
          paint(self.progress)
        },
      })
      paint(animation.progress)
      const intro = gsap.fromTo(
        ".wheel-stage",
        { opacity: 0 },
        {
          opacity: 1,
          ease: "none",
          scrollTrigger: { trigger: el, start: "top 97%", end: "top 15%", scrub: true },
        },
      )
      const refresh = () => ScrollTrigger.refresh()
      document.fonts.ready.then(() => {
        if (el.isConnected) refresh()
      })
      return () => {
        move.tween.kill()
        intro.kill()
        animation.kill()
      }
    },
    { scope: root, dependencies: [show], revertOnUpdate: true },
  )

  function switchView() {
    switching.current = true
    if (index && large) pending.current = selected.current
    setIndex(!index)
    requestAnimationFrame(() => {
      if (!index || !large) root.current?.scrollIntoView()
      root.current?.querySelector<HTMLButtonElement>(".view-mode")?.focus({ preventScroll: true })
    })
  }

  return (
    <section
      ref={root}
      id="projects"
      aria-label="Projects"
      className={show ? "wheel" : rail ? "project-rail" : "project-list"}
      style={show ? { height: 100 + 80 * (total - 1) + "svh" } : undefined}
      onKeyDown={(e) => {
        if (!show || (e.key !== "ArrowDown" && e.key !== "ArrowUp")) return
        const next = active + (e.key === "ArrowDown" ? 1 : -1)
        if (next >= 0 && next < total) {
          e.preventDefault()
          go(next)
        }
      }}
    >
      <div className={show ? "wheel-sticky" : "screen"}>
        <h2 className={show || rail ? "sr-only" : "list-title"}>Projects</h2>
        {show && (
          <svg width="0" height="0" aria-hidden="true" className="absolute">
            <defs>
              <clipPath id="bow" clipPathUnits="objectBoundingBox">
                <path d="M.041 .004 Q.027 0 .023 .033 Q-.023 .5 .023 .966 Q.026 1 .043 .997 Q.5 .911 .957 .997 Q.974 1 .977 .966 Q1.023 .5 .977 .033 Q.973 0 .959 .004 Q.5 .116 .041 .004Z" />
              </clipPath>
            </defs>
          </svg>
        )}
        {rail ? (
          <ProjectRail active={active} select={select} remember={remember} />
        ) : (
          <ol
            key={show ? "wheel" : "list"}
            className={show ? "wheel-stage" : index ? "compact" : "cards"}
          >
            {projects.map((p, i) => (
              <li
                key={p.slug}
                className={show ? "wheel-panel" : ""}
                aria-hidden={show && i !== active}
              >
                <a
                  onClick={() => remember(i)}
                  aria-current={!show && i === active ? "true" : undefined}
                  href={path(i)}
                  tabIndex={show ? -1 : 0}
                  aria-label={p.title}
                  onFocus={() => {
                    if (!show) select(i)
                  }}
                >
                  {(!index || show) && (
                    <Image
                      src={p.cover}
                      width={1912}
                      height={823}
                      alt={p.alt}
                      sizes="(min-width: 900px) 65vw, 90vw"
                      onLoad={() => {
                        if (show) ScrollTrigger.refresh()
                      }}
                    />
                  )}
                  {!show && (
                    <div className="row">
                      <strong>{p.title}</strong>
                      <span>{p.scope}</span>
                      <ArrowUpRight className="out" />
                    </div>
                  )}
                </a>
              </li>
            ))}
          </ol>
        )}
        {show && project && (
          <>
            <div className="counter">
              {number(active + 1)} / {number(total)}
            </div>
            <div className="arrows">
              <button
                aria-label="Previous project"
                disabled={!active}
                onClick={() => go(active - 1)}
              >
                <ChevronUp />
              </button>
              <button
                aria-label="Next project"
                disabled={active === total - 1}
                onClick={() => go(active + 1)}
              >
                <ChevronDown />
              </button>
            </div>
            <div className="caption">
              <div aria-live="polite" aria-atomic="true">
                <div key={project.slug}>
                  <h3>{project.title}</h3>
                  <p>{project.scope}</p>
                </div>
              </div>
              <a
                onClick={() => remember(active)}
                href={path(active)}
                aria-label={"View project " + project.title}
              >
                View project <ArrowUpRight className="out" size={18} />
              </a>
            </div>
          </>
        )}
        <Footer>
          {total > 1 && (
            <button className="view-mode" onClick={switchView}>
              {index ? (
                <>
                  <GalleryVerticalEnd size={18} />
                  Gallery
                </>
              ) : (
                <>
                  <List size={20} />
                  Index
                </>
              )}
            </button>
          )}
        </Footer>
      </div>
    </section>
  )
}
