import { createField } from "./field"

self.onmessage = ({ data }: MessageEvent<number>) => {
  const field = createField(data)
  self.postMessage(field, {
    transfer: [field.position.buffer, field.grain.buffer, field.target.buffer],
  })
}
