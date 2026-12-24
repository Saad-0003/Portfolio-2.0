import { Experiment } from "@/components/Studies"
import { notFound } from "next/navigation"
import { studies } from "@/content"
import { Footer } from "@/components/Footer"
import { canonical } from "@/origin"

export const dynamicParams = false
type Props = { params: Promise<{ slug: string }> }
export const generateStaticParams = () => studies.map(({ slug }) => ({ slug }))
async function lookup({ params }: Props) {
  const { slug } = await params
  return studies.find((item) => item.slug === slug) ?? notFound()
}

export async function generateMetadata(props: Props) {
  const study = await lookup(props)
  return { title: study.title, alternates: canonical("/playground/" + study.slug) }
}

export default async function Detail(props: Props) {
  const item = await lookup(props)
  return (
    <div className="screen">
      <Experiment study={item} />
      <Footer />
    </div>
  )
}
