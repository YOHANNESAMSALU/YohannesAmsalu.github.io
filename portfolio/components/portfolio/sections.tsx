import Link from "next/link";
import {
  ArrowDown,
  ArrowUpRight,
  Braces,
  Database,
  PanelsTopLeft,
  MapPin,
  Code2,
  Sparkles,
} from "lucide-react";
import type { PortfolioContent } from "@/lib/schema";
import { ProjectCard } from "./project-card";
import { Reveal } from "@/components/motion/reveal";
export function SectionHeading({
  number,
  label,
  title,
  children,
}: {
  number: string;
  label: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="section-heading">
      <div>
        <span className="eyebrow">
          <span className="section-number">{number}</span>
          {label}
        </span>
        <h2>{title}</h2>
      </div>
      {children}
    </div>
  );
}
export function Hero({ profile }: { profile: PortfolioContent["profile"] }) {
  const [first, ...rest] = profile.headline.split(". ");
  return (
    <section className="hero container">
      <div className="hero-copy">
        <div className="availability">
          <i />
          {profile.availability || profile.role}
        </div>
        <p className="hero-intro">
          Hey, I’m {profile.name.split(" ")[0]}{" "}
          <span className="hello-star">✳</span>
        </p>
        <h1>
          {first}
          {rest.length ? "." : ""}
          {rest.length > 0 && <em>{rest.join(". ")}</em>}
        </h1>
        <p className="hero-description">{profile.intro}</p>
        <div className="hero-actions">
          <Link href="/projects" className="button button-dark">
            Explore my work <ArrowUpRight size={18} />
          </Link>
          <Link href="/contact" className="text-link">
            Let’s build something <ArrowRightIcon />
          </Link>
        </div>
        <div className="hero-meta">
          <span>
            <MapPin size={14} /> Based in {profile.location}
          </span>
          <span className="meta-divider" />
          <span>Building for the web, everywhere.</span>
        </div>
      </div>
      <div className="hero-visual">
        <div className="portrait-frame">
          <span className="portrait-corner">&lt;hello_world /&gt;</span>
          <span className="portrait-orbit orbit-one" />
          <span className="portrait-orbit orbit-two" />
          {profile.portrait && (
            <img
              className="hero-portrait"
              src={profile.portrait}
              alt={profile.name}
              fetchPriority="high"
            />
          )}
          <span className="portrait-star">✳</span>
          <div className="portrait-tint" aria-hidden="true" />
          <div className="portrait-caption">
            <span>
              {profile.name}
              <small>{profile.role}</small>
            </span>
            <span className="caption-dot" />
          </div>
        </div>
        <div className="floating-code">
          <Braces size={24} />
          <span>
            Ideas into interfaces.<small>Interfaces into experiences.</small>
          </span>
        </div>
        <span className="portrait-note">
          A little curiosity. A lot of care.
        </span>
      </div>
      <a href="#selected-work" className="scroll-cue">
        <ArrowDown size={15} /> SCROLL TO EXPLORE
      </a>
    </section>
  );
}
function ArrowRightIcon() {
  return <span aria-hidden="true">↗</span>;
}
export { StackStrip } from "./stack-strip";
export function SelectedWork({
  projects,
}: {
  projects: PortfolioContent["projects"];
}) {
  return (
    <section className="section container" id="selected-work">
      <SectionHeading
        number="01"
        label="SELECTED WORK"
        title="Built with purpose."
      >
        <Link className="text-link" href="/projects">
          All projects <ArrowUpRight size={18} />
        </Link>
      </SectionHeading>
      <div className="project-grid featured-grid">
        {projects
          .filter((p) => p.published && p.featured)
          .map((project, i) => (
            <Reveal key={project.id} delay={Math.min(i % 3 * 80, 160)}><ProjectCard project={project} index={i} /></Reveal>
          ))}
      </div>
    </section>
  );
}
export function Services({
  services,
}: {
  services: PortfolioContent["services"];
}) {
  const icons = [PanelsTopLeft, Database, Braces];
  return (
    <section className="services-section">
      <div className="container section">
        <SectionHeading
          number="02"
          label="HOW I CAN HELP"
          title="From an idea to a working product."
        >
          <p className="section-description">
            The big picture matters.
            <br />
            So does every little detail.
          </p>
        </SectionHeading>
        <div className="services-grid">
          {services.map((service, i) => {
            const Icon = icons[i % icons.length];
            return (
              <Reveal key={service.title} delay={Math.min(i * 80, 240)} className="service-reveal"><article>
                <span className="service-top">
                  <Icon size={26} />
                  <span>0{i + 1}</span>
                </span>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
              </article></Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
export function AboutPreview({
  profile,
}: {
  profile: PortfolioContent["profile"];
}) {
  return (
    <section className="section container about-preview">
      <div>
        <span className="eyebrow">
          <span className="section-number">03</span>THE PERSON BEHIND THE CODE
        </span>
        <h2>
          Curious by nature.
          <br />
          <em>Builder by choice.</em>
        </h2>
      </div>
      <div>
        <p>{profile.about.split("\n\n")[0]}</p>
        <p>
          I care about making useful things, understanding the people who use
          them, and writing code that’s easy to build on.
        </p>
        <Link href="/about" className="text-link">
          A little more about me <ArrowUpRight size={18} />
        </Link>
      </div>
    </section>
  );
}
export function TechStack({ skills }: { skills: PortfolioContent["skills"] }) {
  return (
    <section className="section container">
      <SectionHeading
        number="04"
        label="MY TOOLKIT"
        title="The right tools. A solid foundation."
      >
        <Sparkles size={30} />
      </SectionHeading>
      <div className="skill-groups">
        {skills.map((group, i) => (
          <Reveal className="skill-group" key={group.category} delay={Math.min(i * 80, 240)}>
            <span className="eyebrow">
              0{i + 1} / {group.category}
            </span>
            <div>
              {group.items.map((skill) => (
                <span key={skill}>{skill}</span>
              ))}
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
export function ContactBanner() {
  return (
    <section className="container contact-banner">
      <div>
        <span className="eyebrow">HAVE AN IDEA IN MIND?</span>
        <h2>
          Let’s make
          <br />
          <em>something matter.</em>
        </h2>
        <p>
          A new product, a better website, or a problem worth solving.
          <br />
          I’d love to hear about it.
        </p>
      </div>
      <Link
        href="/contact"
        className="contact-circle"
        aria-label="Start a conversation"
      >
        <ArrowUpRight size={42} />
        <span>Let’s talk</span>
      </Link>
      <span className="banner-star" aria-hidden="true">
        ✳
      </span>
    </section>
  );
}
export function Footer({ profile }: { profile: PortfolioContent["profile"] }) {
  return (
    <footer className="container footer">
      <div>
        <Link href="/" className="footer-brand">
          {profile.name}
          <span>.</span>
        </Link>
        <p>Thoughtfully designed. Carefully built.</p>
      </div>
      <div className="footer-links">
        <Link href="/projects">Work</Link>
        <Link href="/about">About</Link>
        <Link href="/contact">Contact</Link>
        <a href={profile.github} target="_blank" rel="noopener noreferrer">
          GitHub <Code2 size={14} />
        </a>
      </div>
      <div className="footer-bottom">
        <span>
          © {new Date().getFullYear()} {profile.name}
        </span>
        <span>Built with Next.js & a little curiosity.</span>
        <a href={process.env.ADMIN_URL!}>
          Studio <ArrowUpRight size={12} />
        </a>
      </div>
    </footer>
  );
}

