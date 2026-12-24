import Image from "next/image"
import { ArrowUpRight } from "lucide-react"
import { projects } from "@/content"
import { Reel } from "./Reel"

type Props = {
  active: number
  select: (index: number) => void
  remember: (index: number) => void
}

export function ProjectRail({ active, select, remember }: Props) {
  return (
    <Reel
      label="Selected projects"
      item="project"
      entries={projects}
      active={active}
      select={select}
      centerBeforeOpen
    >
      {(i) => {
        const project = projects[i]
        return (
          <a
            href={"/projects/" + project.slug}
            aria-current={active === i ? "true" : undefined}
            onClick={() => remember(i)}
          >
            <Image
              src={project.cover}
              width={1912}
              height={823}
              sizes="(max-width: 600px) 140vw, 90vw"
              alt={project.alt}
              draggable={false}
            />
            <div className="reel-caption">
              <h3>{project.title}</h3>
              <p>{project.scope}</p>
              <ArrowUpRight aria-hidden="true" className="out" />
            </div>
          </a>
        )
      }}
    </Reel>
  )
}
