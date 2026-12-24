import { gravity } from "./gravity"
import { wave } from "./wave"

export function createField(count: number) {
  const data = wave(count)
  return { ...data, target: gravity(data.position) }
}

export type Field = ReturnType<typeof createField>
