import Link from "next/link"
export default function Missing() {
  return (
    <article className="reading">
      <h1>Page not found</h1>
      <Link href="/">Return home</Link>
    </article>
  )
}
