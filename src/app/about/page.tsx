import { ArrowRight, ArrowUpRight } from "lucide-react"
import { Footer } from "@/components/Footer"
import { IvoryPocket } from "@/components/ivory-pocket/IvoryPocket"
import { canonical } from "@/origin"
import { readAlbum } from "./photos"
import styles from "./about.module.css"

export const metadata = {
  title: "About",
  alternates: canonical("/about"),
  description: "Saad Ali builds interactive 3D websites and applied AI tools. He studies computer science at Air University in Kamra, Pakistan.",
}

const focus = [
  "3D product customization",
  "Interactive web interfaces",
  "Machine learning",
  "Geospatial data analysis",
  "APIs and databases",
  "Mobile app development",
]

const email = "saadali16308@gmail.com"
const links = [
  ["GitHub", "https://github.com/Saad-0003"],
  ["LinkedIn", "https://www.linkedin.com/in/saadalix07/"],
  ["Résumé", "/resume/Saad-Ali-Resume.pdf"],
]

function Entry({ date, title, role, children }: {
  date: string
  title: string
  role: string
  children?: React.ReactNode
}) {
  return (
    <div className={styles.entry}>
      <span>{date}</span>
      <div>
        <h3>{title}</h3>
        <span>{role}</span>
        {children && <p>{children}</p>}
      </div>
    </div>
  )
}

export default async function About() {
  const photos = await readAlbum()
  return (
    <div className="screen">
      <div className={`about ${styles.page}`}>
        <header>
          <span className={styles.label}>About</span>
          <h1>I build 3D web experiences and applied AI tools.</h1>
          <p className={styles.intro}>
            Software developer and computer science student in Pakistan.
            I build things you can try in a browser, from a 3D design studio to an interactive flood map.
          </p>
        </header>

        <section className={styles.profile} aria-labelledby="hello">
          <div className="portrait">
            <IvoryPocket photos={photos} />
          </div>
          <article>
            <h2 className={styles.label} id="hello">Hello</h2>
            <p>
              I study computer science at Air University in Kamra. My favorite part of building software
              is the moment someone can try out an idea for themselves.
            </p>
            <p>
              For Vend3D, I built a storefront where you can draw a decal, place it on a product
              and turn it around in 3D before saving your design.
            </p>
            <p>
              On FloodGuard AI, I worked with Mubashir Ali to map flooding in Pakistan.
              I collected data and built the interface and API that show how often a location
              flooded during the 2022–2025 monsoons.
            </p>
          </article>
        </section>

        <section>
          <span className={styles.label}>What I do</span>
          <h2>Focus areas</h2>
          <ol className={styles.focus}>
            {focus.map((item, index) => (
              <li key={item}><span aria-hidden="true">0{index + 1}</span>{item}</li>
            ))}
          </ol>
        </section>

        <section>
          <span className={styles.label}>Experience</span>
          <h2>University leadership</h2>
          <Entry date="2024 — Present" title="Project Team Lead" role="Air University">
            I led student teams on C++ and Flutter projects, coordinated delivery and helped
            teammates work through implementation problems.
          </Entry>
          <Entry date="2024 — Present" title="Code Arena Evaluator" role="Air University">
            I reviewed competitive programming submissions, explained scoring decisions
            to participants and helped run the event.
          </Entry>
        </section>

        <section>
          <span className={styles.label}>Education</span>
          <h2>Where I study</h2>
          <Entry date="Sep 2024 — Present" title="Air University, Kamra Campus" role="BS Computer Science · Pakistan" />
        </section>

        <section className="contact">
          <span className={styles.label}>Contact</span>
          <h2>Let’s work together</h2>
          <p className={styles.email}>{email}</p>
          <div className={styles.links}>
            <a className={styles.invite} href={`mailto:${email}`}>
              recruit, or just say hi <ArrowRight size={20} aria-hidden="true" />
            </a>
            {links.map(([label, url]) => (
              <a key={label} href={url}>
                <span>{label}</span> <ArrowUpRight className="out" size={15} aria-hidden="true" />
              </a>
            ))}
          </div>
        </section>
      </div>
      <Footer />
    </div>
  )
}
