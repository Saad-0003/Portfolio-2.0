import { mobileScale } from "./wave"

// The same seeded prefix feeds both shapes. Count the projected area of
// the wave, excluding the extra space above and below it on tall screens.
export function grainCount(width: number, height: number) {
  const area = width * height
  if (width > 1024) return Math.min(95000, Math.max(27000, Math.round(area * 0.085)))
  return Math.min(95000, Math.max(5500, Math.round(area * mobileScale(width, height) * 0.07)))
}
