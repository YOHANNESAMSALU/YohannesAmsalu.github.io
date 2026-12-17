import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Yohannes Amsalu — Portfolio Studio",
    short_name: "Studio",
    description: "Manage portfolio content and inquiries.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0A0A0A",
    theme_color: "#0A0A0A",
    lang: "en",
    icons: [
      { src: "/icons/studio-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/studio-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/studio-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
