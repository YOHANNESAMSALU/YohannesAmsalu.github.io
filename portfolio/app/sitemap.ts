import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  if (!process.env.APP_URL) return [];
  const { projects } = await getContent();
  return [
    "",
    "/about",
    "/projects",
    "/contact",
    ...projects.filter((p) => p.published).map((p) => `/projects/${p.slug}`),
  ].map((path) => ({
    url: `${process.env.APP_URL}${path}`,
    changeFrequency: "monthly",
    priority: path === "" ? 1 : 0.7,
  }));
}
