import Image from "next/image"
import { ArrowUpRight, Box, MapPin, Plus } from "lucide-react"
import type { Project } from "@/content"

export function ProjectCard({ project }: { project: Project }) {
  const Icon = project.slug === "vend3d" ? Box : project.slug === "floodguard" ? MapPin : Plus
  return (
    <a className="project-card" href={"/projects/" + project.slug}
      data-slug={project.slug}>
      <span className="sr-only">View project </span>
      <Image className="project-image" src={"/art/" + project.slug + "-card.webp"}
        width={900} height={900} alt="" unoptimized draggable={false}
        onError={event => {
          if (!event.currentTarget.src.endsWith(project.cover)) event.currentTarget.src = project.cover
        }} />
      <div className="project-copy">
        <div className="project-heading">
          <span className="project-icon"><Icon aria-hidden size={22} /></span>
          <span className="project-card-name">{project.title}</span>
          <ArrowUpRight aria-hidden className="out" size={20} />
        </div>
        <p>{project.summary}</p>
        <div className="project-tags">
          {project.categories.map(tag => <span key={tag}>{tag}</span>)}
        </div>
      </div>
    </a>
  )
}
