import { PortfolioStandby } from "@/components/portfolio/standby";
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
  const content = await getContent().catch(() => null);
  if (!content) return { title: "Portfolio project" };
  const project = content.projects.find((p) => p.slug === slug && p.published);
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
  const content = await getContent().catch(() => null);
  if (!content) return <PortfolioStandby retry embedded />;
  const { projects } = content;
  const project = projects.find((p) => p.slug === slug && p.published);
  if (!project) notFound();
  const published = projects.filter(p => p.published);
  const index = published.findIndex(p => p.id === project.id);
  const previous = published[index - 1];
  const next = published[index + 1];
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
      {(previous || next) && <nav className="container project-neighbors" aria-label="More projects">
        {previous && <Link href={`/projects/${previous.slug}`} className="text-link"><ArrowLeft size={16}/> {previous.title}</Link>}
        {next && <Link href={`/projects/${next.slug}`} className="text-link">{next.title} <ArrowUpRight size={16}/></Link>}
      </nav>}
      <ContactBanner />
    </>
  );
}

