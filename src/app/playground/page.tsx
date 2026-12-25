import { Exhibition } from "@/components/Studies"
import { canonical } from "@/origin"

export const metadata = { title: "Playground", alternates: canonical("/playground") }
export default function Playground() {
  return (
    <div className="screen">
      <section className="exhibition">
        <h1>Playground</h1>
        <p>Three experiments in how particles, fabric and ink respond to touch.</p>
        <Exhibition />
      </section>
    </div>
  )
}
