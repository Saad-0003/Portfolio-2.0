import { Footer } from "@/components/Footer"
import { Hero } from "@/components/Hero"
import { Gallery } from "@/components/Gallery"
import { canonical } from "@/origin"

export const metadata = { alternates: canonical("/") }

export default function Home() {
  return (
    <>
      <section className="hero">
        <h1 className="sr-only">Saad Ali’s portfolio</h1>
        <Hero />
        <Footer />
      </section>
      <Gallery />
    </>
  )
}
