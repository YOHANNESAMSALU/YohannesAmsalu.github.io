import "./globals.css";
import { themeScript } from "@/lib/theme";
export const metadata = {
  title: "Portfolio studio | Yohannes Amsalu",
  robots: { index: false, follow: false },
};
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
          {children}
        </main>
      </body>
    </html>
  );
}
