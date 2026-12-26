"use client"

import Image from "next/image"
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react"
import { adjacent, crop, zoomBy, type Photo } from "./album"
import { drawScreen } from "./screen"
import { useDevice, useButtonSound } from "./useDevice"
import styles from "./pocket.module.css"

type Frame = { photo: Photo, image: HTMLImageElement }

function Picture({ frame, zoom, pixels, halftone }: {
  frame: Frame
  zoom: number
  pixels: boolean
  halftone: boolean
}) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const { photo, image } = frame
  const { x, y, w, h } = crop(photo, zoom)
  useLayoutEffect(() => {
    if (!canvas.current) return
    return drawScreen(canvas.current, image, { x, y, w, h }, pixels, halftone)
  }, [image, pixels, halftone, x, y, w, h])

  return (
    <>
      <Image unoptimized loading="eager" src={photo.src} width={photo.width} height={photo.height}
        alt={photo.alt} draggable={false}
        style={{
          left: -100 * x / w + "%", top: -100 * y / h + "%",
          width: 100 * photo.width / w + "%", height: 100 * photo.height / h + "%",
        }}
      />
      {(pixels || halftone) && (
        <canvas ref={canvas} width={pixels ? 74 : 388} height={pixels ? 60 : 316} aria-hidden="true" />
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
  const [halftone, setHalftone] = useState(false)
  const [pixels, setPixels] = useState(true)
  const playSound = useButtonSound()
  const [pressed, setPressed] = useFlash(175)
  const [notice, setNotice] = useFlash(850)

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

  const pad = (n: number) => String(n).padStart(Math.max(2, String(total).length), "0")
  function step(direction: number) {
    press(direction === 1 ? "ArrowRight" : "ArrowLeft", total === 1 ? "1 / 1" : "")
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
        Left and right change photos. Up and down zoom. A toggles monochrome halftone.
        B turns animated pixels on or off.
      </span>
      <span className="sr-only" role="status">{notice || manual}</span>
      <div className={styles.scale}>
        <div className={styles.shell} data-shell="">
          <div className={styles.bezel}>
            <div className={styles.window} data-screen="">
              <div className={styles.display}>
                {broken ? <span>Photo unavailable</span> : current && frame &&
                  <Picture frame={frame} zoom={zoom} pixels={pixels} halftone={halftone} />}
                {notice && <span aria-hidden="true" className={styles.notice}>{notice}</span>}
              </div>
            </div>
            <div className={styles.strip}>
              <span>SA / MEMORY</span>
              <span>{pad(index + 1)} / {pad(total)}</span>
            </div>
          </div>
          <div className={styles.pad}>
            {directions.map(d => (
              <button key={d.key} type="button" aria-label={d.name} disabled={!d.enabled} data-hit={pressed === d.key}
                onClick={d.run}><span>{d.mark}</span></button>
            ))}
          </div>
          <button className={styles.a} type="button" aria-label="A — Halftone" aria-pressed={halftone}
            data-hit={pressed === "A"} disabled={!ready} onClick={() => {
              press("A", halftone ? "Color" : "Halftone")
              setHalftone(value => !value)
            }}><span>A</span></button>
          <button className={styles.b} type="button" aria-label="B — Pixel mode" aria-pressed={pixels}
            data-hit={pressed === "B"} disabled={!ready} onClick={() => {
              press("B", pixels ? "Pixels off" : "Pixels on")
              setPixels(value => !value)
            }}><span>B</span></button>
          <div className={styles.speaker} aria-hidden="true" />
        </div>
      </div>
    </div>
  )
}
