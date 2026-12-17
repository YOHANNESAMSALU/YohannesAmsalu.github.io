import "./globals.css";
import type { Metadata, Viewport } from "next";
import { StudioPwa } from "@/components/admin/pwa";
import { themeScript } from "@/lib/theme";
export const metadata: Metadata = {
  title: "Portfolio studio | Yohannes Amsalu",
  applicationName: "Portfolio Studio",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Studio", statusBarStyle: "default" },
  icons: { apple: "/icons/studio-180.png" },
  robots: { index: false, follow: false },
};
export const viewport: Viewport = { themeColor: "#0A0A0A" };
export const dynamic = "force-dynamic";
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script
          id="color-theme"
          dangerouslySetInnerHTML={{ __html: themeScript }}
        />
      </head>
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <main id="main" className="admin-root">
          <StudioPwa>{children}</StudioPwa>
        </main>
      </body>
    </html>
  );
}

