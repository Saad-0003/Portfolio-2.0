import { Footer } from "@/components/Footer"
import { Exhibition } from "@/components/Studies"

export const metadata = { title: "Playground" }
export default function Playground() {
  return <div className="screen">
    <section className="exhibition">
      <h1>Playground</h1>
      <p>Small experiments in motion and interaction.</p>
      <Exhibition/>
    </section>
    <Footer/>
  </div>
}
