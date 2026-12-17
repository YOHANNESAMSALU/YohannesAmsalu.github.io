import { Suspense } from "react";
import { getContent } from "@/lib/content";
import { Navigation } from "@/components/portfolio/navigation";
import { Footer } from "@/components/portfolio/sections";
import { QuickContact } from "@/components/portfolio/quick-contact";
import { PortfolioStandby } from "@/components/portfolio/standby";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

async function SiteContent({ children }: { children: React.ReactNode }) {
  let content;
  try {
    content = await getContent();
  } catch {
    return <PortfolioStandby retry />;
  }
  const { profile } = content;
  return <div className="public-site">
    <Navigation name={profile.name} />
    <main id="main">{children}</main>
    <Footer profile={profile} />
    <QuickContact telegram={profile.telegram} whatsapp={profile.whatsapp} />
  </div>;
}

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PortfolioStandby />}><SiteContent>{children}</SiteContent></Suspense>;
}
