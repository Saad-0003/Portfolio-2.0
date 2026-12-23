import Link from "next/link"
import { notFound } from "next/navigation"
import { studies } from "@/content"
import { Footer } from "@/components/Footer"

export const dynamicParams=false
type Props = { params: Promise<{ slug: string }> }
export const generateStaticParams = () => studies.map(({slug}) => ({slug}))
async function lookup({params}: Props) {
  const {slug} = await params
  return studies.find(item => item.slug === slug) ?? notFound()
}

export async function generateMetadata(props: Props) {
  return {title: (await lookup(props)).title}
}

export default async function Detail(props: Props) {
  const item = await lookup(props)
  return <div className="screen">
    <article className="reading">
      <Link href="/playground">Back to playground</Link>
      <h1>{item.title}</h1>
      <p>{item.instruction}</p>
    </article>
    <Footer/>
  </div>
}
