import Link from "next/link"
import { Footer } from "@/components/Footer"
import { studies } from "@/content"

export const metadata = { title: "Playground" }
export default function Playground() {
  return <div className="screen">
    <section className="reading">
      <h1>Playground</h1>
      <p>Small experiments in motion and interaction.</p>
      {studies.map(s => <Link className="row" key={s.slug} href={"/playground/"+s.slug}>{s.title}</Link>)}
    </section>
    <Footer/>
  </div>
}
