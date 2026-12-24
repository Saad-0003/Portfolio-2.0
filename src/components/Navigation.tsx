"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { motion, MotionConfig } from "motion/react"
import { Moon, Sun } from "lucide-react"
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
  const nav = useRef<HTMLElement>(null)
  const pill = useRef<HTMLSpanElement>(null)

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
      // Move both edges together so the rounded ends never stretch or flatten.
      const bar = track.getBoundingClientRect()
      const link = current.getBoundingClientRect()
      indicator.style.left = `${link.left - bar.left - track.clientLeft}px`
      indicator.style.right = `${bar.right - link.right - track.clientLeft}px`
    }
    align()
    // Set the first position while hidden. Only subsequent changes glide.
    const frame = requestAnimationFrame(() => indicator.setAttribute("data-active", ""))
    const resize = new ResizeObserver(align)
    for (const link of track.querySelectorAll("a")) resize.observe(link)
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
      <header className="frame">
        <Link
          className="brand"
          href="/"
          onClick={() => {
            if (path === "/") {
              window.scrollTo(0, 0)
              window.dispatchEvent(new Event("home-wave"))
            }
          }}
        >
          Saad Ali
        </Link>
        <nav aria-label="Main" ref={nav}>
          <span className="nav-pill" ref={pill} aria-hidden="true" />
          <motion.button
            aria-label="Toggle light and dark theme"
            whileTap={{ scale: 0.86 }}
            onClick={() =>
              setTheme(document.documentElement.classList.contains("light") ? "dark" : "light")
            }
          >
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
