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
    let timer: number
    function tick() {
      window.clearTimeout(timer)
      if (document.hidden) return
      const date = new Date()
      setNow(date)
      timer = window.setTimeout(tick, 1000 - date.getMilliseconds())
    }
    tick()
    document.addEventListener("visibilitychange", tick)
    return () => {
      window.clearTimeout(timer)
      document.removeEventListener("visibilitychange", tick)
    }
  }, [])

  return (
    <footer>
      <span className="local-time">
        <span>My local time</span>{" "}
        <time dateTime={now?.toISOString()}>{now ? clock.format(now) : "--:--:-- --"}</time>{" "}
        <small>GMT+5</small>
      </span>
      {children}
      <span suppressHydrationWarning>© {year.format(now ?? new Date())} Saad Ali</span>
    </footer>
  )
}
