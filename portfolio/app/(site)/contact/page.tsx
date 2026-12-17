import { PortfolioStandby } from "@/components/portfolio/standby";
import { getContent } from "@/lib/content";
import { ContactForm } from "@/components/portfolio/contact-form";
import {
  ArrowUpRight,
  Code2,
  Mail,
  MapPin,
  MessageCircle,
  Send,
} from "lucide-react";
export const metadata = { title: "Let’s talk" };
export default async function Contact() {
  const content = await getContent().catch(() => null);
  if (!content) return <PortfolioStandby retry embedded />;
  const { profile } = content;
  return (
    <section className="container contact-page">
      <div className="contact-copy">
        <span className="eyebrow">GOOD THINGS START WITH A CONVERSATION</span>
        <h1>
          Your next idea.
          <br />
          <em>Let’s build it.</em>
        </h1>
        <p>
          Have a project in mind, an opportunity to share, or just want to say
          hello? I’m all ears.
        </p>
        <div className="contact-links">
          {profile.email && (
            <a href={`mailto:${profile.email}`}>
              <Mail size={19} />
              <span>
                <small>EMAIL ME</small>
                {profile.email}
              </span>
              <ArrowUpRight size={17} />
            </a>
          )}
          {profile.telegram && (
            <a
              href={`https://t.me/${profile.telegram.replace(/^@/, "")}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Send size={19} />
              <span>
                <small>TELEGRAM</small>Start a conversation
              </span>
              <ArrowUpRight size={17} />
            </a>
          )}
          {profile.whatsapp && (
            <a
              href={`https://wa.me/${profile.whatsapp.replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle size={19} />
              <span>
                <small>WHATSAPP</small>Send a quick message
              </span>
              <ArrowUpRight size={17} />
            </a>
          )}
          <a href={profile.github} target="_blank" rel="noopener noreferrer">
            <Code2 size={19} />
            <span>
              <small>GITHUB</small>See what I’m building
            </span>
            <ArrowUpRight size={17} />
          </a>
          <div>
            <MapPin size={19} />
            <span>
              <small>BASED IN</small>
              {profile.location} · Open to remote collaboration
            </span>
          </div>
        </div>
      </div>
      <div className="contact-form-panel">
        <span className="eyebrow">TELL ME A LITTLE ABOUT YOUR PROJECT</span>
        <ContactForm />
      </div>
    </section>
  );
}

