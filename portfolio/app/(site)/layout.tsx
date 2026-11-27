import { getContent } from "@/lib/content";
import { Navigation } from "@/components/portfolio/navigation";
import { Footer } from "@/components/portfolio/sections";
import { QuickContact } from "@/components/portfolio/quick-contact";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export default async function SiteLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { profile } = await getContent();
  return (
    <>
      <Navigation name={profile.name} />
      <main id="main">{children}</main>
      <Footer profile={profile} />
      <QuickContact telegram={profile.telegram} whatsapp={profile.whatsapp} />
    </>
  );
}
