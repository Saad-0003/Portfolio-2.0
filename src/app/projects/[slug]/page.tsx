import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft, ArrowUpRight } from "lucide-react"
import { projects } from "@/content"
import { cases } from "@/cases"
import { Footer } from "@/components/Footer"
import { Copy } from "@/components/Copy"
import { canonical } from "@/origin"

type Props = { params: Promise<{ slug: string }> }
export const dynamicParams = false
export const generateStaticParams = () => projects.map(({ slug }) => ({ slug }))
async function lookup({ params }: Props) {
  const { slug } = await params
  return projects.find((item) => item.slug === slug) ?? notFound()
}

export async function generateMetadata(props: Props) {
  const p = await lookup(props)
  return { title: p.title, description: p.summary, alternates: canonical("/projects/" + p.slug) }
}

export default async function Detail(props: Props) {
  const p = await lookup(props)
  const story = cases[p.slug]
  const backToProjects = (
    <Link className="back" href={`/?project=${encodeURIComponent(p.slug)}#projects`}>
      <ArrowLeft size={32} aria-hidden />
      Back to projects
    </Link>
  )
  return (
    <div className="screen case-page" data-project={p.slug}>
      <article className="case">
        <div className="case-bar">
          {backToProjects}
          <Copy />
        </div>
        <h1>{p.title}</h1>
        <p className="lede">{p.summary}</p>
        <div className="case-links">
          {p.demo && (
            <a href={p.demo}>
              Visit live site <ArrowUpRight className="out" aria-hidden size={18} />
            </a>
          )}
          <a href={p.repo}>
            Source on GitHub <ArrowUpRight className="out" aria-hidden size={18} />
          </a>
        </div>
        <div className="case-body">
          <aside>
            <h2>My role</h2>
            <p>{p.role}</p>
            {p.team && <p>{p.team}</p>}
            <h2>Built with</h2>
            <p>{p.stack.join(", ")}</p>
          </aside>
          <div>
            <h2>The problem</h2>
            <p>{story.goal}</p>
            {story.process.map(([heading, text]) => (
              <section key={heading}>
                <h2>{heading}</h2>
                <p>{text}</p>
              </section>
            ))}
            <h2>Results and limits</h2>
            <p>{story.outcome}</p>
            <p>{story.limit}</p>
          </div>
          {backToProjects}
        </div>
      </article>
      <Footer />
    </div>
  )
}
