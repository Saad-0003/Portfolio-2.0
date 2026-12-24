import { useSyncExternalStore } from "react"

const query = "(max-width: 1024px)"

function subscribe(change: () => void) {
  const media = matchMedia(query)
  media.addEventListener("change", change)
  return () => media.removeEventListener("change", change)
}

export function useCompact() {
  return useSyncExternalStore(subscribe, () => matchMedia(query).matches, () => false)
}
