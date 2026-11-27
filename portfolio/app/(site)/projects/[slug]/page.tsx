import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, Check } from "lucide-react";
import { getContent } from "@/lib/content";
import { ProjectVisual } from "@/components/portfolio/project-visual";
import { ContactBanner } from "@/components/portfolio/sections";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { projects } = await getContent();
  const project = projects.find((p) => p.slug === slug && p.published);
  return {
    title: project?.title || "Project not found",
    description: project?.summary,
  };
}
export default async function ProjectPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { projects } = await getContent();
  const project = projects.find((p) => p.slug === slug && p.published);
  if (!project) notFound();
  return (
    <>
      <section className="container page-intro project-intro">
        <Link href="/projects" className="text-link back-link">
          <ArrowLeft size={16} /> All projects
        </Link>
        <span className="eyebrow">{project.category}</span>
        <h1>{project.title}</h1>
        <p>{project.summary}</p>
        <div className="hero-actions">
          {project.liveUrl && (
            <a
              href={project.liveUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="button button-dark"
            >
              Visit live project <ArrowUpRight size={18} />
            </a>
          )}
          {project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-link"
            >
              View source <ArrowUpRight size={18} />
            </a>
          )}
        </div>
      </section>
      <section className="container">
        <div className={`detail-visual ${project.accent}`}>
          <ProjectVisual project={project} large />
        </div>
        <div className="project-detail-grid">
          <div>
            <span className="eyebrow">PROJECT OVERVIEW</span>
            <h2>Built around a real need.</h2>
            <p>{project.description}</p>
            {project.challenge && (
              <>
                <h3>The challenge</h3>
                <p>{project.challenge}</p>
              </>
            )}
            {project.solution && (
              <>
                <h3>The approach</h3>
                <p>{project.solution}</p>
              </>
            )}
          </div>
          <aside>
            <span className="eyebrow">TECHNOLOGIES</span>
            <div className="tags">
              {project.technologies.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <span className="eyebrow">WHAT’S INSIDE</span>
            <ul className="feature-list">
              {project.features.map((f) => (
                <li key={f}>
                  <Check size={16} />
                  {f}
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </section>
      <ContactBanner />
    </>
  );
}
