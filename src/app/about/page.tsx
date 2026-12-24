import { ArrowUpRight } from "lucide-react"
import { ContactDrawer } from "@/components/ContactDrawer"
import { Footer } from "@/components/Footer"
import { Knot } from "@/components/Knot"
import { canonical } from "@/origin"

export const metadata = {
  title: "About",
  alternates: canonical("/about"),
  description:
    "Saad Ali, Software Developer & AI Engineer and computer science student at Air University, Kamra Campus, Pakistan.",
}

const email = "saadali16308@gmail.com"
const links = [
  ["Email", "mailto:" + email],
  ["GitHub", "https://github.com/Saad-0003"],
  ["LinkedIn", "https://www.linkedin.com/in/saadalix07/"],
  ["Résumé", "/resume/Saad-Ali-Resume.pdf"],
]

export default function About() {
  return (
    <div className="screen">
      <div className="about">
        <Knot />
        <article>
          <span>About</span>
          <h1>I’m Saad Ali.</h1>
          <p>
            I’m a computer science student in Pakistan working on software and AI.
            <span className="bio-detail">
              {" "}I like building interfaces that let people explore things for themselves, from a
              product they can customize in 3D to a map of historical flooding.
            </span>
          </p>
          <ContactDrawer>
            {links.map(([text, url]) => (
              <a key={text} href={url}>
                {text} <ArrowUpRight size={18} className="out" aria-hidden="true" />
              </a>
            ))}
          </ContactDrawer>
        </article>
      </div>
      <Footer />
    </div>
  )
}
