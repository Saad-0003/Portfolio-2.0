"use client"

import { useEffect, useState } from "react"

const timeZone = "Asia/Karachi"
const clock = new Intl.DateTimeFormat("en-US", {
  timeZone, hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: true,
})
const year = new Intl.DateTimeFormat("en", { timeZone, year: "numeric" })

export function Footer({ children }: { children?: React.ReactNode }) {
  const [now, setNow] = useState<Date | null>(null)

  useEffect(() => {
    const desktop = window.matchMedia("(width > 1024px)")
    let timer: number
    function tick() {
      window.clearTimeout(timer)
      if (document.hidden) return
      const date = new Date()
      setNow(date)
      // The compact footer only needs the year to roll over at midnight.
      const interval = desktop.matches ? 1000 : 60_000
      timer = window.setTimeout(tick, interval - date.getTime() % interval)
    }
    tick()
    desktop.addEventListener("change", tick)
    document.addEventListener("visibilitychange", tick)
    return () => {
      window.clearTimeout(timer)
      desktop.removeEventListener("change", tick)
      document.removeEventListener("visibilitychange", tick)
    }
  }, [])

  return (
    <footer>
      <span className="compact-zone">Pakistan　·　GMT+5</span>
      <span className="local-time">
        My local time{" "}
        <time dateTime={now?.toISOString()}>{now ? clock.format(now) : "--:--:-- --"}</time>{" "}
        <small>GMT+5</small>
      </span>
      {children}
      <span suppressHydrationWarning>© {year.format(now ?? new Date())} Saad Ali</span>
    </footer>
  )
}
