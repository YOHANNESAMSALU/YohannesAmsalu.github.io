import type { Metadata } from "next";
import { themeScript } from "@/lib/theme";
import "./globals.css";
import "./motion.css";
export const metadata: Metadata = {
  metadataBase: new URL(process.env.APP_URL!),
  title: {
    default: "Yohannes Amsalu — Full-stack Developer",
    template: "%s | Yohannes Amsalu",
  },
  description:
    "Full-stack developer building thoughtful web applications with Next.js, React, TypeScript, Node.js, and MySQL. Explore my work and let’s build something useful.",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Yohannes Amsalu",
    images: [{ url: "/opengraph-image", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image" },
};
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
        {children}
      </body>
    </html>
  );
}

