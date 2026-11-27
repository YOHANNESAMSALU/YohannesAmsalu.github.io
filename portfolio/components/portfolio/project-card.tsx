import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/lib/schema";
import { ProjectVisual } from "./project-visual";
export function ProjectCard({
  project,
  index = 0,
}: {
  project: Project;
  index?: number;
}) {
  return (
    <article className="project-card">
      <Link
        href={`/projects/${project.slug}`}
        className={`project-image ${project.accent}`}
        aria-label={`Explore ${project.title}`}
      >
        <div className="project-image-top">
          <span>{String(index + 1).padStart(2, "0")} / SELECTED WORK</span>
          <span className="round-arrow">
            <ArrowUpRight size={21} />
          </span>
        </div>
        <ProjectVisual project={project} />
      </Link>
      <div className="project-copy">
        <span className="eyebrow">{project.category}</span>
        <h3>
          <Link href={`/projects/${project.slug}`}>{project.title}</Link>
        </h3>
        <p>{project.summary}</p>
        <div className="tags">
          {project.technologies.map((tech) => (
            <span key={tech}>{tech}</span>
          ))}
        </div>
      </div>
    </article>
  );
}
