"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { motion, MotionConfig } from "motion/react"
import { House, Moon, Sun } from "lucide-react"
import { useEffect, useLayoutEffect, useRef, useState } from "react"
import { Toaster } from "sonner"

export function Navigation() {
  const path = usePathname()
  const { setTheme, theme } = useTheme()
  useEffect(() => {
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", theme === "light" ? "#f7f7f5" : "#0d0d0e")
  }, [theme, path])
  const [inWork, setWork] = useState(false)
  const [themeHighlighted, setThemeHighlighted] = useState(false)
  const touchTimer = useRef<number | undefined>(undefined)
  const nav = useRef<HTMLElement>(null)
  const pill = useRef<HTMLSpanElement>(null)
  const header = useRef<HTMLElement>(null)

  useEffect(() => () => window.clearTimeout(touchTimer.current), [])

  function previewTheme(event: React.PointerEvent<HTMLButtonElement>) {
    window.clearTimeout(touchTimer.current)
    setThemeHighlighted(true)
    // Touch has no hover exit. Keep the theme feedback briefly after a tap.
    if (event.pointerType === "touch") {
      touchTimer.current = window.setTimeout(() => setThemeHighlighted(false), 650)
    }
  }

  useLayoutEffect(() => {
    const frame = header.current!
    const footer = document.querySelector<HTMLElement>(".hero footer")
    if (!footer) return

    const reduced = matchMedia("(prefers-reduced-motion: reduce)")
    let fadeEnd = 0
    const scroll = () => {
      const y = window.scrollY
      frame.toggleAttribute("data-scrolled", y > 24)
      // Preserve a clear gap between the labels and the fixed navigation.
      const remaining = fadeEnd - y
      const opacity = reduced.matches ? Number(remaining > 0) : Math.min(1, Math.max(0, remaining / 72))
      if (footer.style.opacity !== String(opacity)) footer.style.opacity = String(opacity)
    }
    const measure = () => {
      // Read layout only on resize, using the actual header height at every width.
      const top = footer.getBoundingClientRect().top + window.scrollY
      fadeEnd = top - frame.getBoundingClientRect().bottom - 16
      scroll()
    }
    const resize = new ResizeObserver(measure)
    measure()
    resize.observe(footer.parentElement!)
    resize.observe(footer)
    resize.observe(frame)
    window.addEventListener("scroll", scroll, { passive: true })
    window.addEventListener("resize", measure)
    reduced.addEventListener("change", scroll)
    return () => {
      resize.disconnect()
      window.removeEventListener("scroll", scroll)
      window.removeEventListener("resize", measure)
      reduced.removeEventListener("change", scroll)
      frame.removeAttribute("data-scrolled")
      footer.style.removeProperty("opacity")
    }
  }, [path])

  // Measure in the fixed nav's local coordinates. A hash jump or a route
  // change can move the page by several screens without moving this track.
  useLayoutEffect(() => {
    const track = nav.current!
    const indicator = pill.current!
    const current = track.querySelector<HTMLAnchorElement>("a[aria-current]")
    if (!current) {
      indicator.removeAttribute("data-active")
      return
    }
    function align() {
      if (!current) return
      const bar = track.getBoundingClientRect()
      const border = track.clientLeft
      const target = current.getBoundingClientRect()
      // Move both edges together so the rounded ends never stretch or flatten.
      indicator.style.left = `${target.left - bar.left - border}px`
      indicator.style.right = `${bar.right - target.right - border}px`
    }
    align()
    const frame = requestAnimationFrame(() => indicator.setAttribute("data-active", ""))
    const resize = new ResizeObserver(align)
    for (const control of track.querySelectorAll("button, a")) resize.observe(control)
    return () => {
      cancelAnimationFrame(frame)
      resize.disconnect()
    }
  }, [path, inWork])

  useEffect(() => {
    const hero = document.querySelector(".hero")
    if (!hero) return
    const observer = new IntersectionObserver(
      ([entry]) => setWork(entry.intersectionRatio < 0.5 && entry.boundingClientRect.top < 0),
      { threshold: 0.5 },
    )
    observer.observe(hero)
    return () => observer.disconnect()
  }, [path])
  return (
    <MotionConfig reducedMotion="user">
      <header className="frame" ref={header} data-home={path === "/" || undefined}>
        <Link
          className="brand"
          href="/"
          aria-label="Saad Ali — Home"
          onClick={() => {
            if (path === "/") {
              window.scrollTo(0, 0)
              window.dispatchEvent(new Event("home-wave"))
            }
          }}
        >
          <span>Saad Ali</span>
          <House size={20} aria-hidden="true" />
        </Link>
        <nav aria-label="Main" ref={nav}>
          <span className="nav-pill" ref={pill} aria-hidden="true" />
          <motion.button
            aria-label="Toggle light and dark theme"
            onPointerEnter={previewTheme}
            onPointerLeave={event => {
              if (event.pointerType !== "touch") setThemeHighlighted(false)
            }}
            onFocus={event => {
              if (event.currentTarget.matches(":focus-visible")) {
                window.clearTimeout(touchTimer.current)
                setThemeHighlighted(true)
              }
            }}
            onBlur={() => setThemeHighlighted(false)}
            whileTap={{ scale: 0.86 }}
            onClick={() =>
              setTheme(document.documentElement.classList.contains("light") ? "dark" : "light")
            }
          >
            <span className="nav-preview" data-active={themeHighlighted || undefined} aria-hidden="true" />
            <Moon className="moon" size={20} />
            <Sun className="sun" size={20} />
          </motion.button>
          {["Projects", "Playground", "About"].map((title, i) => {
            const url = "/" + title.toLowerCase()
            const current = path.startsWith(url) || (!i && path === "/" && inWork)
            return (
              <Link
                key={title}
                prefetch={false}
                aria-current={current ? "page" : undefined}
                href={i ? url : "/#projects"}
                onNavigate={i ? undefined : () => setWork(true)}
              >
                {title}
              </Link>
            )
          })}
        </nav>
      </header>
      <Toaster position="bottom-center" />
    </MotionConfig>
  )
}
