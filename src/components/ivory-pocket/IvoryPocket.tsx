"use client"

import Image from "next/image"
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react"
import { adjacent, crop, zoomBy, type Photo } from "./album"
import { drawScreen, type Effect } from "./screen"
import { useDevice, useButtonSound } from "./useDevice"
import styles from "./pocket.module.css"

type Frame = { photo: Photo, image: HTMLImageElement }

function Picture({ frame, zoom, effect }: {
  frame: Frame
  zoom: number
  effect: Effect | null
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { photo, image } = frame
  const { x, y, w, h } = crop(photo, zoom)
  useLayoutEffect(() => {
    if (!canvas.current || !effect) return
    return drawScreen(canvas.current, image, { x, y, w, h }, effect)
  }, [image, effect, x, y, w, h])

  return (
    <>
      <Image unoptimized loading="eager" src={photo.src} width={photo.width} height={photo.height}
        alt={photo.alt} draggable={false}
        style={{
          left: -100 * x / w + "%", top: -100 * y / h + "%",
          width: 100 * photo.width / w + "%", height: 100 * photo.height / h + "%",
        }}
      />
      {effect && (
        <canvas ref={canvas} width={effect === "halftone" ? 74 : 22} height={effect === "halftone" ? 60 : 18} aria-hidden="true" />
      )}
    </>
  )
}

// Keep quick taps visible, restarting the delay even on repeated presses.
function useFlash(duration: number) {
  const [flash, setFlash] = useState<{ value: string }>()
  useEffect(() => {
    if (!flash) return
    const timer = window.setTimeout(() => setFlash(undefined), duration)
    return () => window.clearTimeout(timer)
  }, [flash, duration])
  return [flash?.value, (value: string) => setFlash(value ? { value } : undefined)] as const
}

export function IvoryPocket({ photos }: { photos: readonly Photo[] }) {
  const slot = useDevice()
  const help = useId()
  const [id, setId] = useState<string | undefined>(photos[0]?.id)
  const [zoom, setZoom] = useState(100)
  const [effect, setEffect] = useState<Effect | null>("halftone")
  const playSound = useButtonSound()
  const [held, setHeld] = useState("")
  const [pressed, setPressed] = useFlash(24)
  const [notice, setNotice] = useFlash(850)

  // Mobile browsers can keep :active set well after the finger lifts.
  function buttonFeedback(key: string) {
    const release = () => setHeld("")
    return {
      "data-hit": held === key || pressed === key,
      onPointerDown: () => setHeld(key),
      onPointerUp: release,
      onPointerCancel: release,
      onPointerLeave: release,
    }
  }

  function press(key: string, message = "") {
    setPressed(key)
    setNotice(message)
    playSound(key === "A" || key === "B" ? "shutter" : "tick")
  }

  const [manual, setManual] = useState("")
  const [frame, setFrame] = useState<Frame>()
  const [failed, setFailed] = useState<Set<string>>(() => new Set())
  const total = photos.length
  const usable = photos.filter(photo => !failed.has(photo.src))
  const current = photos.find(photo => photo.id === id) ?? usable[0] ?? photos[0]
  const index = photos.indexOf(current)
  const broken = current && failed.has(current.src)
  const ready = !!current && !broken && frame?.photo.src === current.src
  const navigate = total > 1

  if (current?.id !== id) {
    setId(current?.id)
    setZoom(100)
  }

  useEffect(() => {
    if (!current || broken) return
    let cancelled = false
    const image = new window.Image()
    image.src = current.src
    image.decode().then(() => {
      if (cancelled) return
      setFrame({ photo: current, image })
      if (total > 1) {
        const next = photos[adjacent(index, 1, total)]
        if (!failed.has(next.src)) new window.Image().src = next.src
      }
    }, () => {
      if (!cancelled) setFailed(previous => new Set(previous).add(current.src))
    })
    return () => { cancelled = true }
  }, [current, broken, index, total, photos, failed])

  function toggleEffect(mode: Effect) {
    press(mode === "halftone" ? "A" : "B")
    setEffect(current => current === mode ? null : mode)
  }

  function step(direction: number) {
    press(direction === 1 ? "ArrowRight" : "ArrowLeft")
    if (!navigate) return
    const target = adjacent(index, direction, total)
    setId(photos[target].id)
    setZoom(100)
    setManual(`Photo ${target + 1} of ${total}. ${photos[target].alt}`)
  }

  function changeZoom(direction: number) {
    const next = zoomBy(zoom, direction)
    press(direction === 1 ? "ArrowUp" : "ArrowDown", (next / 100).toFixed(2) + "×")
    setZoom(next)
  }

  const directions = [
    { key: "ArrowLeft", name: "Previous photo", mark: "‹", enabled: total > 0, run: () => step(-1) },
    { key: "ArrowRight", name: "Next photo", mark: "›", enabled: total > 0, run: () => step(1) },
    { key: "ArrowUp", name: "Zoom in", mark: "+", enabled: ready, run: () => changeZoom(1) },
    { key: "ArrowDown", name: "Zoom out", mark: "−", enabled: ready, run: () => changeZoom(-1) },
  ]

  return (
    <div ref={slot} className={styles.slot} role="group" aria-label="Ivory Pocket" aria-describedby={help}
      onKeyDown={event => {
        if (event.metaKey || event.altKey || event.ctrlKey) return
        const direction = directions.find(d => d.key === event.key)
        if (direction?.enabled) {
          event.preventDefault()
          direction.run()
        }
      }}>
      <span id={help} className="sr-only">
        Left and right change photos. Up and down zoom. A selects pixelated halftone.
        B selects large color pixels. Press the active button again for the original photo.
      </span>
      <span className="sr-only" role="status">{notice || manual}</span>
      <div className={styles.scale}>
        <div className={styles.shell} data-shell="">
          <div className={styles.bezel}>
            <div className={styles.window} data-screen="" data-effect={ready ? effect : undefined}
              data-cursor-label={broken ? undefined : frame?.photo.caption}>
              <div className={styles.display}>
                {!current || broken ? <span>Photo unavailable</span> : frame &&
                  <Picture frame={frame} zoom={zoom} effect={effect} />}
                {notice && <span aria-hidden="true" className={styles.notice}>{notice}</span>}
              </div>
            </div>
            <div className={styles.strip}>SA / MEMORY</div>
          </div>
          <div className={styles.pad}>
            {directions.map(d => (
              <button key={d.key} type="button" aria-label={d.name} disabled={!d.enabled} {...buttonFeedback(d.key)}
                onClick={d.run}><span>{d.mark}</span></button>
            ))}
          </div>
          <button className={styles.a} type="button" aria-label="A — Halftone" aria-pressed={effect === "halftone"}
            {...buttonFeedback("A")} disabled={!ready} onClick={() => toggleEffect("halftone")}><span>A</span></button>
          <button className={styles.b} type="button" aria-label="B — Pixel mode" aria-pressed={effect === "pixels"}
            {...buttonFeedback("B")} disabled={!ready} onClick={() => toggleEffect("pixels")}><span>B</span></button>
          <div className={styles.speaker} aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}
