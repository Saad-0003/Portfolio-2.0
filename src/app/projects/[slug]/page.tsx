import Link from "next/link"
import Image from "next/image"
import { notFound } from "next/navigation"
import { ArrowUpRight } from "lucide-react"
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
  return (
    <div className="screen">
      <article className="case">
        <div className="case-bar">
          <Link href="/#projects">Back to projects</Link>
          <Copy />
        </div>
        <h1>{p.title}</h1>
        <p className="lede">{p.summary}</p>
        <figure>
          <Image
            className="cover"
            src={p.cover}
            alt={p.alt}
            width={1912}
            height={823}
            loading="eager"
            fetchPriority="high"
            sizes="(min-width:1300px) 1140px, 90vw"
          />
          <figcaption>Concept artwork for {p.title}</figcaption>
        </figure>
        <div className="case-body">
          <aside>
            <h2>My role</h2>
            <p>{p.role}</p>
            {p.team && <p>{p.team}</p>}
            <h2>Built with</h2>
            <p>{p.stack.join(", ")}</p>
            <a href={p.repo}>
              Source on GitHub <ArrowUpRight className="out" />
            </a>
            {p.demo && (
              <a href={p.demo}>
                Open demo <ArrowUpRight className="out" />
              </a>
            )}
          </aside>
          <div>
            <h2>The problem</h2>
            <p>{story.goal}</p>
            {story.process.map(([heading, text], i) => {
              const shot = story.screens[i]
              return (
                <section key={heading}>
                  <h2>{heading}</h2>
                  <p>{text}</p>
                  {shot && (
                    <figure>
                      <a href={shot.file} aria-label={"Full size — " + shot.caption}>
                        <Image
                          src={shot.file}
                          alt={shot.caption}
                          width={shot.width}
                          height={shot.height}
                          sizes="(min-width:900px) 690px, 90vw"
                        />
                      </a>
                      <figcaption>{shot.caption}</figcaption>
                    </figure>
                  )}
                </section>
              )
            })}
            <h2>Results and limits</h2>
            <p>{story.outcome}</p>
            <p>{story.limit}</p>
            <Link className="back" href="/#projects">
              Back to projects
            </Link>
          </div>
        </div>
      </article>
      <Footer />
    </div>
  )
}
