import Link from "next/link"
import { notFound } from "next/navigation"
import { projects } from "@/content"
import { Footer } from "@/components/Footer"

type Props = { params: Promise<{ slug: string }> }
export const generateStaticParams = () => projects.map(({slug}) => ({slug}))
async function lookup({params}: Props) {
  const {slug} = await params
  return projects.find(item => item.slug === slug) ?? notFound()
}

export async function generateMetadata(props: Props) {
  return {title: (await lookup(props)).title}
}

export default async function Detail(props: Props) {
  const item = await lookup(props)
  return <div className="screen">
    <article className="reading">
      <Link href="/#projects">Back to projects</Link>
      <h1>{item.title}</h1>
      <p>{item.summary}</p>
    </article>
    <Footer/>
  </div>
}
