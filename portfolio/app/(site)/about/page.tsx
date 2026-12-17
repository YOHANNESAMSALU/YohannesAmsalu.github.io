import { PortfolioStandby } from "@/components/portfolio/standby";
import { getContent } from "@/lib/content";
import {
  TechStack,
  ContactBanner,
  Services,
} from "@/components/portfolio/sections";
import { ArrowUpRight, MapPin } from "lucide-react";
export const metadata = { title: "About me" };
export default async function About() {
  const content = await getContent().catch(() => null);
  if (!content) return <PortfolioStandby retry embedded />;
  const { profile, skills, services } = content;
  return (
    <>
      <section className="container page-intro">
        <span className="eyebrow">A LITTLE ABOUT ME</span>
        <h1>
          Curious mind.
          <br />
          <em>Hands-on builder.</em>
        </h1>
      </section>
      <section className="container about-full">
        <div className="about-photo">
          {profile.portrait && (
            <img src={profile.portrait} alt={profile.name} />
          )}
          <span>
            <MapPin size={16} /> {profile.location}
          </span>
        </div>
        <div>
          <span className="eyebrow">{profile.role}</span>
          <h2>I’m {profile.name}.</h2>
          {profile.about.split("\n\n").map((p, i) => (
            <p key={i}>{p}</p>
          ))}
          <a
            className="text-link"
            href={profile.github}
            target="_blank"
            rel="noopener noreferrer"
          >
            Explore my GitHub <ArrowUpRight size={18} />
          </a>
        </div>
      </section>
      <TechStack skills={skills} />
      <Services services={services} />
      <ContactBanner />
    </>
  );
}

