import { Footer } from "@/components/Footer"

export const metadata = { title: "About" }
export default function About() {
  return <div className="screen">
    <article className="reading">
      <h1>I’m Saad Ali.</h1>
      <p>I’m a computer science student in Pakistan working on software and AI. I like building interfaces that let people explore things for themselves, from a product they can customize in 3D to a map of historical flooding.</p>
      <a href="mailto:saadali16308@gmail.com">Email</a>
    </article>
    <Footer/>
  </div>
}
