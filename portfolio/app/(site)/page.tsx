import { PortfolioStandby } from "@/components/portfolio/standby";
import { getContent } from "@/lib/content";
import {
  Hero,
  StackStrip,
  SelectedWork,
  Services,
  AboutPreview,
  TechStack,
  ContactBanner,
} from "@/components/portfolio/sections";
export default async function Home() {
  const content = await getContent().catch(() => null);
  if (!content) return <PortfolioStandby retry embedded />;
  return (
    <>
      <Hero profile={content.profile} />
      <StackStrip skills={content.skills} />
      <SelectedWork projects={content.projects} />
      <Services services={content.services} />
      <AboutPreview profile={content.profile} />
      <TechStack skills={content.skills} />
      <ContactBanner />
    </>
  );
}

