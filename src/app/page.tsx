import { ChevronDown } from "lucide-react"
import { Footer } from "@/components/Footer"
import { Hero } from "@/components/Hero"
import { Gallery } from "@/components/Gallery"

export default function Home(){
  return <>
    <section className="hero">
      <h1 className="sr-only">Saad Ali’s portfolio</h1>
      <Hero/>
      <Footer><a href="#projects"><ChevronDown size={24}/>view projects</a></Footer>
    </section>
    <Gallery/>
  </>
}
