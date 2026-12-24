export function wheel(count: number, progress: number) {
  const t = Math.max(0, count - 1) * Math.max(0, Math.min(1, progress))
  return { t, active: count ? Math.round(t) : -1, enabled: count > 1 }
}

// Orthographic projection of a cylindrical track with shallow perspective
// within each panel. Leave the lower tangent clear for the caption.
export function panel(distance: number) {
  const step = Math.PI * 0.29
  const angle = distance * step
  const depth = 1 - Math.cos(angle)
  const y = 47.9 + Math.sin(angle) * 48.8 + (distance > 0 ? (7.1 * depth) / 0.387 : 0)
  return {
    y,
    angle: (angle * 180) / Math.PI,
    scale: 1 - depth * 0.32,
    opacity: Math.max(0, 1 - Math.abs(distance) * 0.59),
  }
}
