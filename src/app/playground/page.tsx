import { Footer } from "@/components/Footer"
import { Exhibition } from "@/components/Studies"
import { canonical } from "@/origin"

export const metadata = { title: "Playground", alternates: canonical("/playground") }
export default function Playground() {
  return (
    <div className="screen">
      <section className="exhibition">
        <h1>Playground</h1>
        <p>Small experiments in motion and interaction.</p>
        <Exhibition />
      </section>
      <Footer />
    </div>
  )
}
