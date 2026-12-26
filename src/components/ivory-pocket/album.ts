export type Photo = Readonly<{
  id: string
  src: string
  width: number
  height: number
  alt: string
  caption?: string
  frameScale?: number
  focal?: readonly [number, number]
}>

export function adjacent(index: number, direction: number, total: number) {
  return total ? (index + direction + total) % total : 0
}

export function zoomBy(zoom: number, direction: number) {
  return Math.max(100, Math.min(190, zoom + direction * 22))
}

// The original view and both effects share the same source rectangle.
export function crop(photo: Photo, zoom: number) {
  const { width, height, focal = [0.5, 0.5], frameScale = 1 } = photo
  const scale = Math.min(width / 194, height / 158) * 100 / (zoom * frameScale)
  const w = 194 * scale
  const h = 158 * scale
  const x = Math.max(0, Math.min(width - w, width * focal[0] - w / 2))
  const y = Math.max(0, Math.min(height - h, height * focal[1] - h / 2))
  return { x, y, w, h }
}
