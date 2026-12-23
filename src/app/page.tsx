import { ChevronDown } from "lucide-react"
import Link from "next/link"
import { Footer } from "@/components/Footer"
import { Hero } from "@/components/Hero"
import { projects } from "@/content"

export default function Home() {
  return <>
    <section className="hero">
      <h1 className="sr-only">Saad Ali’s portfolio</h1>
      <Hero/>
      <Footer><a href="#projects"><ChevronDown size={24}/>view projects</a></Footer>
    </section>
    <section id="projects" className="reading">
      <h2>Projects</h2>
      {projects.map(p => <Link className="row" href={"/projects/"+p.slug} key={p.slug}>{p.title}<span>{p.scope}</span></Link>)}
    </section>
  </>
}
