"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useTheme } from "next-themes"
import { motion, MotionConfig } from "motion/react"
import { Moon, Sun } from "lucide-react"
import { useEffect, useState } from "react"
import { Toaster } from "sonner"

export function Navigation() {
  const path = usePathname()
  const { setTheme, theme } = useTheme()
  useEffect(()=>{
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content",theme==="light"?"#f7f7f5":"#0d0d0e")
  },[theme,path])
  const [inWork, setWork] = useState(false)
  useEffect(() => {
    const update = () => setWork((document.getElementById("projects")?.getBoundingClientRect().top ?? Infinity) < innerHeight / 2)
    update()
    window.addEventListener("scroll", update, { passive: true })
    return () => window.removeEventListener("scroll", update)
  }, [path])
  return <MotionConfig reducedMotion="user">
    <header className="frame">
      <Link className="brand" href="/" onClick={() => { if(path === "/"){window.scrollTo(0, 0);window.dispatchEvent(new Event("home-wave"))} }}>Saad Ali</Link>
      <nav aria-label="Main">
        <motion.button aria-label="Toggle light and dark theme" whileTap={{scale:.86}}
          onClick={() => setTheme(document.documentElement.classList.contains("light") ? "dark" : "light")}>
          <Moon className="moon" size={20} /><Sun className="sun" size={20} />
        </motion.button>
        {["Projects", "Playground", "About"].map((title, i) => {
          const url = "/" + title.toLowerCase()
          const current = path.startsWith(url) || (!i && path === "/" && inWork)
          return <Link key={title} prefetch={false} aria-current={current ? "page" : undefined}
            href={i ? url : "/#projects"}>{title}</Link>
        })}
      </nav>
    </header>
    <Toaster position="bottom-center" />
  </MotionConfig>
}
