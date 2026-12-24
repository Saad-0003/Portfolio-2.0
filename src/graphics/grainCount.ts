import { mobileScale } from "./wave"

// The same seeded prefix feeds both shapes. Count the projected area of
// the wave, excluding the extra space above and below it on tall screens.
export function grainCount(width: number, height: number) {
  const area = width * height
  if (width > 1024) return Math.min(95000, Math.max(27000, Math.round(area * 0.085)))
  // Fine, tightly spaced points keep the ridges continuous on small screens.
  const density = 0.09 + 0.075 * Math.max(0, Math.min(1, (820 - width) / 400))
  return Math.min(95000, Math.max(8500, Math.round(area * mobileScale(width, height) * density)))
}
