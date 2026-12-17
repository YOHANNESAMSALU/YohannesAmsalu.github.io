import { PortfolioStandby } from "@/components/portfolio/standby";
import { getContent } from "@/lib/content";
import { ProjectGrid } from "@/components/portfolio/project-grid";
import { ContactBanner } from "@/components/portfolio/sections";
export const metadata = {
  title: "Selected work",
  description:
    "Ecommerce, digital QR menus, and practical web applications by Yohannes Amsalu.",
};
export default async function Projects() {
  const content = await getContent().catch(() => null);
  if (!content) return <PortfolioStandby retry embedded />;
  const { projects } = content;
  return (
    <>
      <section className="container page-intro">
        <span className="eyebrow">IDEAS, BUILT INTO REAL THINGS</span>
        <h1>
          A few things
          <br />
          I’ve <em>put into the world.</em>
        </h1>
        <p>
          A collection of web applications, experiments, and practical
          solutions.
          <br />
          Each one is a chance to make something work a little better.
        </p>
      </section>
      <section className="container work-section">
        <ProjectGrid projects={projects.filter((p) => p.published)} />
      </section>
      <ContactBanner />
    </>
  );
}

